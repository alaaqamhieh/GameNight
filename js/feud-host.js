// Khalto Says, TV side: guess the most popular answers, in the spirit of TV survey games.
// Runs inside the party games (js/party-host.js). Two ways to host it:
//   Abu Shanab: reads the questions, players type on their phones, the game judges.
//   A person: gets the answers on their own phone, players say it out loud, the person taps what they hear.
import { $, $$, esc, shuffle } from './shared.js';
import { fx } from './fx.js';
import { sound as show } from './show.js';
import { ic } from './icons.js';
import { buddy } from './juice.js';
import { speak, hush, hasRecording, talkingNow } from './narrator.js';
import { abuOn } from './abu.js';
import { FEUD, FEUD_FAST, FEUD_SAY, feudMatch, dupText } from './content-feud.js';

// the show's rules: first team to 300. Four questions (the last two worth double and triple), then sudden death.
const GOALS = { 200: 3, 300: 4, 500: 6 }, SUDDEN = 3; // points to win: how many normal questions
const USED = 'mr-used-feud', GOAL = 200, LIVE_MS = 45000;
const clip = (s, n) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
export const feudDefaults = () => ({ host: '', goal: 300, turn: 20, last: true });
// phases where a typed answer may still be on its way from a phone when the clock hits zero
export const FEUD_TYPING = ['face', 'play', 'steal', 'fplay'];

// unseen questions first, remembered on this device like the other games
function draw(pool, n) {
  let used = []; try { used = JSON.parse(localStorage.getItem(USED) || '[]'); } catch {}
  let left = pool.filter(q => !used.includes(q[0]));
  if (left.length < n) { used = used.filter(u => !pool.some(q => q[0] === u)); left = pool; try { localStorage.setItem(USED, JSON.stringify(used)); } catch {} }
  return shuffle(left).slice(0, n);
}
// a question counts as used once it has been on the TV
function spent(...qs) { try { const u = JSON.parse(localStorage.getItem(USED) || '[]'); localStorage.setItem(USED, JSON.stringify([...new Set([...u, ...qs.map(q => q[0])])])); } catch {} }

