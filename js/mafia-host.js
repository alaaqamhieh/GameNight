// Mafia mode, host (TV) side. Social deduction with a story: pick a theme, everyone gets a secret role and
// a character in that world, nights are acted in silence, mornings arrive as news, the day is for talking
// and pointing fingers, and the town votes. The TV is the stage and the narrator (recorded voice).
import { $, $$, esc, shuffle, hide } from './shared.js';
import { fx } from './fx.js';
import { ic, avi } from './icons.js';
import { speak, hush } from './narrator.js';
import { abuLine } from './abu.js';
import { THEMES, THEME_KEYS, themeOf } from './mafia-themes.js';
import { sceneSVG, splashSVG, roseSVG, music, sting } from './mafia-scenes.js';

// what each role does; names, icons and colours come from the theme
export const ROLES = {
  mafia: { team: 'mafia', blurb: () => 'Each night, agree with the rest of the Mafia on someone to remove. By day, blend in.' },
  doctor: { team: 'town', blurb: () => 'Each night, pick one person to protect. You can pick yourself.' },
  detective: { team: 'town', blurb: () => 'Each night, look into one person and learn if they are Mafia.' },
  citizen: { team: 'town', blurb: () => 'Find the Mafia by talking, watching and voting.' }
};
export const roleView = (themeKey, role) => { const t = themeOf(themeKey); return { name: t.roles[role], icon: ic(t.icons[role]), color: t.colors[role], blurb: ROLES[role].blurb(t), team: ROLES[role].team }; };

export function mafiaDefaults() {
  return { cfg: { mafia: 0, doctor: true, detective: true, talk: 180, night: 60, vote: 60, reveal: true, voice: true, theme: 'noir', blood: true, anon: false, last: true, music: true }, phase: 'setup', day: 0, roles: {}, who: {}, alive: {}, ready: {}, acts: {}, votes: {}, acc: {}, inv: {}, last: null, end: null, line: '', deadline: 0, paused: 0 };
}

