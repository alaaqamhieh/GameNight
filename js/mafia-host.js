// Mafia mode, host (TV) side. Classic social-deduction party game: secret roles on phones,
// night actions in silence, morning news, discussion timer, town vote. The TV is the narrator.
import { $, $$, esc, shuffle, hide } from './shared.js';
import { fx } from './fx.js';

export const ROLES = {
  mafia: { name: 'Mafia', icon: '🎩', color: '#ff5a4e', team: 'mafia', blurb: 'Each night, agree with your partners on someone to remove. By day, blend in.' },
  doctor: { name: 'Doctor', icon: '🩺', color: '#2ec4b6', team: 'town', blurb: 'Each night, pick one person to protect. You can pick yourself.' },
  detective: { name: 'Detective', icon: '🔍', color: '#b388ff', team: 'town', blurb: 'Each night, look into one person and learn if they are Mafia.' },
  citizen: { name: 'Citizen', icon: '🏠', color: '#ffc93c', team: 'town', blurb: 'Find the Mafia by talking, watching and voting.' }
};

// Narrator lines. Fixed lines (no names) so they can later be swapped for recorded audio files.
const LINES = {
  intro: ['Welcome to Midnight Hollow. A quiet town, with a few people who are not who they seem. Look at your phone, and keep your role to yourself.'],
  dealt: ['Everyone knows who they are. Let the first night begin.'],
  night: ['Night falls over Midnight Hollow. Keep your eyes on your own phone, and act in silence.', 'The streetlights flicker off. Night has come. Make your choices quietly.', 'Darkness again. The town sleeps, but not everyone is resting.'],
  kill: ['The sun rises over Midnight Hollow, and the town wakes up to bad news.', 'Morning comes. The town gathers in the square, and someone is missing.'],
  saved: ['The sun rises, and everyone is still here. Someone was attacked last night, but the doctor got there just in time.'],
  quiet: ['A quiet night. The whole town wakes up safe.'],
  talk: ['Now talk it over. Who is lying? You have a few minutes before the vote.', 'Time to talk. Ask questions, share suspicions, and watch faces closely.'],
  vote: ['Time is up. Vote on your phones. Who should leave town?'],
  out: ['The town has decided.', 'The votes are in.'],
  tie: ['The votes are split. Nobody leaves town today.'],
  wasMafia: ['They were Mafia.'],
  wasTown: ['They were innocent.'],
  winTown: ['The last of the Mafia is gone. Midnight Hollow is safe again. The town wins!'],
  winMafia: ['The Mafia now runs Midnight Hollow. The Mafia wins!']
};
const pickIdx = k => Math.floor(Math.random() * LINES[k].length);
const pickLine = k => LINES[k][pickIdx(k)];

export function mafiaDefaults() {
  return { cfg: { mafia: 0, doctor: true, detective: true, talk: 180, night: 60, vote: 60, reveal: true, voice: true, voiceName: '' }, phase: 'setup', day: 0, roles: {}, alive: {}, ready: {}, acts: {}, votes: {}, inv: {}, last: null, end: null, line: '', deadline: 0, paused: 0 };
}