export function createFeud({ S, R, P, setT, left, finish, toLobby, ctx }) {
  const ps = () => S().players, cfg = () => P().feud;
  const nm = id => ps()[id]?.name || 'Someone';
  const team = id => S().teams.find(t => t.id === id);
  const teamOf = pid => ps()[pid]?.team;
  const hostIn = id => id && ps()[id] ? id : '';
  const members = (tid, host = R()?.host) => Object.values(ps()).filter(p => p.team === tid && p.id !== host).map(p => p.id);
  const playing = host => S().teams.filter(t => members(t.id, host).length);
  const awake = id => Date.now() - (ps()[id]?.seen || 0) < LIVE_MS;
  const ansOf = () => R().q[1];
  // Abu Shanab always finishes his sentence: a new line waits for the one being said (only the newest waits), and the game waits with him.
  let busy = 0, queued = null, talkT = 0;
  const talking = () => Date.now() < busy || talkingNow();
  function talk(parts, onend) {
    if (talking()) { queued = { parts, onend, r: R() }; clearTimeout(talkT); talkT = setTimeout(nextLine, 250); return; }
    const mine = busy = Date.now() + 14000; // only a safety net, in case a clip never reports its end
    speak(parts, { onend: () => { if (busy === mine) busy = 0; onend?.(); nextLine(); } });
  }
  function nextLine() {
    clearTimeout(talkT); if (!queued) return;
    if (talking()) { talkT = setTimeout(nextLine, 250); return; }
    const q = queued; queued = null; if (q.r === R() && S().phase === 'party') talk(q.parts, q.onend);
  }
  const quiet = () => { busy = 0; queued = null; clearTimeout(talkT); hush(); };
  const say = k => { if (R().host || !abuOn()) return; const l = FEUD_SAY[k] || []; talk([l[Math.floor(Math.random() * l.length)] || '']); };

  // ---------- lobby ----------
  function setupHTML(sel, tick) {
    const c = cfg(), list = Object.values(ps()), host = hostIn(c.host);
    return `<div class="pgsetup">${problem() && list.length ? `<p class="pgwarn">${ic('users')} ${esc(problem())}</p>` : ''}
      <h3>Who hosts?</h3><div class="fdhosts" role="radiogroup" aria-label="Who hosts?">
        <button data-fdhost="" class="${host || c.human ? '' : 'on'}">${ic('bot')}<span><b>Abu Shanab</b><small>He reads the questions. Players type their answers and the game judges.</small></span></button>
        <button data-fdhost="human" class="${host || c.human ? 'on' : ''}">${ic('user-round')}<span><b>One of you</b><small>The host sees the answers on their phone. Players say theirs out loud.</small></span></button></div>
      ${host || c.human ? `<div class="pgopts">${sel('fdwho', host, [['', list.length ? 'Pick the host' : 'Waiting for players'], ...list.map(p => [esc(p.id), esc(p.name)])], `${ic('megaphone')} Tonight's host`)}</div><p class="muted small">The host joins on a phone like everyone else, and does not play on a team.</p>` : ''}
      <div class="pgopts">${sel('fdgoal', c.goal || 300, [[200, '200, quick'], [300, '300, like the show'], [500, '500, long']], `${ic('trophy')} Points to win`)}${host || c.human ? '' : sel('fdturn', c.turn, [[15, '15 s'], [20, '20 s'], [30, '30 s']], `${ic('timer')} Time to answer`)}</div>
      <h3>Extras</h3><div class="pgopts">${tick('fdlast', c.last, 'Finish with the Last Five')}</div>
      <p class="muted small">Guess the most popular answers. The team that wins a question takes all of its points. After three strikes, another team can steal them. The first team to reach the goal wins, and only that team plays the Last Five.</p></div>`;
  }
  function wireSetup(ch, rerender) {
    const c = cfg();
    $$('[data-fdhost]').forEach(b => b.onclick = () => { c.human = b.dataset.fdhost === 'human'; if (!c.human) c.host = ''; ch(); rerender(); });
    const set = (id, f) => { const e = $('#' + id); if (e) e.onchange = () => { f(e); ch(); rerender(); }; };
    set('fdwho', e => c.host = e.value); set('fdgoal', e => c.goal = +e.value); set('fdturn', e => c.turn = +e.value); set('fdlast', e => c.last = e.checked);
  }
  function problem() {
    const c = cfg(), host = hostIn(c.host);
    if (S().mode !== 'teams') return 'Khalto Says is played in teams.';
    if (c.human && !host) return 'Pick who is hosting first.';
    if (playing(host).length < 2) return 'Khalto Says needs at least two teams with a player in each.';
    return '';
  }

  // ---------- flow ----------
  function start() {
    const r = R(), c = cfg();
    Object.assign(r, { cfg: { ...c }, host: hostIn(c.host), goal: GOALS[c.goal] ? +c.goal : 300, champ: null, deck: [], fast: c.last ? draw(FEUD_FAST, 5) : null, qn: 0, turns: {}, found: {}, phase: 'intro' });
    const all = draw(FEUD, GOALS[r.goal] + SUDDEN); r.normal = GOALS[r.goal];
    r.deck = [...all.slice(0, r.normal).sort((a, b) => b[1].length - a[1].length), ...all.slice(r.normal)]; // the big boards first, the short expensive ones last
    setT(0);
  }
  // whoever on the team has had the fewest turns; people whose phone went quiet are skipped
  function nextOf(tid) {
    const r = R(), all = members(tid), on = all.filter(awake), list = on.length ? on : all;
    if (!list.length) return null;
    const low = Math.min(...all.map(id => r.turns[id] ?? Infinity)), base = isFinite(low) ? low : 0;
    all.forEach(id => r.turns[id] ??= base);
    const min = Math.min(...list.map(id => r.turns[id])), id = list.find(x => r.turns[x] === min);
    r.turns[id]++; return id;
  }
  const multOf = (n, of) => n >= of ? 3 : n === of - 1 ? 2 : 1;
  function question() {
    const r = R(); r.qn++;
    Object.assign(r, { q: r.deck[r.qn - 1], sd: r.qn > r.normal, why: '', mult: multOf(r.qn, r.normal), open: [], who: {}, wrong: [], strikes: 0, bank: 0, tries: 0, side: null, ans: null, beat: null, snap: null, win: null, sq: null, st: {} });
    spent(r.q); if (r.sd) r.q = [r.q[0], r.q[1].slice(0, 1), r.q[2]]; // sudden death: only the number one answer is on the board
    r.facers = playing().map(t => nextOf(t.id)).filter(Boolean); r.bz = []; r.faced = [];
    r.phase = 'read'; setT(0); fx.whoosh?.(true);
    if (r.host) return;
    const q = r.q[0], n = r.qn, extra = r.sd ? FEUD_SAY.sudden[0] : r.mult === 2 ? FEUD_SAY.double[0] : r.mult === 3 ? FEUD_SAY.triple[0] : '';
    const est = 1.5 + q.split(' ').length * .32;
    if (abuOn() && hasRecording(q)) {
      setT(est + 9 + (talking() ? 6 : 0)); // the buzzers open when he has finished reading; the clock is only a safety net
      talk([extra, q], () => { if (S().phase === 'party' && R() === r && r.qn === n && r.phase === 'read') { openBuzz(); ctx.changed(); ctx.render(); } });
    } else setT(est + 1);
  }
  function openBuzz() { const r = R(); r.phase = 'buzz'; r.bz = []; r.faced = []; setT(r.host ? 0 : 15); fx.sound('start'); }
  function buzz(pid) {
    const r = R(); if (!r.facers.includes(pid) || r.bz.includes(pid)) return false;
    if (r.phase === 'buzz') { r.bz.push(pid); r.ans = pid; r.phase = 'face'; clock(15); show.horn?.(0); return true; }
    if (r.phase === 'face' && r.bz.length < 2 && !r.faced.length) { r.bz.push(pid); return true; }
    return false;
  }
  const clock = s => setT(R().host ? 0 : s);
  const snap = () => { const r = R(); r.snap = structuredClone(Object.fromEntries(['phase', 'ans', 'strikes', 'wrong', 'open', 'bank', 'who', 'faced', 'bz', 'facers', 'side', 'sq', 'turns', 'tries'].map(k => [k, r[k]]))); };
  function beat(b, then, s = 2.6) { const r = R(); r.beat = b; r.then = then; r.phase = 'beat'; setT(s); }
  const flip = (i, pid) => { const r = R(); r.open.push(i); r.who[i] = pid; r.bank += ansOf()[i][1]; };

  // one answer from whoever is up. i: the board line it matched, -1 for none
  function answer(pid, i, text) {
    const r = R(); if (pid !== r.ans) return;
    text = clip(text, 40);
    if (['play', 'face'].includes(r.phase) && i >= 0 && r.open.includes(i)) { r.dup = { pid, text, as: ansOf()[i][0], n: (r.dup?.n || 0) + 1 }; say('dup'); setT(Math.max(left() / 1000, 12)); return; } // already up there: no strike, try again
    snap(); r.dup = null;
    const good = i >= 0 && !r.open.includes(i), p = good ? ansOf()[i][1] : 0;
    if (good) flip(i, pid); else r.wrong.push({ pid, text: text || (r.host ? '' : '(no answer)') });
    const b = { kind: good ? 'hit' : 'miss', pid, text, i: good ? i : -1, pts: p };
    if (good) { fx.sound('right'); if (i === 0) fx.burst(); } else show.horn?.(0, 110, .5);
    if (r.phase === 'face') {
      r.faced.push({ pid, i: b.i, p });
      say(good ? i === 0 ? 'top' : 'hit' : 'miss');
      return beat(b, 'faced');
    }
    if (good) {
      const sweep = r.open.length === ansOf().length;
      say(sweep ? 'sweep' : i === 0 ? 'top' : 'hit');
      return beat(b, sweep ? 'sweep' : 'next');
    }
    b.n = ++r.strikes; say(r.strikes === 3 ? 'steal' : r.strikes === 2 ? 'two' : text || r.host ? 'miss' : 'slow');
    beat(b, r.strikes >= 3 ? 'steal' : 'next', r.strikes >= 3 ? 3.4 : 2.6);
  }
  function faced() {
    const r = R(), f = r.faced, done = f.length > 1 || f[0].i === 0;
    if (!done) {
      const other = r.bz[1] || shuffle(r.facers.filter(x => x !== f[0].pid))[0];
      if (other) { r.ans = other; if (!r.bz.includes(other)) r.bz.push(other); r.phase = 'face'; r.dup = null; clock(15); return; }
    }
    const best = [...f].sort((a, b) => b.p - a.p)[0];
    if (!best.p && ++r.tries < (r.sd ? 3 : 4)) { // neither is on the board: the next two come up
      r.facers = playing().map(t => nextOf(t.id)).filter(Boolean); say('again'); openBuzz(); return;
    }
    if (r.sd) return sudden(best.p ? teamOf(best.pid) : null);
    const w = best.p ? best.pid : f[0].pid;
    r.ans = w; r.side = teamOf(w); r.rival = teamOf(r.bz.find(x => teamOf(x) !== r.side)) || playing().find(t => t.id !== r.side)?.id;
    r.phase = 'choose'; clock(12); say('choose');
  }
  // sudden death: the first team with the number one answer wins the game, whatever the score was. Nobody has it: another question.
  function sudden(t) {
    const r = R(), out = r.qn >= r.deck.length;
    if (!t && out) { r.champ = leader().id; r.why = 'points'; } else if (t) { r.champ = t; r.why = 'sudden'; }
    r.side = t; over(t);
    if (t) S().teamPts[t] = Math.max(S().teamPts[t], r.goal);
  }
  const leader = () => playing().sort((a, b) => (S().teamPts[b.id] || 0) - (S().teamPts[a.id] || 0))[0];
  function choose(pass) { const r = R(); if (r.phase !== 'choose') return; if (pass && r.rival) r.side = r.rival; r.passed = !!pass; r.strikes = 0; r.snap = null; turn(); }
  function turn() { const r = R(); r.ans = nextOf(r.side); r.phase = 'play'; r.dup = null; if (!r.ans) return over(null); clock(r.cfg.turn); }

  // the steal. Abu Shanab: every other team types one answer in secret and the best one takes the bank.
  // A person hosting: the teams say theirs one after the other, lowest score first, and the first right one takes it.
  function steal() {
    const r = R(), others = playing().filter(t => t.id !== r.side);
    r.st = {}; r.snap = null;
    r.sq = others.sort((a, b) => (S().teamPts[a.id] || 0) - (S().teamPts[b.id] || 0)).map(t => ({ t: t.id, pid: r.facers.find(x => teamOf(x) === t.id && awake(x)) || nextOf(t.id) })).filter(x => x.pid);
    if (!r.sq.length) return over(r.side);
    r.phase = 'steal'; r.ans = r.host ? r.sq[0].pid : null; clock(30);
  }
  function stealSend(pid, text) {
    const r = R(), x = r.sq.find(s => s.pid === pid); if (r.phase !== 'steal' || !x || r.st[x.t]) return false;
    r.st[x.t] = { pid, text: clip(text, 40), at: Date.now() };
    if (r.sq.every(s => r.st[s.t])) stealEnd();
    return true;
  }
  function stealEnd() {
    const r = R(), rows = r.sq.map(s => { const a = r.st[s.t], i = a ? feudMatch(a.text, ansOf()) : -1, ok = i >= 0 && !r.open.includes(i); return { t: s.t, pid: s.pid, text: a?.text || '(no answer)', at: a?.at || 9e15, i: ok ? i : -1, p: ok ? ansOf()[i][1] : 0 }; });
    const w = [...rows].sort((a, b) => b.p - a.p || a.at - b.at)[0];
    stole(w.p ? w : null, rows);
  }
  function stealJudge(i) {
    const r = R(), s = r.sq.find(x => x.pid === r.ans), rows = [...(r.beat?.rows || []), { t: s.t, pid: s.pid, text: '', i, p: i >= 0 ? ansOf()[i][1] : 0 }];
    if (i >= 0) return stole(rows.at(-1), rows);
    r.wrong.push({ pid: s.pid, text: '' }); show.horn?.(0, 110, .5);
    const nx = r.sq[r.sq.indexOf(s) + 1];
    if (!nx) return stole(null, rows);
    r.beat = { rows }; r.ans = nx.pid;
  }
  function stole(w, rows) {
    const r = R();
    rows.forEach(x => { if (x.i >= 0 && !r.open.includes(x.i)) { if (x === w) { r.open.push(x.i); r.who[x.i] = x.pid; } } }); // as on the show, the stolen answer itself adds nothing
    r.snap = null; r.win = w ? w.t : r.side; r.why = w ? 'steal' : 'hold';
    if (w) { fx.sound('right'); fx.burst(); } else show.horn?.(0, 110, .5);
    say(w ? 'stole' : 'safe');
    beat({ kind: 'steal', rows, t: w?.t || null, i: w ? w.i : -1 }, 'over', r.host ? 3 : 5);
  }
  function over(win) {
    const r = R(); r.win = r.sd ? win : win ?? r.win ?? r.side; r.why ||= r.sd ? 'none' : 'sweep'; r.snap = null; r.ans = null;
    r.won = r.bank * r.mult;
    if (r.win) S().teamPts[r.win] = (S().teamPts[r.win] || 0) + r.won;
    for (const [i, pid] of Object.entries(r.who)) { const n = ansOf()[i][1]; r.found[pid] = (r.found[pid] || 0) + n; if (ps()[pid]) ps()[pid].score = (ps()[pid].score || 0) + n; }
    if (!r.champ && !r.sd) { const top = leader(); if ((S().teamPts[top.id] || 0) >= r.goal) r.champ = top.id; }
    r.beat = null; r.phase = 'round'; setT(0); fx.sound('win');
  }

  // ---------- the Last Five, only for the team that won: one player answers and the answers are shown, then the other one, who was out of the room ----------
  function lastIntro() {
    const r = R(), t = team(r.champ) || leader(); spent(...r.fast);
    const two = members(t.id).sort((a, b) => awake(b) - awake(a) || (r.found[b] || 0) - (r.found[a] || 0)).slice(0, 2);
    Object.assign(r, { ft: t.id, fp: two, fa: two.map(() => Array(5).fill(null)), fdup: {}, fr: 0, fk: 0, ans: null, phase: 'fintro' }); setT(0); say('last5');
  }
  function lastGo() { const r = R(); r.phase = 'fplay'; setT(r.fk ? 50 : 45); // as on the show, the second player gets five seconds more
    fx.sound('start'); }
  function lastSend(pid, n, text) {
    const r = R(), k = r.fp.indexOf(pid); text = clip(text, 40);
    if (r.phase !== 'fplay' || k !== r.fk || !(n >= 0 && n < 5) || r.fa[k][n] || !text) return false;
    const i = feudMatch(text, r.fast[n][1]), o = k ? r.fa[0][n] : null;
    // the partner already gave this one: try something else
    if (o && (i >= 0 ? o.i === i : o.text.toLowerCase() === text.toLowerCase())) { r.fdup[pid] = { n, c: (r.fdup[pid]?.c || 0) + 1 }; return true; }
    r.fa[k][n] = { text, i, p: i >= 0 ? r.fast[n][1][i][1] : 0 };
    if (r.fa[k].every(Boolean)) lastShow();
    return true;
  }
  const steps = () => (R().fk + 1) * 5; // how many answers are on the TV once this player's are all shown
  const cell = s => [Math.floor(s / 5), s % 5], more2 = () => R().fk + 1 < R().fp.length;
  const total = () => { const r = R(); let t = 0; for (let s = 0; s < r.fr; s++) { const [k, n] = cell(s); t += r.fa[k][n]?.p || 0; } return t; };
  function lastShow() { const r = R(); r.phase = 'frev'; r.fr = r.fk * 5; clock(1.6); }
  function lastStep() {
    const r = R();
    if (r.fr >= steps()) return;
    const was = total(); r.fr++; const now = total();
    fx.sound(now > was ? 'right' : 'wrong');
    if (r.fr >= steps()) { setT(0); if (more2()) return; if (now >= GOAL) { fx.confetti(6000); fx.sound('win'); say('legend'); } else say(now >= 130 ? 'nolegend' : 'flop'); } else clock(r.fr >= steps() - 2 ? 2.8 : 1.9);
  }
  function secondUp() { const r = R(); r.fk = 1; r.phase = 'fintro'; setT(0); say('second'); }
  function wrapUp() { say('win'); finish(); fx.confetti(5000); }

  // what comes after a shown answer
  function after() {
    const r = R(), k = r.then; r.then = null;
    if (k === 'faced') { r.beat = null; faced(); if (r.phase === 'choose' && r.open.length === ansOf().length) over(r.side); }
    else if (k === 'next') { r.beat = null; turn(); }
    else if (k === 'steal') { r.beat = null; steal(); }
    else if (k === 'sweep') over(r.side);
    else if (k === 'over') over();
  }
  function timeUp() {
    const r = R(), p = r.phase;
    if (p === 'read') openBuzz();
    else if (p === 'buzz') { r.bz = shuffle(r.facers).slice(0, 1); r.ans = r.bz[0]; r.phase = 'face'; clock(15); }
    else if (p === 'face' || p === 'play') answer(r.ans, -1, '');
    else if (p === 'choose') choose(false);
    else if (p === 'steal') stealEnd();
    else if (p === 'beat') { if (!r.host && abuOn() && (talking() || queued)) setT(.3); else after(); } // let him finish first
    else if (p === 'fplay') lastShow();
    else if (p === 'frev') lastStep();
  }
  // the big button on the TV, and the host's Next
  function next() {
    const r = R(), p = r.phase;
    if (p === 'intro') question();
    else if (p === 'read') openBuzz();
    else if (p === 'round') !r.champ ? question() : r.fast ? lastIntro() : wrapUp();
    else if (p === 'fintro') lastGo();
    else if (p === 'frev') r.fr < steps() ? lastStep() : more2() ? secondUp() : wrapUp();
    else if (p === 'end') toLobby();
    else if (p === 'beat') after();
    else if (p === 'fplay') lastShow();
    else if (!r.host) timeUp();
  }
  // takes back the last call (a strike that should have counted, a wrong tap) and gives the same player the turn again
  const canUndo = () => { const r = R(); return !!r.snap && ['beat', 'play', 'face', 'choose'].includes(r.phase); };
  function undo() { const r = R(); if (!canUndo()) return; quiet(); Object.assign(r, r.snap, { snap: null, beat: null, then: null, dup: null }); clock(r.cfg.turn); }
  // the person hosting had to leave: Abu Shanab carries on from here
  function takeOver() {
    const r = R(); if (!r.host) return;
    r.host = ''; if (r.phase === 'steal') { const left = r.sq.slice(r.sq.findIndex(x => x.pid === r.ans)); r.sq = left; r.ans = null; r.st = {}; r.beat = null; }
    const s = { read: 4, buzz: 15, face: 20, choose: 12, play: r.cfg.turn, steal: 30, frev: r.fr < ((r.fk || 0) + 1) * 5 ? 2 : 0 }[r.phase];
    if (s) setT(s);
  }

  function onMsg(pid, m) {
    const r = R();
    if (m.k === 'buzz') return buzz(pid);
    if (m.k === 'play') { if (r.phase !== 'choose' || (pid !== r.ans && pid !== r.host)) return false; choose(!!m.pass); return true; }
    if (m.k === 'fa') return lastSend(pid, m.n | 0, m.v);
    if (m.k === 'a') {
      if (r.host || !clip(m.v, 40)) return false;
      if (r.phase === 'steal') return stealSend(pid, m.v);
      if (pid !== r.ans || !['face', 'play'].includes(r.phase)) return false;
      answer(pid, feudMatch(m.v, ansOf()), m.v); return true;
    }
    if (pid !== r.host || !r.host) return false;
    // the host's phone names the moment it was looking at, so a late double tap never lands on the next player
    if (m.at !== moment()) return false;
    if (m.k === 'next') next();
    else if (m.k === 'undo') undo();
    else if (m.k === 'hit' || m.k === 'miss') {
      const i = m.k === 'hit' ? m.i | 0 : -1; if (i >= ansOf().length || (i >= 0 && r.open.includes(i))) return false;
      if (r.phase === 'steal') stealJudge(i); else if (['face', 'play'].includes(r.phase)) answer(r.ans, i, ''); else return false;
    } else return false;
    return true;
  }
  const moment = () => { const r = R(); return [r.phase, r.qn, r.ans, r.open?.length, r.wrong?.length, r.strikes, r.fr].join(':'); };

  // ---------- what phones may see: never an answer that is not on the TV ----------
  function pub() {
    const r = R(), b = r.beat;
    const base = { host: r.host || null, qn: r.qn, goal: r.goal, champ: r.champ || null, sd: r.sd ? 1 : 0, mult: r.mult, text: r.q?.[0], ans: r.ans, side: r.side, strikes: r.strikes, facers: r.facers, bz: r.bz, n: r.open?.length, size: r.q?.[1].length, dup: r.dup, sq: r.phase === 'steal' ? r.sq : null, sent: r.phase === 'steal' ? Object.keys(r.st) : null, at: r.host ? moment() : undefined,
      beat: r.phase === 'beat' && b ? { kind: b.kind, pid: b.pid, text: b.text, pts: b.pts, n: b.n, t: b.t } : null, win: r.phase === 'round' ? r.win : null, won: r.won, why: r.phase === 'round' ? r.why : '', fast: !!r.fast };
    if (/^f(intro|play|rev)$/.test(r.phase)) Object.assign(base, { fp: r.fp, fk: r.fk, more: more2() ? 1 : 0, ft: r.ft, fr: r.fr, steps: steps(), total: r.phase === 'frev' ? total() : 0 });
    return base;
  }
  function priv() {
    const r = R(), out = {};
    Object.keys(ps()).forEach(id => out[id] = { k: 0 });
    if (r.host) out[r.host] = { host: 1, qn: r.qn, a: r.q && !/^(intro|end|fintro|fplay|frev)$/.test(r.phase) ? r.q[1].map((x, i) => [x[0], x[1], r.open.includes(i) ? 1 : 0]) : null, undo: canUndo() ? 1 : 0 };
    if (r.phase === 'fplay') r.fp.forEach((id, k) => { if (k === r.fk) out[id] = { fq: r.fast.map(q => q[0]), done: r.fa[k].map(a => a ? 1 : 0), dup: r.fdup[id] || null }; });
    return out;
  }

  // ---------- TV ----------
  const P1 = (id, mood = '') => `<span class="fdp"><span class="bdy">${buddy(ps()[id] || { id }, mood)}</span><b>${esc(nm(id))}</b></span>`;
  const tname = t => `<span class="pgteam" style="--tc:${t?.color || '#d9b25f'}">${esc(t?.name || '')}</span>`;
  function boardHTML() {
    const r = R(), all = r.phase === 'round', A = ansOf(), rows = Math.ceil(A.length / 2);
    return `<ol class="fdboard" style="--rows:${rows}">${A.map(([t, p], i) => {
      const on = r.open.includes(i), fresh = r.beat?.i === i && r.phase === 'beat', by = r.who[i];
      if (!on && !all) return `<li class="shut"><i>${i + 1}</i></li>`;
      return `<li class="${on ? 'on' : 'missed'} ${fresh ? 'fresh' : ''}" style="--d:${on ? 0 : i * 120}ms"><div><b>${esc(t)}</b>${by ? `<small>${esc(nm(by))}</small>` : on ? '' : '<small>nobody got it</small>'}</div><em>${p}</em></li>`; }).join('')}</ol>`;
  }
  function podiums() {
    const r = R(), ts = playing();
    return `<div class="fdteams" style="--n:${ts.length}">${ts.map(t => `<section class="${r.side === t.id ? 'up' : ''} ${r.win === t.id && r.phase === 'round' ? 'won' : ''}" style="--tc:${t.color}"><header><b>${esc(t.name)}</b><span>${S().teamPts[t.id] || 0}</span></header><p>${members(t.id).map(id => `<span class="${id === r.ans || (['read', 'buzz'].includes(r.phase) && r.facers.includes(id)) ? 'now' : ''} ${awake(id) ? '' : 'away'}">${esc(nm(id))}</span>`).join('')}</p></section>`).join('')}</div>`;
  }
  const wrongs = () => { const w = R().wrong.filter(x => x.text && x.text !== '(no answer)'); return w.length ? `<div class="fdwrong"><small>Not on the board</small>${w.map(x => `<span><s>${esc(x.text)}</s> ${esc(nm(x.pid))}</span>`).join('')}</div>` : ''; };
  function callHTML() {
    const r = R(), b = r.beat, h = r.host, vs = ids => ids.map(x => P1(x)).join('<i class="fdvs">vs</i>');
    if (r.phase === 'read') return `${vs(r.facers)}<p>${h ? `${esc(nm(h))} is reading. Get ready to buzz!` : 'Get ready to buzz!'}</p>`;
    if (r.phase === 'buzz') return `${vs(r.facers)}<p class="go">${ic('bell')} Buzz now!</p>`;
    if (r.phase === 'face') return `${P1(r.ans)}<p>${r.dup ? dupText(r.dup, 'is already up there.') : `${r.faced.length ? 'Can you beat that?' : 'buzzed first!'} ${h ? 'Say your answer.' : 'Type your answer.'}`}</p>`;
    if (r.phase === 'choose') return `${P1(r.ans, 'happy')}<p>Play it, or pass it to ${esc(team(r.rival)?.name || 'the others')}?</p>`;
    if (r.phase === 'play') return `${P1(r.ans)}<p>${r.dup ? dupText(r.dup, 'is already up there.') : h ? 'Say one answer. No helping!' : 'Type one answer. No helping!'}</p>`;
    if (r.phase === 'steal') return h ? `${P1(r.ans)}<p>${tname(team(teamOf(r.ans)))} Say one answer to steal ${r.bank * r.mult} points.</p>` : `<p class="go">${ic('zap')} Steal it! One secret answer per team.</p><div class="fdsteals">${r.sq.map(s => `<span class="${r.st[s.t] ? 'ok' : ''}" style="--tc:${team(s.t)?.color}">${esc(nm(s.pid))} ${ic(r.st[s.t] ? 'check' : 'pencil')}</span>`).join('')}</div>`;
    if (r.phase === 'beat' && b?.kind === 'steal') return `<div class="fdsteals big">${b.rows.map(x => `<span class="${x.i >= 0 ? 'ok' : 'no'} ${x.t === b.t ? 'best' : ''}" style="--tc:${team(x.t)?.color}"><small>${esc(nm(x.pid))}</small><b>${esc(x.text || (x.i >= 0 ? ansOf()[x.i][0] : 'Wrong'))}</b>${ic(x.i >= 0 ? 'check' : 'x')}</span>`).join('')}</div><p class="go">${b.t ? `${esc(team(b.t)?.name)} ${b.t ? 'steals it!' : ''}` : `No steal! ${esc(team(r.side)?.name)} keeps the points.`}</p>`;
    if (r.phase === 'beat' && b) return `${P1(b.pid, b.kind === 'hit' ? 'happy' : 'sad')}<p class="said ${b.kind}">${b.text ? `<b>${esc(b.text)}</b>` : b.kind === 'hit' ? `<b>${esc(ansOf()[b.i][0])}</b>` : h ? '<b>Not on the board</b>' : '<b>Too slow!</b>'}<em>${b.kind === 'hit' ? `+${b.pts}` : ic('x')}</em></p>`;
    if (r.phase === 'round') return `<div class="fdwhy"><p class="go">${ic('trophy')} ${r.win ? `${esc(team(r.win)?.name)} ${r.why === 'sudden' ? 'wins the game!' : `wins ${r.won} points${r.mult > 1 ? ` <small>(${r.bank} × ${r.mult})</small>` : ''}`}` : 'Nobody had the number one answer'}</p><p>${whyText()}</p></div>`;
    return '';
  }
  // who got the points, and why: the question people ask most
  function whyText() {
    const r = R(), w = esc(team(r.win)?.name || ''), s = esc(team(r.side)?.name || ''), c = esc(team(r.champ)?.name || '');
    const a = { sweep: `${w} found every answer, so all the points are theirs.`, steal: `${w} stole it: one right answer takes every point ${s} collected.`, hold: `Nobody could steal it, so ${w} keeps all the points.`, sudden: 'They gave the number one answer in sudden death.', none: r.champ ? '' : 'One more sudden death question.' }[r.why] || '';
    return `${a}${r.champ && r.why !== 'sudden' ? ` <b>${c} ${r.why === 'points' ? 'has the most points' : `reached ${r.goal}`} and wins the game!</b>` : ''}`;
  }
  function tv(head, ctrls, endScreen) {
    const r = R(), more = r.host ? `<button class="btn ghost" id="fdtake">${ic('bot')}Let Abu Shanab host</button>` : '';
    if (r.phase === 'end') return head('Game over') + endScreen();
    if (r.phase === 'intro') return head('Guess the popular answers', r.host ? `Hosted by ${esc(nm(r.host))}` : 'Hosted by Abu Shanab') + `<section class="pgstage fdintro"><ol><li>${ic('bell')}<b>Buzz first</b><span>One player from each team. The better answer wins the board.</span></li><li>${ic('list-ordered')}<b>Find the answers</b><span>Take turns, no helping. Popular answers are worth more.</span></li><li>${ic('circle-x')}<b>Three strikes</b><span>Then another team can steal all the points with one right answer.</span></li><li>${ic('trophy')}<b>First to ${r.goal} wins</b><span>The winner of a question takes all of its points. The winning team plays the final round.</span></li></ol>${podiums()}</section>` + ctrls('First question', more);
    if (/^f(intro|play|rev)$/.test(r.phase)) return last(head, ctrls, more);
    const label = { read: 'Open the buzzers', beat: '', round: !r.champ ? r.qn >= r.normal ? 'Sudden death' : 'Next question' : r.fast ? 'The Last Five' : 'Final scores' }[r.phase] ?? (r.host ? '' : 'Skip');
    const big = r.phase === 'beat' && r.beat?.kind === 'miss' ? `<div class="fdx" aria-hidden="true">${Array.from({ length: r.beat.n || 1 }, () => ic('x')).join('')}</div>` : '';
    return head(esc(r.q[0]), `${r.sd ? 'Sudden death · only the number one answer wins' : `Question ${r.qn} · First to ${r.goal}`}${r.q[2] ? ' · 100 real people answered this' : ''}${r.mult > 1 && !r.sd ? ` · ${r.mult === 2 ? 'Double' : 'Triple'} points` : ''}`) + `<section class="pgstage fdstage ${r.phase}"><div class="fdcall">${callHTML()}</div>
      <div class="fdmid">${boardHTML()}<aside><div class="fdbank"><small>In the bank</small><b>${r.bank}</b>${r.mult > 1 ? `<small>× ${r.mult}</small>` : ''}</div><div class="fdstr" aria-label="${r.strikes} strikes">${[0, 1, 2].map(i => `<i class="${i < r.strikes ? 'on' : ''}">${ic('x')}</i>`).join('')}</div></aside></div>${wrongs()}${podiums()}</section>${big}` + ctrls(label, more + (canUndo() ? `<button class="btn ghost" id="fdundo">${ic('undo-2')}Undo last call</button>` : ''));
  }
  function last(head, ctrls, more) {
    const r = R(), t = team(r.ft), sub = `The Last Five · ${esc(t?.name || '')}`;
    if (r.phase === 'fintro') {
      const one = P1(r.fp[r.fk]), two = r.fp[1] ? esc(nm(r.fp[1])) : '';
      return r.fk ? head(`${esc(nm(r.fp[1]))}, come back!`, sub) + `<section class="pgstage pgcenter fdlast"><div class="fdcall">${one}</div><p class="pgsub">Same five questions, 50 seconds. If ${esc(nm(r.fp[0]))} already said it, you have to try another answer. The team has <b>${total()} points</b> and needs <b>${GOAL}</b>.</p></section>` + ctrls('Start the clock', more)
        : head(`${esc(t?.name || '')} won, so they play the final!`, 'The Last Five') + `<section class="pgstage pgcenter fdlast"><div class="fdcall">${r.fp.map(x => P1(x)).join('<i class="fdvs">and</i>')}</div><p class="pgsub">Only the winning team plays this round. ${esc(nm(r.fp[0]))} goes first: five questions, 45 seconds, typed on the phone. ${two ? `<b>${two}, leave the room, no listening!</b> You get the same questions after.` : ''} Reach <b>${GOAL} points</b> and you are legends.</p></section>` + ctrls('Start the clock', more);
    }
    const open = (k, n) => r.phase === 'frev' && k * 5 + n < r.fr, tot = total(), over = r.phase === 'frev' && r.fr >= steps() && !more2(), half = r.phase === 'frev' && r.fr >= steps() && more2();
    return head(r.phase === 'fplay' ? `Type fast, ${esc(nm(r.fp[r.fk]))}!` : half ? `${tot} points so far` : over ? tot >= GOAL ? 'Legends!' : tot >= 130 ? 'So close!' : 'The khaltos are disappointed' : 'How popular were your answers?', sub) + `<section class="pgstage fdlast"><table class="fdfive"><thead><tr><th></th>${r.fp.map(x => `<th>${P1(x)}</th>`).join('')}</tr></thead><tbody>${r.fast.map((q, n) => `<tr><th>${r.phase === 'frev' && (r.fk || n <= r.fr) ? esc(q[0]) : `Question ${n + 1}`}</th>${r.fp.map((x, k) => { const a = r.fa[k][n]; return `<td class="${open(k, n) ? 'on' : a ? 'in' : ''} ${open(k, n) && k * 5 + n === r.fr - 1 ? 'fresh' : ''}">${open(k, n) ? `<b>${esc(a?.text || 'no answer')}</b><em class="${a?.p ? '' : 'z'}">${a?.p || 0}</em>` : a ? ic('lock') : r.phase === 'fplay' ? '…' : ''}</td>`; }).join('')}</tr>`).join('')}</tbody></table>
      ${r.phase === 'frev' ? `<div class="fdtotal ${tot >= GOAL ? 'won' : ''}"><b>${tot}</b><i><s style="width:${Math.min(100, tot / GOAL * 100)}%"></s></i><small>${GOAL} to be legends</small></div>` : ''}</section>` + ctrls(r.phase === 'fplay' ? '' : over ? 'Final scores' : half ? `Bring back ${esc(nm(r.fp[1]))}` : 'Show next', more);
  }
  function wire(redo) {
    const u = $('#fdundo'), t = $('#fdtake');
    if (u) u.onclick = () => { undo(); redo(); };
    if (t) t.onclick = () => { takeOver(); redo(); };
  }
  return { setupHTML, wireSetup, problem, start, timeUp, next, onMsg, pub, priv, tv, wire };
}