export function createMafia(ctx) {
  const M = () => ctx.S().maf;
  const players = () => ctx.S().players;
  const name = id => players()[id]?.name || 'Someone';
  const alive = () => Object.keys(M().roles).filter(id => M().alive[id]);
  const autoMafia = n => Math.max(1, Math.floor(n / 4));
  const T = () => themeOf(M().cfg.theme);
  const RV = r => roleView(M().cfg.theme, r);
  let tick = 0;

  // ---------- narrator: the theme's recorded lines ----------
  function say(key, extra = '') {
    const L = T().lines, pick = k => L[k] ? L[k][Math.floor(Math.random() * L[k].length)] : '';
    const parts = [pick(key), extra && pick(extra)].filter(Boolean);
    M().line = parts.join(' '); M().parts = parts;
    // Abu Shanab adds one joke at nightfall and at sunrise; he speaks even when the story narrator is off
    const abu = key === 'night' ? abuLine(M().day <= 1 ? 'mafia' : 'night') : ['kill', 'saved', 'quiet'].includes(key) ? abuLine('morning') : '';
    const v = M().cfg.voice ? parts : [];
    if (v.length || abu) speak(key === 'night' ? [...v.slice(0, 1), abu, ...v.slice(1)] : [abu, ...v]);
  }
  function repeat() { const mm = M(); if (mm.parts?.length) speak(mm.parts); }

  // ---------- lobby panel ----------
  function setupHTML() {
    const c = M().cfg, n = Object.keys(players()).length, m = c.mafia || autoMafia(n), t = themeOf(c.theme), v = r => roleView(c.theme, r);
    const town = Math.max(0, n - m - (c.doctor ? 1 : 0) - (c.detective ? 1 : 0));
    const chip = r => `<span class="rchip" style="--rc:${v(r).color}">${v(r).icon} ${v(r).name}</span>`;
    return `<div class="mafsetup">
      <h3>Story</h3>
      <div class="mthemes">${THEME_KEYS.map(k => `<button class="mtheme th-${k} ${k === c.theme ? 'on' : ''}" data-mtheme="${k}"><span class="mthart">${sceneSVG(k, 'night')}</span><b>${THEMES[k].name}</b><small>${THEMES[k].era}</small></button>`).join('')}</div>
      <h3>Roles</h3>
      <div class="rolerow">${chip('mafia')}<div class="stepper"><button class="btn small ghost" data-mstep="-1" aria-label="Fewer">−</button><b id="mcount">${m}</b><button class="btn small ghost" data-mstep="1" aria-label="More">+</button></div></div>
      <label class="rolerow tick"><input type="checkbox" id="mdoc" ${c.doctor ? 'checked' : ''}>${chip('doctor')}</label>
      <label class="rolerow tick"><input type="checkbox" id="mdet" ${c.detective ? 'checked' : ''}>${chip('detective')}</label>
      <div class="rolerow">${chip('citizen')}<b>${town}</b></div>
      <div class="mafopts">
        <label>${ic('timer')} Talk <select id="mtalk">${[60, 120, 180, 240, 300, 420].map(s => `<option value="${s}" ${s === c.talk ? 'selected' : ''}>${s / 60} min</option>`).join('')}</select></label>
        <label class="tick"><input type="checkbox" id="mrev" ${c.reveal ? 'checked' : ''}>Reveal roles when out</label>
        <label class="tick"><input type="checkbox" id="manon" ${c.anon ? 'checked' : ''}>Secret ballot</label>
        <label class="tick"><input type="checkbox" id="mlast" ${c.last ? 'checked' : ''}>Last words</label>
        <label class="tick"><input type="checkbox" id="mblood" ${c.blood ? 'checked' : ''}>Blood</label>
        <label class="tick"><input type="checkbox" id="mmusic" ${c.music ? 'checked' : ''}>${ic('music')} Music</label>
        <label class="tick"><input type="checkbox" id="mvoice" ${c.voice ? 'checked' : ''}>${ic('volume-2')} Narrator</label>
      </div>
      <p class="muted small">${esc(t.town)}: ${esc(t.bad)} hide among you. Blood is a stylized ink splash; turn it off for a wilted rose instead.</p></div>`;
  }
  function wireSetup(rerender) {
    const c = M().cfg, n = Object.keys(players()).length;
    $$('[data-mtheme]').forEach(b => b.onclick = () => { c.theme = b.dataset.mtheme; ctx.changed(); rerender(); });
    $$('[data-mstep]').forEach(b => b.onclick = () => { const cur = c.mafia || autoMafia(n); c.mafia = Math.min(Math.max(1, cur + +b.dataset.mstep), Math.max(1, Math.floor((n - 1) / 2))); ctx.changed(); rerender(); });
    $('#mdoc').onchange = e => { c.doctor = e.target.checked; ctx.changed(); rerender(); };
    $('#mdet').onchange = e => { c.detective = e.target.checked; ctx.changed(); rerender(); };
    $('#mtalk').onchange = e => { c.talk = +e.target.value; ctx.changed(); };
    const tk = (id, k) => { $(id).onchange = e => { c[k] = e.target.checked; ctx.changed(); }; };
    tk('#mrev', 'reveal'); tk('#manon', 'anon'); tk('#mlast', 'last'); tk('#mblood', 'blood'); tk('#mmusic', 'music'); tk('#mvoice', 'voice');
  }

  // ---------- game flow ----------
  function start() {
    const S = ctx.S(), ids = Object.keys(S.players);
    if (ids.length < 4) { ctx.toast('Mafia needs at least 4 players. 6 or more is best.'); return; }
    const c = M().cfg, m = Math.min(c.mafia || autoMafia(ids.length), Math.max(1, Math.floor((ids.length - 1) / 2)));
    const deck = [...Array(m).fill('mafia'), ...(c.doctor ? ['doctor'] : []), ...(c.detective ? ['detective'] : [])];
    while (deck.length < ids.length) deck.push('citizen');
    const order = shuffle(ids), dealt = shuffle(deck), people = shuffle(T().people.slice());
    Object.assign(M(), { phase: 'deal', day: 0, roles: {}, who: {}, alive: {}, ready: {}, acts: {}, votes: {}, acc: {}, inv: {}, last: null, end: null, deadline: 0, paused: 0, story: [] });
    order.forEach((id, i) => { M().roles[id] = dealt[i]; M().alive[id] = true; M().who[id] = people[i % people.length]; });
    S.phase = 'mafia';
    music(c.theme, c.music); say('intro'); fx.sound('q');
    ctx.changed(); ctx.render(); loop();
  }
  function startNight() {
    Object.assign(M(), { phase: 'night', day: M().day + 1, acts: {}, votes: {}, acc: {}, deadline: Date.now() + M().cfg.night * 1000, paused: 0 });
    say('night'); fx.sound('q'); ctx.changed(); ctx.render();
  }
  function resolveNight() {
    const mm = M(), picks = {};
    alive().filter(id => mm.roles[id] === 'mafia' && mm.acts[id]).forEach(id => picks[mm.acts[id]] = (picks[mm.acts[id]] || 0) + 1);
    const top = Object.entries(picks).sort((a, b) => b[1] - a[1]);
    const target = top.length ? (top.length > 1 && top[0][1] === top[1][1] ? shuffle(top.filter(t => t[1] === top[0][1]))[0][0] : top[0][0]) : null;
    const docs = alive().filter(id => mm.roles[id] === 'doctor').map(id => mm.acts[id]);
    const saved = target && docs.includes(target);
    if (target && !saved) mm.alive[target] = false;
    mm.last = { kind: 'night', victim: target && !saved ? target : null, saved: !!saved, role: target && !saved && mm.cfg.reveal ? mm.roles[target] : null, seed: Math.random() * 1e4 | 0 };
    mm.phase = 'morning'; mm.deadline = 0;
    say(mm.last.victim ? 'kill' : saved ? 'saved' : 'quiet');
    sting(mm.last.victim ? 'death' : saved ? 'saved' : 'vote');
    (mm.story ||= []).push(mm.last.victim ? `Night ${mm.day}: ${name(mm.last.victim)} was taken` : saved ? `Night ${mm.day}: someone was saved` : `Night ${mm.day}: a quiet night`);
    if (!checkWin()) { ctx.changed(); ctx.render(); }
  }
  function startTalk() { Object.assign(M(), { phase: 'day', acc: {}, deadline: Date.now() + M().cfg.talk * 1000, paused: 0 }); say('talk'); ctx.changed(); ctx.render(); }
  function startVote() { Object.assign(M(), { phase: 'vote', votes: {}, deadline: Date.now() + M().cfg.vote * 1000, paused: 0 }); say('vote'); fx.sound('q'); ctx.changed(); ctx.render(); }
  function resolveVote() {
    const mm = M(), tally = {};
    Object.values(mm.votes).forEach(v => { tally[v] = (tally[v] || 0) + 1; });
    const top = Object.entries(tally).filter(([k]) => k !== 'skip').sort((a, b) => b[1] - a[1]);
    const skip = tally.skip || 0;
    const out = top.length && (top.length === 1 || top[0][1] > top[1][1]) && top[0][1] > skip ? top[0][0] : null;
    mm.last = { kind: 'vote', out, role: out && mm.cfg.reveal ? mm.roles[out] : null, wasMafia: out ? mm.roles[out] === 'mafia' : null, votes: { ...mm.votes }, tally, anon: mm.cfg.anon, seed: Math.random() * 1e4 | 0 };
    sting('gavel');
    (mm.story ||= []).push(out ? `Day ${mm.day}: the town voted out ${name(out)}` : `Day ${mm.day}: the vote was split`);
    // last words come before the reveal; the player is still standing while they speak
    if (out && mm.cfg.last) { mm.phase = 'last'; mm.deadline = Date.now() + 20000; say('last'); ctx.changed(); ctx.render(); return; }
    verdict();
  }
  function verdict() {
    const mm = M(), out = mm.last?.out;
    if (out) mm.alive[out] = false;
    mm.phase = 'verdict'; mm.deadline = 0;
    if (out) { say('out', mm.cfg.reveal ? (mm.roles[out] === 'mafia' ? 'wasMafia' : 'wasTown') : ''); sting('death'); } else say('tie');
    if (!checkWin()) { ctx.changed(); ctx.render(); }
  }
  function checkWin() {
    const mm = M(), a = alive(), maf = a.filter(id => mm.roles[id] === 'mafia').length, town = a.length - maf;
    if (maf && maf < town) return false;
    mm.end = { winner: maf ? 'mafia' : 'town' };
    mm.phase = 'end'; mm.deadline = 0;
    // let the news line play first, then the ending
    const L = T().lines;
    mm.parts = [...(mm.parts || []), (maf ? L.winMafia : L.winTown)[0]]; mm.line = mm.parts.join(' ');
    if (mm.cfg.voice) speak(mm.parts);
    fx.sound('final'); fx.confetti(5000);
    ctx.changed(); ctx.render(); return true;
  }
  function loop() {
    clearInterval(tick);
    tick = setInterval(() => {
      const S = ctx.S(); if (S.phase !== 'mafia') { music(null, false); return clearInterval(tick); }
      const mm = M(), el = $('#mclock');
      if (mm.deadline && !mm.paused) {
        const left = mm.deadline - Date.now();
        if (el) el.textContent = fmtT(left);
        const ring = $('#mlastring'); if (ring) ring.style.setProperty('--p', Math.max(0, left / 20000));
        if (left <= 0) { if (mm.phase === 'night') resolveNight(); else if (mm.phase === 'day') startVote(); else if (mm.phase === 'vote') resolveVote(); else if (mm.phase === 'last') verdict(); }
      }
    }, 250);
  }
  const fmtT = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

  // ---------- messages from phones ----------
  function onMsg(pid, m) {
    const mm = M(); if (ctx.S().phase !== 'mafia' || !mm.roles[pid]) return;
    if (m.t === 'mready' && mm.phase === 'deal') { mm.ready[pid] = true; ctx.changed(); renderStatusOnly(); if (Object.keys(mm.roles).every(id => mm.ready[id])) setTimeout(() => M().phase === 'deal' && (say('dealt'), ctx.changed(), ctx.render()), 600); return; }
    if (!mm.alive[pid]) return;
    if (m.t === 'mact' && mm.phase === 'night' && mm.roles[m.target] && mm.alive[m.target]) {
      mm.acts[pid] = m.target;
      if (mm.roles[pid] === 'detective' && !mm.inv[pid + ':' + mm.day]) mm.inv[pid + ':' + mm.day] = { day: mm.day, target: m.target, mafia: mm.roles[m.target] === 'mafia' };
      fx.sound('tick2'); ctx.changed(); renderStatusOnly();
      if (alive().every(id => mm.acts[id])) setTimeout(() => M().phase === 'night' && resolveNight(), 1200);
      return;
    }
    // pointing a finger during the day: everyone sees who suspects whom
    if (m.t === 'maccuse' && mm.phase === 'day' && (m.target == null || (mm.alive[m.target] && m.target !== pid))) {
      if (m.target) { mm.acc[pid] = m.target; sting('accuse'); flashAccuse(pid, m.target); } else delete mm.acc[pid];
      ctx.changed(); ctx.render(); return;
    }
    if (m.t === 'mvote' && mm.phase === 'vote' && (m.target === 'skip' || (mm.alive[m.target] && m.target !== pid))) {
      mm.votes[pid] = m.target; sting('vote'); ctx.changed(); renderStatusOnly();
      if (alive().every(id => mm.votes[id])) setTimeout(() => M().phase === 'vote' && resolveVote(), 1000);
    }
  }
  // someone went home: they are out of the story, and nobody waits for them. Their role counts as gone
  function leave(pid) {
    const mm = M(); if (!mm.roles[pid] || mm.phase === 'end') return; const was = mm.alive[pid];
    mm.ready[pid] = true; mm.alive[pid] = false; delete mm.acts[pid]; delete mm.votes[pid]; delete mm.acc[pid];
    for (const o of [mm.acts, mm.votes, mm.acc]) for (const k in o) if (o[k] === pid) delete o[k]; // whoever had picked them picks again
    if (!was) return ctx.render(); (mm.story ||= []).push(`${name(pid)} left town`);
    if (mm.phase === 'last' && mm.last?.out === pid) return verdict();
    if (checkWin()) return; ctx.render();
    if (mm.phase === 'night' && alive().every(id => mm.acts[id])) setTimeout(() => M().phase === 'night' && resolveNight(), 1200);
    if (mm.phase === 'vote' && alive().every(id => mm.votes[id])) setTimeout(() => M().phase === 'vote' && resolveVote(), 1000);
  }
  function flashAccuse(by, target) {
    const d = document.createElement('div'); d.className = 'maccflash';
    d.innerHTML = `<b>${esc(name(by))}</b><span>points at</span><b class="t">${esc(name(target))}</b>`;
    document.body.append(d); setTimeout(() => d.classList.add('out'), 2200); setTimeout(() => d.remove(), 2700);
  }

  // ---------- what phones see ----------
  function pub() {
    const mm = M(), S = ctx.S(); if (S.phase !== 'mafia') return { phase: 'setup' };
    const showRoles = mm.phase === 'end';
    return { phase: mm.phase, day: mm.day, line: mm.line, alive: mm.alive, paused: !!mm.paused, ready: Object.keys(mm.ready), acted: mm.phase === 'night' ? Object.keys(mm.acts).length : 0, voted: mm.phase === 'vote' ? Object.keys(mm.votes) : [],
      last: mm.last && { ...mm.last, votes: mm.last.anon && mm.phase !== 'end' ? null : mm.last.votes, role: mm.phase === 'last' ? null : mm.last.role }, end: mm.end, roles: showRoles ? mm.roles : outRoles(), counts: counts(), reveal: mm.cfg.reveal, theme: mm.cfg.theme, blood: mm.cfg.blood, who: mm.who, acc: mm.phase === 'day' ? mm.acc : {} };
  }
  function outRoles() { const mm = M(), r = {}; if (!mm.cfg.reveal) return r; Object.keys(mm.roles).forEach(id => { if (!mm.alive[id]) r[id] = mm.roles[id]; }); return r; }
  function counts() { const c = {}; Object.values(M().roles).forEach(r => c[r] = (c[r] || 0) + 1); return c; }
  function leftMs() { const mm = M(); if (!mm.deadline) return 0; return Math.max(0, mm.deadline - (mm.paused || Date.now())); }
  // one private message per player: their role, partners, and what only they may know
  function pushPrivate() {
    const S = ctx.S(), mm = M(); if (S.phase !== 'mafia' || !ctx.net()) return;
    const mafiaIds = Object.keys(mm.roles).filter(id => mm.roles[id] === 'mafia');
    for (const id of Object.keys(mm.roles)) {
      const role = mm.roles[id], d = { role, act: mm.acts[id] || null, vote: mm.votes[id] || null, acc: mm.acc?.[id] || null };
      if (role === 'mafia') { d.mates = mafiaIds.filter(x => x !== id).map(x => ({ id: x, name: name(x), alive: !!mm.alive[x] })); if (mm.phase === 'night') d.picks = mafiaIds.filter(x => mm.acts[x]).map(x => ({ by: name(x), target: name(mm.acts[x]) })); }
      if (role === 'detective') d.inv = Object.entries(mm.inv).filter(([k]) => k.startsWith(id + ':')).map(([, v]) => ({ day: v.day, name: name(v.target), mafia: v.mafia }));
      if (!mm.alive[id]) d.all = mm.roles; // the out can watch every role
      ctx.net().send({ t: 'mpriv', to: id, d: hide(d) });
    }
  }

  // ---------- TV ----------
  const timeOf = ph => ['night', 'deal'].includes(ph) ? 'night' : ph === 'morning' ? 'dawn' : ph === 'end' ? (M().end?.winner === 'mafia' ? 'night' : 'day') : ['vote', 'last', 'verdict'].includes(ph) ? 'dusk' : 'day';
  // the morning news, styled for the theme: a newspaper, a notice board, a crier's scroll or a sealed letter
  function newsHTML(L, ps) {
    const t = T(), mm = M();
    const v = L.victim && ps[L.victim];
    const head = v ? `${esc(v.name)} is gone` : L.saved ? 'A life saved in the night' : 'A quiet night';
    const sub = v ? `${esc(mm.who[L.victim] || '')}${L.role ? ` · was the ${esc(RV(L.role).name)}` : ''}` : L.saved ? 'The Mafia struck, but the Doctor stepped in' : 'Everyone wakes up safe';
    return `<div class="mnews nw-${mm.cfg.theme}"><div class="mast">${esc(t.paper)}<small>Day ${mm.day}</small></div>${v ? `<div class="mvictim">${mm.cfg.blood ? splashSVG(L.seed) : roseSVG()}<span class="av huge">${avi(v.av)}</span></div>` : `<div class="mvictim safe">${ic(L.saved ? 'heart' : 'moon', 'big')}</div>`}<h1>${head}</h1><p class="sub">${sub}</p><p class="story">${esc(mm.line)}</p></div>`;
  }
  // the vote, counted one ballot at a time: each voter's picture drops in next to the person they chose
  function verdictHTML(L, ps) {
    const mm = M(), o = L.out && ps[L.out], r = L.role && RV(L.role);
    const groups = {}; Object.entries(L.votes || {}).forEach(([by, t]) => (groups[t] ||= []).push(by));
    let k = 0;
    const rows = Object.entries(L.tally || {}).sort((a, b) => b[1] - a[1]).map(([t, n]) => `<div class="mvrow ${t === L.out ? 'top' : ''}"><b>${esc(t === 'skip' ? 'Skip' : ps[t]?.name || '?')}</b><span class="mvb">${L.anon ? Array.from({ length: n }, () => `<i class="mvballot" style="--i:${k++}"></i>`).join('') : (groups[t] || []).map(by => `<span class="av" style="--i:${k++}">${avi(ps[by]?.av || '')}</span>`).join('')}</span><em>${n}</em></div>`).join('');
    const stamp = o ? `<div class="mout" style="--i:${k}">${mm.cfg.blood ? splashSVG(L.seed) : roseSVG()}<span class="av huge">${avi(o.av)}</span><h1 class="mtitle">${esc(o.name)} ${esc(T().out)}</h1><p class="sub">${esc(mm.who[L.out] || '')}</p>${r ? `<p class="rbig" style="--rc:${r.color}">${r.icon} ${r.name}</p>` : ''}</div>` : `<h1 class="mtitle">Nobody leaves today</h1>`;
    return `<div class="mverdict">${rows ? `<div class="mvotes">${rows}</div>` : ''}${stamp}</div>`;
  }
  function render() {
    const S = ctx.S(), mm = M(), ps = players(), t = T();
    const accCount = {}; Object.values(mm.acc || {}).forEach(x => accCount[x] = (accCount[x] || 0) + 1);
    const ring = Object.keys(mm.roles).map(id => {
      const p = ps[id] || { name: '?', av: '' }, out = !mm.alive[id], r = (mm.phase === 'end' || (out && mm.cfg.reveal)) ? RV(mm.roles[id]) : null;
      const st = mm.phase === 'deal' ? (mm.ready[id] ? 'ok' : '') : mm.phase === 'vote' ? (mm.votes[id] ? 'ok' : '') : '';
      const acc = mm.phase === 'day' && accCount[id] ? `<span class="macc">${ic('arrow-down')}${accCount[id]}</span>` : '';
      const spot = mm.phase === 'last' && mm.last?.out === id ? ' spot' : '';
      return `<div class="mp ${out ? 'out' : ''} ${st}${spot}" ${r ? `style="--rc:${r.color}"` : ''}>${acc}<span class="av">${avi(p.av)}</span><span class="nm">${esc(p.name)}</span><span class="who">${esc(mm.who?.[id] || '')}</span>${r ? `<span class="rtag">${r.icon} ${r.name}</span>` : ''}</div>`;
    }).join('');
    let main = '', ctrls = '';
    const clock = `<div class="mclock" id="mclock">${fmtT(leftMs())}</div>`;
    if (mm.phase === 'deal') {
      main = `<p class="kicker">${esc(t.town)}</p><h1 class="mtitle">Check your phone</h1><p class="mline">${esc(mm.line)}</p><p class="muted">${Object.keys(mm.ready).length}/${Object.keys(mm.roles).length} ready</p>`;
      ctrls = `<button class="btn big" data-next id="mnext">Start night 1</button>`;
    } else if (mm.phase === 'night') {
      main = `<p class="kicker">Night ${mm.day}</p><h1 class="mtitle">${esc(t.town)} sleeps</h1><p class="mline">${esc(mm.line)}</p>${clock}<p class="muted" id="mstat">${Object.keys(mm.acts).length}/${alive().length} ready</p><div class="meyes" aria-hidden="true">${'<i></i>'.repeat(Math.min(4, Object.values(mm.roles).filter(r => r === 'mafia').length))}</div>`;
      ctrls = `<button class="btn ghost" id="mpause">${mm.paused ? 'Resume' : 'Pause'}</button><button class="btn big" data-next id="mnext">Wake the town</button>`;
    } else if (mm.phase === 'morning') {
      main = newsHTML(mm.last, ps);
      ctrls = `<button class="btn big" data-next id="mnext">Start talking</button>`;
    } else if (mm.phase === 'day') {
      const pairs = Object.entries(mm.acc || {});
      main = `<p class="kicker">Day ${mm.day}</p><h1 class="mtitle">Who's lying?</h1><p class="mline">${esc(mm.line)}</p>${clock}${pairs.length ? `<div class="mfingers">${pairs.slice(-6).map(([a, b]) => `<span><b>${esc(name(a))}</b>${ic('chevron-right')}<b class="t">${esc(name(b))}</b></span>`).join('')}</div>` : '<p class="muted">Point the finger from your phone</p>'}`;
      ctrls = `<button class="btn ghost" id="mpause">${mm.paused ? 'Resume' : 'Pause'}</button><button class="btn ghost" id="mplus">+1 min</button><button class="btn big" data-next id="mnext">Vote now</button>`;
    } else if (mm.phase === 'vote') {
      main = `<p class="kicker">Day ${mm.day}</p><h1 class="mtitle">Vote on your phones</h1><p class="mline">${esc(mm.line)}</p>${clock}<p class="muted" id="mstat">${Object.keys(mm.votes).length}/${alive().length} voted</p>`;
      ctrls = `<button class="btn big" data-next id="mnext">Count the votes</button>`;
    } else if (mm.phase === 'last') {
      const o = ps[mm.last.out];
      main = `<p class="kicker">Last words</p><div class="mlast"><div class="mlastring" id="mlastring" style="--p:${leftMs() / 20000}"><span class="av huge">${avi(o?.av || '')}</span></div><h1 class="mtitle">${esc(o?.name || '')}</h1><p class="sub">${esc(mm.who[mm.last.out] || '')}</p><p class="mline">${esc(mm.line)}</p></div>`;
      ctrls = `<button class="btn big" data-next id="mnext">Reveal</button>`;
    } else if (mm.phase === 'verdict' || mm.phase === 'end') {
      const L = mm.last;
      const news = L?.kind === 'vote' ? verdictHTML(L, ps) : L?.kind === 'night' ? newsHTML(L, ps) : '';
      if (mm.phase === 'end') {
        const w = mm.end.winner === 'mafia';
        const cast = Object.keys(mm.roles).map(id => { const r = RV(mm.roles[id]); return `<div class="mcast ${mm.roles[id] === 'mafia' ? 'bad' : ''}" style="--rc:${r.color}"><span class="av">${avi(ps[id]?.av || '')}</span><b>${esc(name(id))}</b><small>${esc(mm.who[id] || '')}</small><span class="rtag">${r.icon} ${r.name}</span></div>`; }).join('');
        main = `<p class="kicker">Game over</p><h1 class="mtitle win ${w ? 'mafwin' : 'townwin'}">${w ? esc(t.bad) + ' win' : 'The town wins'}</h1><p class="mline">${esc(mm.line)}</p><div class="mcastlist">${cast}</div>${(mm.story || []).length ? `<ol class="mstory">${mm.story.map(s => `<li>${esc(s)}</li>`).join('')}</ol>` : ''}`;
        ctrls = `<button class="btn ghost" id="mlobby">Back to lobby</button><button class="btn big" data-next id="mnext">Deal again</button>`;
      } else {
        main = `<p class="kicker">Day ${mm.day}</p>${news}<p class="mline">${esc(mm.line)}</p>`;
        ctrls = `<button class="btn big" data-next id="mnext">Night falls</button>`;
      }
    }
    const time = timeOf(mm.phase);
    ctx.app().innerHTML = ctx.shell(`<main class="mafia th-${mm.cfg.theme} tm-${time} ph-${mm.phase} ${mm.cfg.blood ? 'blood' : 'noblood'}">
      <div class="mbg">${sceneSVG(mm.cfg.theme, time)}</div>
      <section class="mstage">${main}</section>
      <section class="mring">${ring}</section>
      <footer class="qfoot"><div class="row gap"><button class="btn ghost" id="mrepeat">${ic('rotate-ccw')}Repeat</button><button class="btn ghost" id="mroles">${ic('drama')}Roles</button><button class="btn ghost" id="mmus">${ic('music')}${mm.cfg.music ? 'Music off' : 'Music on'}</button></div><div class="ctrls">${ctrls}</div></footer></main>`, 'tint-mafia');
    const next = { deal: startNight, night: resolveNight, morning: startTalk, day: startVote, vote: resolveVote, last: verdict, verdict: startNight, end: start }[mm.phase];
    $('#mnext') && ($('#mnext').onclick = () => next());
    $('#mpause') && ($('#mpause').onclick = () => { if (mm.paused) { mm.deadline += Date.now() - mm.paused; mm.paused = 0; } else mm.paused = Date.now(); ctx.changed(); render(); });
    $('#mplus') && ($('#mplus').onclick = () => { mm.deadline += 60000; ctx.changed(); });
    $('#mlobby') && ($('#mlobby').onclick = () => { music(null, false); hush(); S.phase = 'lobby'; mm.phase = 'setup'; ctx.changed(); ctx.render(); });
    $('#mrepeat').onclick = repeat;
    $('#mmus').onclick = () => { mm.cfg.music = !mm.cfg.music; music(mm.cfg.theme, mm.cfg.music); ctx.changed(); render(); };
    $('#mroles').onclick = () => { const c = counts(); ctx.openDialog('Roles in play', `<div class="rolelist">${Object.keys(ROLES).filter(k => c[k]).map(k => { const r = RV(k); return `<p><b style="color:${r.color}">${r.icon} ${r.name} × ${c[k]}</b><br><span class="muted">${esc(r.blurb)}</span></p>`; }).join('')}</div>`); };
    loop();
  }
  function renderStatusOnly() {
    const mm = M(), el = $('#mstat');
    if (mm.phase === 'night' && el) el.textContent = `${Object.keys(mm.acts).length}/${alive().length} ready`;
    else if (mm.phase === 'vote' && el) { el.textContent = `${Object.keys(mm.votes).length}/${alive().length} voted`; }
    if (mm.phase === 'deal' || mm.phase === 'vote') ctx.render();
  }
  function toLobby() { clearInterval(tick); music(null, false); hush(); const mm = M(); mm.phase = 'setup'; mm.deadline = 0; mm.paused = 0; ctx.S().phase = 'lobby'; ctx.changed(); ctx.render(); }
  return { leave, setupHTML, wireSetup, start, onMsg, pub: () => ({ ...pub(), leftMs: leftMs() }), pushPrivate, render, toLobby, speak: t => speak(t) };
}