export function createMafia(ctx) {
  const M = () => ctx.S().maf;
  const players = () => ctx.S().players;
  const name = id => players()[id]?.name || 'Someone';
  const alive = () => Object.keys(M().roles).filter(id => M().alive[id]);
  const autoMafia = n => Math.max(1, Math.floor(n / 4));
  let tick = 0;

  // ---------- narrator voice (placeholder: the device's best natural voice) ----------
  function voices() { return (window.speechSynthesis?.getVoices() || []).filter(v => /^en/i.test(v.lang)); }
  function bestVoice() {
    const vs = voices(), want = M().cfg.voiceName;
    return vs.find(v => v.name === want) || vs.find(v => /natural|neural|premium|enhanced/i.test(v.name) && /aria|jenny|ava|emma|sonia|libby|michelle|samantha|zoe|allison|female/i.test(v.name))
      || vs.find(v => /aria|jenny|ava|samantha|zoe|allison|google us english|google uk english female|sonia|libby|karen|moira|serena/i.test(v.name)) || vs[0];
  }
  function speak(text) {
    if (!M().cfg.voice || !window.speechSynthesis || !text) return;
    try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); const v = bestVoice(); if (v) u.voice = v; u.rate = 0.92; u.pitch = 1; speechSynthesis.speak(u); } catch {}
  }
  // Recorded narrator (Kokoro-82M, Apache-2.0, voice af_heart): one clip per line; device voice is the fallback.
  let clipQ = [], clipEl = null;
  function stopClips() { clipQ = []; if (clipEl) { clipEl.pause(); clipEl = null; } try { speechSynthesis.cancel(); } catch {} }
  function playClips(files, text) {
    stopClips(); if (!M().cfg.voice) return;
    if (M().cfg.voiceName) return speak(text);
    clipQ = files.slice();
    const next = () => { const f = clipQ.shift(); if (!f) return; clipEl = new Audio(`audio/narrator/${f}.mp3`); clipEl.onended = next; clipEl.play().catch(() => { clipQ = []; speak(text); }); clipEl.onerror = () => { clipQ = []; speak(text); }; };
    next();
  }
  function say(key, extraKey = '') {
    const i = pickIdx(key), files = [`${key}-${i}`]; let t = LINES[key][i];
    if (extraKey) { const j = pickIdx(extraKey); t += ' ' + LINES[extraKey][j]; files.push(`${extraKey}-${j}`); }
    M().line = t; M().clips = files; playClips(files, t);
  }
  function repeat() { const mm = M(); if (mm.clips) playClips(mm.clips, mm.line); else speak(mm.line); }

  // ---------- lobby panel ----------
  function setupHTML() {
    const c = M().cfg, n = Object.keys(players()).length, m = c.mafia || autoMafia(n);
    const town = Math.max(0, n - m - (c.doctor ? 1 : 0) - (c.detective ? 1 : 0));
    return `<div class="mafsetup">
      <h3>Mafia setup</h3>
      <p class="muted small">Roles are dealt in secret to each phone. The TV narrates, runs the clock and counts the votes. Best with 5 or more players.</p>
      <div class="rolerow"><span class="rchip" style="--rc:${ROLES.mafia.color}">${ROLES.mafia.icon} Mafia</span><div class="stepper"><button class="btn small ghost" data-mstep="-1" aria-label="Fewer Mafia">−</button><b id="mcount">${m}</b><button class="btn small ghost" data-mstep="1" aria-label="More Mafia">+</button></div><small class="muted">${c.mafia ? 'set by you' : 'auto: 1 for every 4 players'}</small></div>
      <label class="rolerow tick"><input type="checkbox" id="mdoc" ${c.doctor ? 'checked' : ''}><span class="rchip" style="--rc:${ROLES.doctor.color}">${ROLES.doctor.icon} Doctor</span><small class="muted">protects one person each night</small></label>
      <label class="rolerow tick"><input type="checkbox" id="mdet" ${c.detective ? 'checked' : ''}><span class="rchip" style="--rc:${ROLES.detective.color}">${ROLES.detective.icon} Detective</span><small class="muted">checks one person each night</small></label>
      <div class="rolerow"><span class="rchip" style="--rc:${ROLES.citizen.color}">${ROLES.citizen.icon} Citizens</span><b>${town}</b><small class="muted">everyone else</small></div>
      <div class="mafopts">
        <label>Talk time <select id="mtalk">${[60, 120, 180, 240, 300, 420].map(s => `<option value="${s}" ${s === c.talk ? 'selected' : ''}>${s / 60} min</option>`).join('')}</select></label>
        <label class="tick"><input type="checkbox" id="mrev" ${c.reveal ? 'checked' : ''}>Show a player's role when they are out</label>
        <label class="tick"><input type="checkbox" id="mvoice" ${c.voice ? 'checked' : ''}>Narrator reads out loud</label>
        <div class="row gap"><select id="mvname" aria-label="Narrator voice"><option value="">Recorded narrator (natural voice)</option>${voices().map(v => `<option ${v.name === c.voiceName ? 'selected' : ''}>${esc(v.name)}</option>`).join('')}</select><button class="btn small ghost" id="mtest">Test voice</button></div>
      </div></div>`;
  }
  function wireSetup(rerender) {
    const c = M().cfg, n = Object.keys(players()).length;
    $$('[data-mstep]').forEach(b => b.onclick = () => { const cur = c.mafia || autoMafia(n); c.mafia = Math.min(Math.max(1, cur + +b.dataset.mstep), Math.max(1, Math.floor((n - 1) / 2))); ctx.changed(); rerender(); });
    $('#mdoc').onchange = e => { c.doctor = e.target.checked; ctx.changed(); rerender(); };
    $('#mdet').onchange = e => { c.detective = e.target.checked; ctx.changed(); rerender(); };
    $('#mtalk').onchange = e => { c.talk = +e.target.value; ctx.changed(); };
    $('#mrev').onchange = e => { c.reveal = e.target.checked; ctx.changed(); };
    $('#mvoice').onchange = e => { c.voice = e.target.checked; ctx.changed(); };
    $('#mvname').onchange = e => { c.voiceName = e.target.value; ctx.changed(); };
    $('#mtest').onclick = () => { const v = c.voice; c.voice = true; playClips(['intro-0'], LINES.intro[0]); c.voice = v; };
    if (window.speechSynthesis && !voices().length) speechSynthesis.onvoiceschanged = () => { speechSynthesis.onvoiceschanged = null; rerender(); };
  }

  // ---------- game flow ----------
  function start() {
    const S = ctx.S(), ids = Object.keys(S.players);
    if (ids.length < 4) { ctx.toast('Mafia needs at least 4 players. 6 or more is best.'); return; }
    const c = M().cfg, m = Math.min(c.mafia || autoMafia(ids.length), Math.max(1, Math.floor((ids.length - 1) / 2)));
    const deck = [...Array(m).fill('mafia'), ...(c.doctor ? ['doctor'] : []), ...(c.detective ? ['detective'] : [])];
    while (deck.length < ids.length) deck.push('citizen');
    const order = shuffle(ids), dealt = shuffle(deck);
    Object.assign(M(), { phase: 'deal', day: 0, roles: {}, alive: {}, ready: {}, acts: {}, votes: {}, inv: {}, last: null, end: null, deadline: 0, paused: 0 });
    order.forEach((id, i) => { M().roles[id] = dealt[i]; M().alive[id] = true; });
    S.phase = 'mafia';
    say('intro'); fx.sound('q');
    ctx.changed(); ctx.render(); loop();
  }
  function startNight() {
    Object.assign(M(), { phase: 'night', day: M().day + 1, acts: {}, votes: {}, deadline: Date.now() + M().cfg.night * 1000, paused: 0 });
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
    mm.last = { kind: 'night', victim: target && !saved ? target : null, saved: !!saved, role: target && !saved && mm.cfg.reveal ? mm.roles[target] : null };
    mm.phase = 'morning'; mm.deadline = 0;
    say(mm.last.victim ? 'kill' : saved ? 'saved' : 'quiet');
    fx.sound('reveal');
    if (!checkWin()) { ctx.changed(); ctx.render(); }
  }
  function startTalk() { Object.assign(M(), { phase: 'day', deadline: Date.now() + M().cfg.talk * 1000, paused: 0 }); say('talk'); ctx.changed(); ctx.render(); }
  function startVote() { Object.assign(M(), { phase: 'vote', votes: {}, deadline: Date.now() + M().cfg.vote * 1000, paused: 0 }); say('vote'); fx.sound('q'); ctx.changed(); ctx.render(); }
  function resolveVote() {
    const mm = M(), tally = {};
    Object.values(mm.votes).forEach(v => { tally[v] = (tally[v] || 0) + 1; });
    const top = Object.entries(tally).filter(([k]) => k !== 'skip').sort((a, b) => b[1] - a[1]);
    const skip = tally.skip || 0;
    const out = top.length && (top.length === 1 || top[0][1] > top[1][1]) && top[0][1] > skip ? top[0][0] : null;
    if (out) mm.alive[out] = false;
    mm.last = { kind: 'vote', out, role: out && mm.cfg.reveal ? mm.roles[out] : null, wasMafia: out ? mm.roles[out] === 'mafia' : null, votes: { ...mm.votes } };
    mm.phase = 'verdict'; mm.deadline = 0;
    if (out) say('out', mm.cfg.reveal ? (mm.roles[out] === 'mafia' ? 'wasMafia' : 'wasTown') : ''); else say('tie');
    fx.sound('reveal');
    if (!checkWin()) { ctx.changed(); ctx.render(); }
  }
  function checkWin() {
    const mm = M(), a = alive(), maf = a.filter(id => mm.roles[id] === 'mafia').length, town = a.length - maf;
    if (maf && maf < town) return false;
    mm.end = { winner: maf ? 'mafia' : 'town' };
    mm.phase = 'end'; mm.deadline = 0;
    // keep the morning or verdict news in view under the result
    say(maf ? 'winMafia' : 'winTown'); fx.sound('final'); fx.confetti(5000);
    ctx.changed(); ctx.render(); return true;
  }
  function loop() {
    clearInterval(tick);
    tick = setInterval(() => {
      const S = ctx.S(); if (S.phase !== 'mafia') return clearInterval(tick);
      const mm = M(), el = $('#mclock');
      if (mm.deadline && !mm.paused) {
        const left = mm.deadline - Date.now();
        if (el) el.textContent = fmtT(left);
        if (left <= 0) { if (mm.phase === 'night') resolveNight(); else if (mm.phase === 'day') startVote(); else if (mm.phase === 'vote') resolveVote(); }
      }
    }, 300);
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
    if (m.t === 'mvote' && mm.phase === 'vote' && (m.target === 'skip' || (mm.alive[m.target] && m.target !== pid))) {
      mm.votes[pid] = m.target; fx.sound('tick2'); ctx.changed(); renderStatusOnly();
      if (alive().every(id => mm.votes[id])) setTimeout(() => M().phase === 'vote' && resolveVote(), 1000);
    }
  }

  // ---------- what phones see ----------
  function pub() {
    const mm = M(), S = ctx.S(); if (S.phase !== 'mafia') return { phase: 'setup' };
    const showRoles = mm.phase === 'end';
    return { phase: mm.phase, day: mm.day, line: mm.line, alive: mm.alive, paused: !!mm.paused, ready: Object.keys(mm.ready), acted: mm.phase === 'night' ? Object.keys(mm.acts).length : 0, voted: mm.phase === 'vote' ? Object.keys(mm.votes) : [],
      last: mm.last, end: mm.end, roles: showRoles ? mm.roles : outRoles(), counts: counts(), reveal: mm.cfg.reveal };
  }
  function outRoles() { const mm = M(), r = {}; if (!mm.cfg.reveal) return r; Object.keys(mm.roles).forEach(id => { if (!mm.alive[id]) r[id] = mm.roles[id]; }); return r; }
  function counts() { const c = {}; Object.values(M().roles).forEach(r => c[r] = (c[r] || 0) + 1); return c; }
  function leftMs() { const mm = M(); if (!mm.deadline) return 0; return Math.max(0, mm.deadline - (mm.paused || Date.now())); }
  // one private message per player: their role, partners, and what only they may know
  function pushPrivate() {
    const S = ctx.S(), mm = M(); if (S.phase !== 'mafia' || !ctx.net()) return;
    const mafiaIds = Object.keys(mm.roles).filter(id => mm.roles[id] === 'mafia');
    for (const id of Object.keys(mm.roles)) {
      const role = mm.roles[id], d = { role, act: mm.acts[id] || null, vote: mm.votes[id] || null };
      if (role === 'mafia') { d.mates = mafiaIds.filter(x => x !== id).map(x => ({ id: x, name: name(x), alive: !!mm.alive[x] })); if (mm.phase === 'night') d.picks = mafiaIds.filter(x => mm.acts[x]).map(x => ({ by: name(x), target: name(mm.acts[x]) })); }
      if (role === 'detective') d.inv = Object.entries(mm.inv).filter(([k]) => k.startsWith(id + ':')).map(([, v]) => ({ day: v.day, name: name(v.target), mafia: v.mafia }));
      if (!mm.alive[id]) d.all = mm.roles; // the out can watch every role
      ctx.net().send({ t: 'mpriv', to: id, d: hide(d) });
    }
  }

  // ---------- TV ----------
  function render() {
    const S = ctx.S(), mm = M(), ps = players();
    const ring = Object.keys(mm.roles).map(id => {
      const p = ps[id] || { name: '?', av: '❔' }, out = !mm.alive[id], r = (mm.phase === 'end' || (out && mm.cfg.reveal)) ? ROLES[mm.roles[id]] : null;
      const st = mm.phase === 'deal' ? (mm.ready[id] ? 'ok' : '') : mm.phase === 'vote' ? (mm.votes[id] ? 'ok' : '') : '';
      return `<div class="mp ${out ? 'out' : ''} ${st}" ${r ? `style="--rc:${r.color}"` : ''}><span class="av">${esc(p.av)}</span><span class="nm">${esc(p.name)}</span>${r ? `<span class="rtag">${r.icon} ${r.name}</span>` : ''}</div>`;
    }).join('');
    const night = mm.phase === 'night' || mm.phase === 'deal' || (mm.phase === 'end' && mm.end?.winner === 'mafia');
    let main = '', ctrls = '';
    const clock = `<div class="mclock" id="mclock">${fmtT(leftMs())}</div>`;
    if (mm.phase === 'deal') {
      main = `<p class="kicker">Midnight Hollow</p><h1 class="mtitle">Check your phone</h1><p class="mline">${esc(mm.line)}</p><p class="muted">${Object.keys(mm.ready).length} of ${Object.keys(mm.roles).length} have seen their role</p>`;
      ctrls = `<button class="btn big" data-next id="mnext">Start night 1</button>`;
    } else if (mm.phase === 'night') {
      main = `<div class="moon"></div><p class="kicker">Night ${mm.day}</p><h1 class="mtitle">The town sleeps</h1><p class="mline">${esc(mm.line)}</p>${clock}<p class="muted" id="mstat">${Object.keys(mm.acts).length} of ${alive().length} have made their choice</p>`;
      ctrls = `<button class="btn ghost" id="mpause">${mm.paused ? 'Resume' : 'Pause'}</button><button class="btn big" data-next id="mnext">Wake the town</button>`;
    } else if (mm.phase === 'morning') {
      const L = mm.last, v = L.victim && ps[L.victim], r = L.role && ROLES[L.role];
      main = `<div class="sun"></div><p class="kicker">Morning, day ${mm.day}</p>${v ? `<div class="victim"><span class="av huge">${esc(v.av)}</span><h1 class="mtitle">${esc(v.name)} is out</h1>${r ? `<p class="rbig" style="--rc:${r.color}">${r.icon} ${r.name}</p>` : ''}</div>` : `<h1 class="mtitle">${L.saved ? 'Saved by the Doctor!' : 'Everyone made it'}</h1>`}<p class="mline">${esc(mm.line)}</p>`;
      ctrls = `<button class="btn big" data-next id="mnext">Start talking</button>`;
    } else if (mm.phase === 'day') {
      main = `<div class="sun"></div><p class="kicker">Day ${mm.day}</p><h1 class="mtitle">Who's lying?</h1><p class="mline">${esc(mm.line)}</p>${clock}`;
      ctrls = `<button class="btn ghost" id="mpause">${mm.paused ? 'Resume' : 'Pause'}</button><button class="btn ghost" id="mplus">+1 min</button><button class="btn big" data-next id="mnext">Vote now</button>`;
    } else if (mm.phase === 'vote') {
      main = `<p class="kicker">Day ${mm.day}</p><h1 class="mtitle">Vote on your phones</h1><p class="mline">${esc(mm.line)}</p>${clock}<p class="muted" id="mstat">${Object.keys(mm.votes).length} of ${alive().length} have voted</p>`;
      ctrls = `<button class="btn big" data-next id="mnext">Count the votes</button>`;
    } else if (mm.phase === 'verdict' || mm.phase === 'end') {
      const L = mm.last;
      let news = '';
      if (L?.kind === 'vote') {
        const o = L.out && ps[L.out], r = L.role && ROLES[L.role];
        const tally = {}; Object.entries(L.votes || {}).forEach(([by, t]) => (tally[t] ||= []).push(ps[by]?.av || '❔'));
        news = `${o ? `<div class="victim"><span class="av huge">${esc(o.av)}</span><h1 class="mtitle">${esc(o.name)} leaves town</h1>${r ? `<p class="rbig" style="--rc:${r.color}">${r.icon} ${r.name}</p>` : ''}</div>` : `<h1 class="mtitle">Nobody leaves today</h1>`}
          <div class="tally">${Object.entries(tally).sort((a, b) => b[1].length - a[1].length).map(([t, avs]) => `<div><b>${esc(t === 'skip' ? 'Skipped' : ps[t]?.name || '?')}</b><span>${avs.map(esc).join(' ')}</span></div>`).join('')}</div>`;
      } else if (L?.kind === 'night') {
        const v = L.victim && ps[L.victim], r = L.role && ROLES[L.role];
        news = v ? `<div class="victim"><span class="av huge">${esc(v.av)}</span><h1 class="mtitle small">${esc(v.name)} was taken in the night</h1>${r ? `<p class="rbig" style="--rc:${r.color}">${r.icon} ${r.name}</p>` : ''}</div>` : '';
      }
      if (mm.phase === 'end') {
        const w = mm.end.winner === 'mafia';
        main = `<p class="kicker">Game over</p><h1 class="mtitle win ${w ? 'mafwin' : 'townwin'}">${w ? '🎩 The Mafia wins' : '🏠 The town wins'}</h1><p class="mline">${esc(mm.line)}</p>${news}`;
        ctrls = `<button class="btn ghost" id="mlobby">Back to lobby</button><button class="btn big" data-next id="mnext">Deal again</button>`;
      } else {
        main = `<p class="kicker">Day ${mm.day}</p>${news}<p class="mline">${esc(mm.line)}</p>`;
        ctrls = `<button class="btn big" data-next id="mnext">Night falls</button>`;
      }
    }
    ctx.app().innerHTML = ctx.shell(`<main class="mafia ${night ? 'mnight' : 'mday'} ph-${mm.phase}">
      <section class="mstage">${main}</section>
      <section class="mring">${ring}</section>
      <footer class="qfoot"><div class="row gap"><button class="btn ghost" id="mrepeat">Repeat narrator</button><button class="btn ghost" id="mroles">Roles in play</button></div><div class="ctrls">${ctrls}</div></footer></main>`, 'tint-mafia');
    const next = { deal: startNight, night: resolveNight, morning: startTalk, day: startVote, vote: resolveVote, verdict: startNight, end: start }[mm.phase];
    $('#mnext') && ($('#mnext').onclick = () => next());
    $('#mpause') && ($('#mpause').onclick = () => { if (mm.paused) { mm.deadline += Date.now() - mm.paused; mm.paused = 0; } else mm.paused = Date.now(); ctx.changed(); render(); });
    $('#mplus') && ($('#mplus').onclick = () => { mm.deadline += 60000; ctx.changed(); });
    $('#mlobby') && ($('#mlobby').onclick = () => { S.phase = 'lobby'; mm.phase = 'setup'; ctx.changed(); ctx.render(); });
    $('#mrepeat').onclick = repeat;
    $('#mroles').onclick = () => { const c = counts(); ctx.openDialog('Roles in play', `<div class="rolelist">${Object.entries(ROLES).filter(([k]) => c[k]).map(([k, r]) => `<p><b style="color:${r.color}">${r.icon} ${r.name} × ${c[k]}</b><br><span class="muted">${r.blurb}</span></p>`).join('')}</div>`); };
    loop();
  }
  function renderStatusOnly() {
    const mm = M(), el = $('#mstat');
    if (mm.phase === 'night' && el) el.textContent = `${Object.keys(mm.acts).length} of ${alive().length} have made their choice`;
    else if (mm.phase === 'vote' && el) { el.textContent = `${Object.keys(mm.votes).length} of ${alive().length} have voted`; }
    if (mm.phase === 'deal' || mm.phase === 'vote') ctx.render();
  }
  return { setupHTML, wireSetup, start, onMsg, pub: () => ({ ...pub(), leftMs: leftMs() }), pushPrivate, render, speak };
}
