// Four quick party games, host (TV) side: Imposter (one player does not know the secret word),
// Sketch Relay (draw, guess, draw... then the TV replays every chain), Charades and Hum It
// (one player acts or hums a card, the room guesses, cards are worth 1 to 3 points).
import { $, $$, esc, shuffle, hide } from './shared.js';
import { fx } from './fx.js';
import { ic, avi } from './icons.js';
import { createFeud, feudDefaults, FEUD_TYPING } from './feud-host.js';
import { IMPOSTER, SKETCH, CHARADES, HUM, LEVEL_PTS } from './party-content.js';

export const PARTY = {
  feud: { name: 'Khalto Says', icon: 'megaphone', blurb: 'Guess the most popular answers', min: 2, teams: true, only: 'teams' },
  imposter: { name: 'Imposter', icon: 'scan-eye', blurb: 'One of you is faking it', min: 3, teams: false },
  sketch: { name: 'Sketch Relay', icon: 'paintbrush', blurb: 'Draw, guess, draw, laugh', min: 3, teams: false },
  charades: { name: 'Charades', icon: 'drama', blurb: 'Act it out, no talking', min: 2, teams: true },
  hum: { name: 'Hum It', icon: 'music', blurb: 'Hum the song, they guess', min: 2, teams: true }
};
export const isParty = g => !!PARTY[g];
export const PALETTE = ['#141210', '#e63946', '#f4a261', '#d9b25f', '#2a9d8f', '#3a86ff', '#8338ec', '#8d5524', '#ffffff'];

export function partyDefaults() {
  return {
    feud: feudDefaults(),
    imposter: { cats: [], rounds: 3, clues: 2, typed: true, hint: false, many: 1, talk: 90 },
    sketch: { draw: 75, guess: 35, choose: true, fav: true, level: 'easy' },
    charades: { cats: [], level: 'choose', turn: 60, turns: 2, skipCost: false, who: 'turns' },
    hum: { cats: [], level: 'choose', turn: 60, turns: 2, skipCost: false, who: 'turns' },
    run: null
  };
}

// the host picks how many imposters; they always stay fewer than everyone else
const impMax = n => Math.max(1, Math.floor((n - 1) / 2));
const norm = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/\b(a|an|the)\b/g, '').replace(/[^a-z0-9]+/g, '');
const clip = (s, n) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);

export function createParty(ctx) {
  const S = () => ctx.S();
  const P = () => S().pg;
  const R = () => P().run;
  const ps = () => S().players;
  const name = id => ps()[id]?.name || 'Someone';
  const ids = () => Object.keys(ps()).filter(id => !ps()[id].left);
  let tickT = 0, lastPriv = {}, anim = '';

  // ---------- lobby setup ----------
  const tick = (id, on, label) => `<label class="tick"><input type="checkbox" id="${id}" ${on ? 'checked' : ''}>${label}</label>`;
  const sel = (id, val, opts, label) => `<label>${label} <select id="${id}">${opts.map(([v, l]) => `<option value="${v}" ${String(v) === String(val) ? 'selected' : ''}>${l}</option>`).join('')}</select></label>`;
  const catChips = (all, on) => `<div class="pgcats">${Object.keys(all).map(c => `<button class="pgcat ${on.includes(c) ? 'on' : ''}" data-pgcat="${esc(c)}" aria-pressed="${on.includes(c)}">${esc(c)}</button>`).join('')}</div><p class="muted small">${on.length ? on.length + ' picked' : 'None picked means all of them'}</p>`;
  function setupHTML(kind) {
    if (kind === 'feud') return FD.setupHTML(sel, tick);
    const c = P()[kind], n = ids().length, g = PARTY[kind];
    const need = n < g.min ? `<p class="pgwarn">${ic('users')} ${g.name} needs at least ${g.min} players. ${n ? `You have ${n}.` : ''}</p>` : '';
    if (kind === 'imposter') return `<div class="pgsetup">${need}<h3>Word topics</h3>${catChips(IMPOSTER, c.cats)}
      <div class="pgopts">${sel('pgmany', c.many || 1, [1, 2, 3, 4, 5].map(k => [k, k > 1 && n && k > impMax(n) ? `${k} (needs ${2 * k + 1} players)` : k]), `${ic('scan-eye')} Imposters`)}${sel('pgrounds', c.rounds, [[3, '3'], [5, '5'], [8, '8']], `${ic('repeat')} Rounds`)}${sel('pgclues', c.clues, [[1, '1 lap'], [2, '2 laps'], [3, '3 laps']], `${ic('message-circle')} Clues`)}${sel('pgtalk', c.talk, [[60, '1 min'], [90, '1.5 min'], [120, '2 min'], [180, '3 min']], `${ic('timer')} Talk`)}</div>
      <h3>Extras</h3><div class="pgopts">${tick('pgtyped', c.typed, 'Type clues on phones (off: say them out loud)')}${tick('pghint', c.hint, 'Imposter gets a hint word')}</div>
      <p class="muted small">Everyone gets the same secret word except the imposters, who only see the topic. Give one-word clues, talk, then vote.</p></div>`;
    if (kind === 'sketch') return `<div class="pgsetup">${need}<div class="pgopts">${sel('pgsklevel', c.level || 'easy', [['easy', 'Easy: one simple thing'], ['medium', 'Medium: a small scene'], ['hard', 'Hard: tricky ideas'], ['mixed', 'Mixed']], `${ic('target')} Words`)}${sel('pgdraw', c.draw, [[45, '45 s'], [60, '1 min'], [75, '75 s'], [90, '1.5 min'], [120, '2 min']], `${ic('paintbrush')} Draw time`)}${sel('pgguess', c.guess, [[25, '25 s'], [35, '35 s'], [50, '50 s']], `${ic('pencil-line')} Guess time`)}</div>
      <h3>Extras</h3><div class="pgopts">${tick('pgchoose', c.choose, 'Pick your own word from three')}${tick('pgfav', c.fav, 'Vote for the best sketch in each chain')}</div>
      <p class="muted small">Everyone draws their word at the same time. Phones pass along: guess the drawing, draw the guess. The TV replays every chain at the end.</p></div>`;
    const all = kind === 'hum' ? HUM : CHARADES;
    return `<div class="pgsetup">${need}<h3>Categories</h3>${catChips(all, c.cats)}
      <div class="pgopts">${sel('pglevel', c.level, [['choose', 'Player picks each card (1, 2 or 3 points)'], ['easy', 'Easy'], ['medium', 'Medium'], ['hard', 'Hard'], ['mixed', 'Mixed']], `${ic('target')} Level`)}${sel('pgturn', c.turn, [[45, '45 s'], [60, '1 min'], [90, '1.5 min']], `${ic('timer')} Turn`)}${sel('pgturns', c.turns, [[1, '1'], [2, '2'], [3, '3']], `${ic('repeat')} Turns each`)}${S().mode === 'teams' ? sel('pgwho', c.who || 'turns', [['turns', 'Take turns in order'], ['random', 'Random each turn']], `${ic('shuffle')} Who acts`) : ''}</div>
      <h3>Extras</h3><div class="pgopts">${tick('pgskip', c.skipCost, 'Skipping a card costs a point')}</div>
      <p class="muted small">${kind === 'hum' ? 'The hummer sees a song on their phone and hums it, no words. ' : 'The actor sees a card on their phone and acts it out, no talking.'} ${S().mode === 'teams' ? 'Teams take turns. The other team sees the card on their phones, keeps quiet, and taps They got it or Foul. Only the guessing team scores.' : 'Everyone guesses out loud, and the actor taps who got it.'} Easy cards are 1 point, medium 2, hard 3.</p></div>`;
  }
  function wireSetup(kind, rerender) {
    if (kind === 'feud') return FD.wireSetup(() => ctx.changed(), rerender);
    const c = P()[kind], ch = () => { ctx.changed(); };
    $$('[data-pgcat]').forEach(b => b.onclick = () => { const k = b.dataset.pgcat; c.cats = c.cats.includes(k) ? c.cats.filter(x => x !== k) : [...c.cats, k]; ch(); rerender(); });
    const num = (id, k) => { const e = $('#' + id); if (e) e.onchange = () => { c[k] = isNaN(+e.value) ? e.value : +e.value; ch(); }; };
    const bool = (id, k) => { const e = $('#' + id); if (e) e.onchange = () => { c[k] = e.checked; ch(); }; };
    num('pgrounds', 'rounds'); num('pgmany', 'many'); num('pgclues', 'clues'); num('pgtalk', 'talk'); num('pgdraw', 'draw'); num('pgguess', 'guess'); num('pglevel', 'level'); num('pgturn', 'turn'); num('pgturns', 'turns'); num('pgwho', 'who'); num('pgsklevel', 'level');
    bool('pgtyped', 'typed'); bool('pghint', 'hint'); bool('pgchoose', 'choose'); bool('pgfav', 'fav'); bool('pgskip', 'skipCost');
  }

  // ---------- shared flow ----------
  const left = () => { const r = R(); return r?.deadline ? Math.max(0, r.deadline - (r.paused || Date.now())) : 0; };
  const setT = s => { R().deadline = s ? Date.now() + s * 1000 : 0; };
  const add = (id, n) => { if (ps()[id]) ps()[id].score = (ps()[id].score || 0) + n; const r = R(); r.gain[id] = (r.gain[id] || 0) + n; };
  function start() {
    const kind = S().game, g = PARTY[kind];
    if (ids().length < g.min) { ctx.toast(`${g.name} needs at least ${g.min} players.`); return; }
    if (kind === 'feud' && FD.problem()) { ctx.toast(FD.problem()); return; }
    Object.values(ps()).forEach(p => p.score = 0);
    S().teamPts = {}; S().teams.forEach(t => S().teamPts[t.id] = 0);
    P().run = { kind, gain: {}, deadline: 0 };
    lastPriv = {}; anim = '';
    S().phase = 'party';
    ({ feud: FD.start, imposter: impRound, sketch: skStart, charades: actStart, hum: actStart })[kind]();
    fx.sound?.('start'); ctx.changed(); ctx.render(); loop();
  }
  function loop() {
    clearInterval(tickT);
    tickT = setInterval(() => {
      if (S().phase !== 'party' || !R()) return clearInterval(tickT);
      const r = R(), el = $('#pgclock');
      if (el) { const s = Math.ceil(left() / 1000); el.textContent = r.deadline ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : ''; el.classList.toggle('hurry', r.deadline && s <= 10); }
      if (r.deadline && !r.paused && Date.now() >= r.deadline + (r.kind === 'sketch' && r.phase === 'step' ? 1800 : r.kind === 'feud' && FEUD_TYPING.includes(r.phase) ? 1000 : 0)) { // pages still on phones get a moment to arrive
        r.deadline = 0; timeUp(); ctx.changed(); ctx.render(); }
    }, 250);
  }
  function timeUp() {
    const r = R();
    if (r.kind === 'feud') FD.timeUp();
    else if (r.kind === 'imposter') { if (r.phase === 'clue') impClue(r.order[r.turn], r.cfg.typed ? '(no clue)' : ''); else if (r.phase === 'talk') impVote(); else if (r.phase === 'vote') impTally(); else if (r.phase === 'guess') impGuess(r.out, ''); else if (r.phase === 'deal') impClues(); }
    else if (r.kind === 'sketch') { if (r.phase === 'pick') skPickAll(); else if (r.phase === 'step') skNext(); else if (r.phase === 'fav') skFavDone(); }
    else { if (r.phase === 'play') actEndTurn(); }
  }
  function next() {
    const r = R(); if (!r) return;
    if (r.kind === 'feud') FD.next();
    else if (r.kind === 'imposter') { if (r.phase === 'deal') impClues(); else if (r.phase === 'clue') impClue(r.order[r.turn], r.cfg.typed ? '(skipped)' : ''); else if (r.phase === 'talk') impVote(); else if (r.phase === 'vote') impTally(); else if (r.phase === 'guess') impGuess(r.out, ''); else if (r.phase === 'result') r.round >= r.of ? finish() : impRound(); else if (r.phase === 'end') toLobby(); }
    else if (r.kind === 'sketch') { if (r.phase === 'pick') skPickAll(); else if (r.phase === 'step') { if (left() > 3000 && !r.paused) { r.was = 0; setT(3); } else skNext(); } else if (r.phase === 'reveal') skReveal(); else if (r.phase === 'fav') skFavDone(); else if (r.phase === 'end') toLobby(); }
    else { if (r.phase === 'ready') actGo(); else if (r.phase === 'play') actEndTurn(); else if (r.phase === 'between') actNextTurn(); else if (r.phase === 'end') toLobby(); }
    ctx.changed(); ctx.render();
  }
  function finish() { R().phase = 'end'; R().deadline = 0; fx.sound?.('win'); }
  function toLobby() { clearInterval(tickT); P().run = null; S().phase = 'lobby'; ctx.changed(); ctx.render(); }
  function pause() { const r = R(); if (!r) return; if (r.paused) { if (r.deadline) r.deadline += Date.now() - r.paused; r.paused = 0; } else r.paused = Date.now(); ctx.changed(); ctx.render(); }

  const FD = createFeud({ S, R, P, setT, left, finish, toLobby, ctx });

  // ---------- Imposter ----------
  function impRound() {
    const r = R(), c = P().imposter, all = ids();
    r.cfg = { ...c }; r.of = c.rounds; r.round = (r.round || 0) + 1;
    const cats = c.cats.length ? c.cats : Object.keys(IMPOSTER);
    r.used ||= [];
    let cat, pair, tries = 0;
    do { cat = cats[Math.floor(Math.random() * cats.length)]; pair = IMPOSTER[cat][Math.floor(Math.random() * IMPOSTER[cat].length)]; } while (r.used.includes(pair[0]) && ++tries < 40);
    r.used.push(pair[0]);
    const nImp = Math.min(c.many || 1, impMax(all.length));
    r.imps = shuffle(all).slice(0, nImp);
    const crew = shuffle(all.filter(id => !r.imps.includes(id)));
    r.order = [crew[0], ...shuffle([...crew.slice(1), ...r.imps])];
    Object.assign(r, { phase: 'deal', cat, word: pair[0], hint: pair[1], turn: 0, lap: 1, clues: [], ready: {}, votes: {}, out: null, guess: null, guessOpts: null, won: null, gain: {} });
    setT(0);
  }
  function impClues() { const r = R(); r.phase = 'clue'; r.turn = 0; r.lap = 1; setT(r.cfg.typed ? 35 : 25); }
  function impClue(pid, text) {
    const r = R(); if (r.phase !== 'clue' || r.order[r.turn] !== pid) return;
    r.clues.push({ id: pid, lap: r.lap, text: clip(text, 24) });
    r.turn++;
    if (r.turn >= r.order.length) { if (r.lap < r.cfg.clues) { r.lap++; r.turn = 0; } else { r.phase = 'talk'; setT(r.cfg.talk); return; } }
    setT(r.cfg.typed ? 35 : 25);
  }
  function impVote() { const r = R(); r.phase = 'vote'; r.votes = {}; setT(45); }
  function impTally() {
    const r = R(), n = {};
    Object.values(r.votes).forEach(t => { if (t !== 'skip') n[t] = (n[t] || 0) + 1; });
    const top = Math.max(0, ...Object.values(n)), lead = Object.keys(n).filter(k => n[k] === top);
    r.out = top > 0 && lead.length === 1 ? lead[0] : null;
    r.tally = n;
    if (r.out && r.imps.includes(r.out)) {
      const pool = IMPOSTER[r.cat].map(x => x[0]).filter(w => w !== r.word);
      r.guessOpts = shuffle([r.word, ...shuffle(pool).slice(0, 7)]);
      r.phase = 'guess'; setT(30); return;
    }
    impResolve();
  }
  function impGuess(pid, w) {
    const r = R(); if (r.phase !== 'guess' || pid !== r.out) return;
    r.guess = w || ''; impResolve();
  }
  function impResolve() {
    const r = R(), caught = r.out && r.imps.includes(r.out), right = caught && norm(r.guess) === norm(r.word);
    Object.entries(r.votes).forEach(([v, t]) => { if (r.imps.includes(t) && !r.imps.includes(v)) add(v, 1); });
    if (!caught) { r.imps.forEach(id => add(id, 3)); r.won = 'imp'; }
    else if (right) { add(r.out, 2); r.won = 'steal'; }
    else { ids().filter(id => !r.imps.includes(id)).forEach(id => add(id, 1)); r.won = 'crew'; }
    r.phase = 'result'; setT(0); fx.sound?.(r.won === 'crew' ? 'right' : 'wrong');
  }

  // someone went home in the middle of a game
  function leave(pid) {
    const r = R(); if (!r) return;
    if (r.kind === 'sketch' && r.phase === 'step' && r.order.every(id => r.done[id] || ps()[id]?.left) && left() > 4000) { r.was = r.deadline; setT(4); } // the same short pause as when the last person is done
    if (r.kind === 'imposter' && ['deal', 'clue', 'talk', 'vote', 'guess'].includes(r.phase) && r.order.includes(pid)) {
      if (r.imps.includes(pid) && r.imps.length === 1) { ctx.toast(`${name(pid)} was the imposter. New word!`); r.round--; impRound(); }
      else {
        if (r.phase === 'clue' && r.order[r.turn] === pid) { impClue(pid, ''); r.clues.pop(); }
        if (r.phase === 'guess' && r.out === pid) impGuess(pid, '');
        const i = r.order.indexOf(pid); r.order.splice(i, 1); if (i < r.turn) r.turn--; r.imps = r.imps.filter(x => x !== pid); delete r.votes[pid]; for (const k in r.votes) if (r.votes[k] === pid) delete r.votes[k];
      }
    }
    if (r.turns && ['ready', 'play', 'between'].includes(r.phase)) { // Charades and Hum It: a teammate takes over their turns; without one the turns go
      const mate = t => { const m = ids().filter(id => t.team && ps()[id].team === t.team); return m.length ? m[Math.floor(Math.random() * m.length)] : null; };
      if (r.phase === 'play' && cur().actor === pid) actEndTurn();
      const from = r.t + (r.phase === 'ready' ? 0 : 1); r.turns = r.turns.filter((t, i) => i < from || t.actor !== pid || (t.actor = mate(t)));
      if (r.phase === 'ready' && r.t >= r.turns.length) finish();
    }
    ctx.changed(); ctx.render();
  }
  // ---------- Sketch Relay ----------
  function skStart() {
    const r = R(), c = P().sketch, order = shuffle(ids()), n = order.length;
    let T = Math.min(n, 8); if (T >= 4 && T % 2 === 1) T--;
    const lv = SKETCH[c.level] ? c.level : c.level === 'mixed' ? null : 'easy';
    const deck = shuffle(lv ? SKETCH[lv] : [...SKETCH.easy, ...SKETCH.medium, ...SKETCH.hard]), k = c.choose ? 3 : 1;
    r.cfg = { ...c };
    Object.assign(r, { phase: 'pick', order, T, step: 0, done: {}, wip: {}, rb: 0, re: 0, favs: {},
      books: order.map((owner, i) => ({ owner, opts: [...Array(k).keys()].map(j => deck[(i * k + j) % deck.length]), entries: [] })) });
    if (!c.choose) { skPickAll(); return; }
    setT(25);
  }
  const skBookOf = (pid, step) => { const r = R(), i = r.order.indexOf(pid); return i < 0 ? -1 : (i - step + r.order.length) % r.order.length; };
  function skPick(pid, w) {
    const r = R(); if (r.phase !== 'pick') return;
    const b = r.books[skBookOf(pid, 0)]; if (!b || b.entries.length || !b.opts.includes(w)) return;
    b.entries.push({ by: pid, kind: 'word', v: w });
    if (r.books.every(x => x.entries.length)) skPickAll();
  }
  function skPickAll() { const r = R(); r.books.forEach(b => { if (!b.entries.length) b.entries.push({ by: b.owner, kind: 'word', v: b.opts[0] }); }); r.phase = 'step'; r.step = 0; r.done = {}; r.wip = {}; setT(r.cfg.draw); }
  const skKind = step => step % 2 === 0 ? 'draw' : 'guess';
  const skClean = (kind, d) => kind === 'draw' ? (Array.isArray(d) ? d.slice(0, 400).map(s => ({ c: Math.max(0, Math.min(PALETTE.length - 1, s?.c | 0)), w: Math.max(2, Math.min(40, s?.w | 0)), p: Array.isArray(s?.p) ? s.p.slice(0, 3000).map(x => Math.max(0, Math.min(800, x | 0))) : [] })) : null) : clip(d, 40);
  // work in progress, so whatever is on a phone when time runs out still counts
  function skSave(pid, step, d) {
    const r = R(); if (r.phase !== 'step' || step !== r.step || r.done[pid]) return;
    const v = skClean(skKind(step), d); if (v != null) r.wip[pid] = v;
  }
  function skSub(pid, step, d) {
    const r = R(); if (r.phase !== 'step' || step !== r.step || r.done[pid]) return;
    const b = r.books[skBookOf(pid, step)]; if (!b) return;
    const kind = skKind(step);
    let v = skClean(kind, d);
    if (kind === 'draw') { if (!v) return; }
    else v = v || '(no guess)';
    b.entries[step + 1] = { by: pid, kind, v };
    r.done[pid] = 1;
    // everyone done: a short pause before moving on, so the last person can still take it back
    if (r.order.every(id => r.done[id] || ps()[id]?.left) && left() > 4000) { r.was = r.deadline; setT(4); }
  }
  // "I'm done" pressed by mistake: the page comes back to that phone, and the clock too if it was about to move on
  function skRedo(pid, step) {
    const r = R(); if (r.phase !== 'step' || step !== r.step || !r.done[pid]) return;
    const b = r.books[skBookOf(pid, step)], e = b?.entries[step + 1]; if (!e) return;
    b.entries.length = step + 1; r.wip[pid] = e.v === '(no guess)' ? '' : e.v; delete r.done[pid];
    if (r.was) { r.deadline = Math.max(r.was, Date.now() + 15000); r.was = 0; }
  }
  function skNext() {
    const r = R();
    r.order.forEach(pid => { const b = r.books[skBookOf(pid, r.step)]; if (b && !b.entries[r.step + 1]) { const w = r.wip?.[pid]; b.entries[r.step + 1] = { by: pid, kind: skKind(r.step), v: skKind(r.step) === 'draw' ? (w || []) : (w || '(no guess)') }; } });
    if (r.step + 1 < r.T) { r.step++; r.done = {}; r.wip = {}; r.was = 0; setT(skKind(r.step) === 'draw' ? r.cfg.draw : r.cfg.guess); return; }
    // chains that came back right: everyone in them gets a point
    r.books.forEach(b => { const last = b.entries[b.entries.length - 1]; b.survived = last.kind === 'guess' && norm(last.v) === norm(b.entries[0].v); if (b.survived) new Set(b.entries.map(e => e.by)).forEach(id => add(id, 1)); });
    r.phase = 'reveal'; r.rb = 0; r.re = 0; setT(0); anim = '';
  }
  function skReveal() {
    const r = R(), b = r.books[r.rb];
    if (r.re < b.entries.length - 1) { r.re++; return; }
    const drawers = [...new Set(b.entries.filter(e => e.kind === 'draw' && e.v.length).map(e => e.by))];
    if (r.cfg.fav && drawers.length > 1 && !r.favs[r.rb]) { r.favs[r.rb] = {}; r.phase = 'fav'; setT(20); return; }
    skBookDone();
  }
  function skFav(pid, target) {
    const r = R(); if (r.phase !== 'fav') return;
    const b = r.books[r.rb]; if (target === pid || !b.entries.some(e => e.kind === 'draw' && e.by === target)) return;
    r.favs[r.rb][pid] = target;
    if (Object.keys(r.favs[r.rb]).length >= r.order.length - 1) skFavDone();
  }
  function skFavDone() { const r = R(), v = r.favs[r.rb] || {}; Object.values(v).forEach(t => add(t, 1)); r.phase = 'reveal'; setT(0); skBookDone(); }
  function skBookDone() { const r = R(); if (r.rb + 1 < r.books.length) { r.rb++; r.re = 0; anim = ''; } else finish(); }

  // ---------- Charades and Hum It ----------
  function actStart() {
    const r = R(), kind = r.kind, c = P()[kind], S0 = S(), all = ids();
    r.cfg = { ...c };
    let turns = [];
    if (S0.mode === 'teams') {
      const teams = S0.teams.map(t => ({ id: t.id, m: shuffle(all.filter(id => ps()[id].team === t.id)) })).filter(t => t.m.length);
      const per = Math.max(...teams.map(t => t.m.length)) * c.turns, last = {};
      for (let k = 0; k < per; k++) teams.forEach(t => {
        let a = t.m[k % t.m.length];
        if (c.who === 'random') { const opts = t.m.length > 1 ? t.m.filter(x => x !== last[t.id]) : t.m; a = opts[Math.floor(Math.random() * opts.length)]; }
        last[t.id] = a; turns.push({ actor: a, team: t.id });
      });
    } else { for (let k = 0; k < c.turns; k++) shuffle(all).forEach(id => turns.push({ actor: id, team: null })); }
    Object.assign(r, { turns, t: 0, phase: 'ready', card: null, got: [], skips: 0, used: [], cid: 0, solo: S0.mode !== 'teams' });
    setT(0);
  }
  const deckOf = kind => kind === 'hum' ? HUM : CHARADES;
  function actDraw(level) {
    const r = R(), all = deckOf(r.kind), cats = r.cfg.cats.length ? r.cfg.cats : Object.keys(all);
    let lv = r.cfg.level === 'choose' ? level : r.cfg.level;
    if (!LEVEL_PTS[lv]) lv = ['easy', 'medium', 'hard'][Math.floor(Math.random() * 3)];
    const pool = cats.flatMap(cat => (all[cat][lv] || []).map(x => ({ cat, x }))).filter(o => !r.used.includes(JSON.stringify(o.x)));
    const pickFrom = pool.length ? pool : cats.flatMap(cat => (all[cat][lv] || []).map(x => ({ cat, x })));
    const o = pickFrom[Math.floor(Math.random() * pickFrom.length)];
    r.used.push(JSON.stringify(o.x));
    r.cid = (r.cid || 0) + 1;
    r.card = { id: r.cid, text: Array.isArray(o.x) ? o.x[0] : o.x, by: Array.isArray(o.x) ? o.x[1] : '', cat: o.cat, level: lv, pts: LEVEL_PTS[lv] };
  }
  function actGo() { const r = R(); r.phase = 'play'; r.got = []; r.skips = 0; r.card = null; r.picking = false; if (r.cfg.level !== 'choose') actDraw(); setT(r.cfg.turn); fx.sound?.('start'); }
  const cur = () => R().turns[R().t];
  // in team play the other team holds the card too, and can call it
  const judge = pid => { const r = R(), tm = ps()[pid]?.team; return !r.solo && !!tm && tm !== cur()?.team; };
  function actGot(pid, guesser, cid) {
    const r = R(); if (r.phase !== 'play' || !r.card || (pid !== cur().actor && !judge(pid))) return;
    if (cid && cid !== r.card.id) return;
    if (r.solo && !guesser) { r.picking = true; return; }
    const pts = r.card.pts;
    if (r.solo) { add(pid, pts); if (guesser && guesser !== pid && ps()[guesser]) add(guesser, pts); }
    else { S().teamPts[cur().team] = (S().teamPts[cur().team] || 0) + pts; add(pid, pts); }
    r.got.push({ text: r.card.text, by: r.card.by, level: r.card.level, pts, guesser: guesser || null, ok: judge(pid) ? pid : null });
    r.picking = false; r.card = null; fx.sound?.('right');
    if (r.cfg.level !== 'choose') actDraw();
  }
  function actSkip(pid) {
    const r = R(); if (r.phase !== 'play' || pid !== cur().actor || !r.card) return;
    r.skips++; r.got.push({ text: r.card.text, by: r.card.by, level: r.card.level, pts: 0, skipped: true });
    if (r.cfg.skipCost) { if (r.solo) add(pid, -1); else { S().teamPts[cur().team] = (S().teamPts[cur().team] || 0) - 1; } }
    r.card = null; r.picking = false; if (r.cfg.level !== 'choose') actDraw();
  }
  function actFoul(pid, cid) {
    const r = R(); if (r.phase !== 'play' || !r.card || !judge(pid) || (cid && cid !== r.card.id)) return;
    r.got.push({ text: r.card.text, by: r.card.by, level: r.card.level, pts: 0, skipped: true, foul: true, ok: pid });
    r.card = null; r.picking = false; fx.sound?.('wrong'); if (r.cfg.level !== 'choose') actDraw();
  }
  function actEndTurn() { const r = R(); r.phase = 'between'; r.card = null; r.picking = false; setT(0); fx.sound?.('reveal'); }
  function actNextTurn() { const r = R(); if (r.t + 1 >= r.turns.length) return finish(); r.t++; r.phase = 'ready'; r.got = []; setT(0); }

  // ---------- messages from phones ----------
  function onMsg(pid, m) {
    const r = R(); if (!r || S().phase !== 'party') return;
    if (m.t === 'pneed') { delete lastPriv[pid]; pushPrivate(); return; }
    if (r.kind === 'feud') { if (m.t !== 'pfd' || r.paused || !FD.onMsg(pid, m)) return; }
    else if (r.kind === 'imposter') {
      if (m.t === 'pready' && r.phase === 'deal') { r.ready[pid] = 1; if (ids().every(id => r.ready[id])) impClues(); }
      else if (m.t === 'pclue') impClue(pid, r.cfg.typed ? m.text : '');
      else if (m.t === 'pvote' && r.phase === 'vote' && (m.target === 'skip' || (ps()[m.target] && m.target !== pid))) { r.votes[pid] = m.target; if (ids().every(id => r.votes[id])) impTally(); }
      else if (m.t === 'pguess') impGuess(pid, clip(m.w, 40));
      else return;
    } else if (r.kind === 'sketch') {
      if (m.t === 'ppick') skPick(pid, m.w);
      else if (m.t === 'psub') skSub(pid, m.step, m.d);
      else if (m.t === 'predo') skRedo(pid, m.step);
      else if (m.t === 'psave') { skSave(pid, m.step, m.d); return; }
      else if (m.t === 'pfav') skFav(pid, m.target);
      else return;
    } else {
      if (m.t === 'pstart' && r.phase === 'ready' && pid === cur().actor) actGo();
      else if (m.t === 'plvl' && r.phase === 'play' && pid === cur().actor && !r.card && r.cfg.level === 'choose' && LEVEL_PTS[m.level]) actDraw(m.level);
      else if (m.t === 'pgot') actGot(pid, m.guesser && ps()[m.guesser] ? m.guesser : null, +m.cid || 0);
      else if (m.t === 'pfoul') actFoul(pid, +m.cid || 0);
      else if (m.t === 'pskip') actSkip(pid);
      else if (m.t === 'pdone' && r.phase === 'play' && pid === cur().actor) actEndTurn();
      else return;
    }
    ctx.changed(); ctx.render();
  }

  // ---------- what phones may see ----------
  function pub() {
    const r = R(); if (!r || S().phase !== 'party') return null;
    const base = { kind: r.kind, phase: r.phase, leftMs: left(), paused: !!r.paused, gain: r.gain };
    if (r.kind === 'feud') return { ...base, ...FD.pub() };
    if (r.kind === 'imposter') return { ...base, round: r.round, of: r.of, typed: r.cfg.typed, order: r.order, turn: r.turn, lap: r.lap, laps: r.cfg.clues, cat: r.cat, clues: r.clues, ready: Object.keys(r.ready), voted: Object.keys(r.votes),
      ...(['result', 'end'].includes(r.phase) ? { word: r.word, imps: r.imps, out: r.out, votes: r.votes, guess: r.guess, won: r.won } : r.phase === 'guess' ? { out: r.out } : {}) };
    if (r.kind === 'sketch') {
      const b = r.books[r.rb];
      return { ...base, step: r.step, T: r.T, done: Object.keys(r.done), order: r.order, rb: r.rb, nb: r.books.length,
        drawers: r.phase === 'fav' ? [...new Set(b.entries.filter(e => e.kind === 'draw' && e.v.length).map(e => e.by))] : null, faved: r.phase === 'fav' ? Object.keys(r.favs[r.rb] || {}) : [] };
    }
    const t = cur();
    return { ...base, actor: t?.actor, team: t?.team, t: r.t, of: r.turns.length, solo: r.solo, count: r.got.filter(g => !g.skipped).length, pts: r.got.reduce((s, g) => s + g.pts, 0), picking: !!r.picking, choose: r.cfg.level === 'choose', lastFoul: r.phase === 'play' && !!r.got.at(-1)?.foul, got: r.phase === 'between' || r.phase === 'end' ? r.got : null, nextActor: r.turns[r.t + 1]?.actor || null };
  }
  // the secret parts go to one phone each, and only when they change
  function pushPrivate() {
    const r = R(), net = ctx.net(); if (!r || !net || S().phase !== 'party') return;
    const out = {};
    if (r.kind === 'feud') Object.assign(out, FD.priv());
    else if (r.kind === 'imposter') ids().forEach(id => {
      const imp = r.imps.includes(id);
      out[id] = imp ? { role: 'imp', n: r.imps.length, cat: r.cat, hint: r.cfg.hint ? r.hint : null, mates: r.imps.filter(x => x !== id).map(name), opts: r.phase === 'guess' && r.out === id ? r.guessOpts : null } : { role: 'crew', n: r.imps.length, cat: r.cat, word: r.word };
      out[id].round = r.round;
    });
    else if (r.kind === 'sketch') r.order.forEach(id => {
      if (r.phase === 'pick') { const b = r.books[skBookOf(id, 0)]; out[id] = { phase: 'pick', opts: b.opts, picked: b.entries[0]?.v || null }; }
      else if (r.phase === 'step') { const b = r.books[skBookOf(id, r.step)], prev = b.entries[r.step]; out[id] = { phase: 'step', step: r.step, kind: skKind(r.step), input: prev?.v ?? '', from: prev && prev.kind !== 'word' ? name(prev.by) : null }; }
      else out[id] = { phase: r.phase };
    });
    else { const t = cur(); if (t && r.card && r.phase === 'play') { out[t.actor] = { card: r.card, t: r.t }; if (!r.solo) ids().filter(judge).forEach(id => out[id] = { card: r.card, t: r.t, judge: true }); } ids().forEach(id => { out[id] ||= { card: null, t: r.t }; }); }
    for (const [id, d] of Object.entries(out)) { const h = hide(d); if (lastPriv[id] === h) continue; lastPriv[id] = h; net.send({ t: 'ppriv', to: id, d: h }); }
  }

  // ---------- TV ----------
  const pill = id => { const p = ps()[id] || { name: '?', av: '' }; return `<span class="pgp">${avi(p.av)}${esc(p.name)}</span>`; };
  const board = () => {
    const S0 = S();
    if (R()?.kind && PARTY[R().kind].teams && S0.mode === 'teams') return `<div class="pgboard">${S0.teams.map(t => ({ t, s: S0.teamPts[t.id] || 0 })).sort((a, b) => b.s - a.s).map(({ t, s }) => `<div class="pgrow" style="--tc:${t.color}"><i></i><b>${esc(t.name)}</b><span>${s}</span></div>`).join('')}</div>`;
    return `<div class="pgboard">${Object.values(ps()).sort((a, b) => (b.score || 0) - (a.score || 0)).map(p => `<div class="pgrow">${avi(p.av)}<b>${esc(p.name)}</b>${R()?.gain?.[p.id] ? `<em>+${R().gain[p.id]}</em>` : ''}<span>${p.score || 0}</span></div>`).join('')}</div>`;
  };
  const head = (title, sub = '') => { const r = R(), g = PARTY[r.kind]; return `<div class="pghead"><span class="pgicon">${ic(g.icon)}</span><div><small>${esc(g.name)}${sub ? ' · ' + sub : ''}</small><h2>${title}</h2></div><span class="pgclock" id="pgclock"></span></div>`; };
  const ctrls = (label, extra = '') => `<footer class="qfoot pgfoot"><div class="row gap">${extra}<button class="btn ghost" id="pgpause">${R().paused ? 'Resume' : 'Pause'}</button><button class="btn ghost" id="pgend">End game</button></div>${label ? `<button class="btn big" id="pgnext" data-next>${label}</button>` : ''}</footer>`;
  function render() {
    const r = R(); if (!r) return toLobby();
    const html = r.kind === 'feud' ? FD.tv(head, ctrls, endScreen) : r.kind === 'imposter' ? tvImp(r) : r.kind === 'sketch' ? tvSketch(r) : tvAct(r);
    // the same chain goes on: only the new page is added, so the row keeps its place and scrolls on from there
    const more = r.kind === 'sketch' && addPage(r, html);
    if (!more) ctx.app().innerHTML = ctx.shell(`<main class="pg pg-${r.kind}">${html}</main>`, 'tint-pg');
    $('#pgnext') && ($('#pgnext').onclick = next);
    $('#pgpause') && ($('#pgpause').onclick = pause);
    $('#pgend') && ($('#pgend').onclick = () => { if (r.phase === 'end') toLobby(); else { finish(); ctx.changed(); ctx.render(); } });
    $('#pglobby') && ($('#pglobby').onclick = toLobby);
    $('#pgagain') && ($('#pgagain').onclick = () => { P().run = null; start(); });
    if (r.kind === 'sketch') paintTV(r, more);
    if (r.kind === 'feud') FD.wire(() => { ctx.changed(); ctx.render(); });
    const el = $('#pgclock'); if (el && !r.deadline) el.textContent = '';
  }
  const endScreen = () => `<section class="pgstage pgend"><h2>${ic('trophy')} Final scores</h2>${board()}</section><footer class="qfoot pgfoot"><div class="row gap"><button class="btn ghost" id="pglobby">Back to lobby</button></div><button class="btn big" id="pgagain" data-next>Play again</button></footer>`;

  function tvImp(r) {
    if (r.phase === 'end') return head('Game over') + endScreen();
    const sub = `Round ${r.round} of ${r.of}`;
    const clueList = `<ol class="pgclues">${r.order.map((id, i) => { const mine = r.clues.filter(c => c.id === id); const now = r.phase === 'clue' && r.turn === i; return `<li class="${now ? 'now' : ''}">${pill(id)}<span class="cl">${mine.map(c => `<b>${esc(c.text || 'said it')}</b>`).join('') || (now ? `<em>${r.cfg.typed ? 'typing' : 'speaking'}…</em>` : '')}</span></li>`; }).join('')}</ol>`;
    if (r.phase === 'deal') return head('Check your phone', sub) + `<section class="pgstage pgcenter"><span class="pgbadge">${ic('smartphone')}</span><p class="pgbig">Topic: <b>${esc(r.cat)}</b></p><p class="pgsub">Everyone has the secret word except ${r.imps.length > 1 ? `<b>${r.imps.length} imposters</b>. Catch any one of them to win` : 'the imposter'}. Look at your phone, then tap Ready.</p><div class="pgready">${ids().map(id => `<span class="${r.ready[id] ? 'ok' : ''}">${pill(id)}${r.ready[id] ? ic('check') : ''}</span>`).join('')}</div></section>` + ctrls('Start clues');
    if (r.phase === 'clue') return head(`${esc(name(r.order[r.turn]))}, give a clue`, `${sub} · Lap ${r.lap} of ${r.cfg.clues}`) + `<section class="pgstage"><p class="pgsub">One word about the secret word. Not too obvious, not too vague. Topic: <b>${esc(r.cat)}</b></p>${clueList}</section>` + ctrls('Skip this player');
    if (r.phase === 'talk') return head('Who is faking it?', sub) + `<section class="pgstage"><p class="pgsub">Talk it over. Whose clue felt off?</p>${clueList}</section>` + ctrls('Vote now');
    if (r.phase === 'vote') return head('Vote on your phones', sub) + `<section class="pgstage">${clueList}<p class="pgsub">${r.voted ? '' : ''}${Object.keys(r.votes).length} of ${ids().length} voted</p></section>` + ctrls('Count the votes');
    if (r.phase === 'guess') return head(`${esc(name(r.out))} was caught!`, sub) + `<section class="pgstage pgcenter"><span class="pgbadge bad">${ic('scan-eye')}</span><p class="pgbig">${pill(r.out)} is ${r.imps.length > 1 ? 'an' : 'the'} imposter.</p><p class="pgsub">One last chance: if they can guess the secret word, they still score.</p></section>` + ctrls('Skip the guess');
    const tallies = Object.entries(r.tally || {}).sort((a, b) => b[1] - a[1]).map(([id, n]) => `<span class="pgtally">${pill(id)}<b>${n}</b></span>`).join('') || '<span class="muted">Nobody voted.</span>';
    const verdict = r.won === 'crew' ? `Caught! The crew wins.` : r.won === 'steal' ? `Caught, but they guessed the word!` : r.out ? `Wrong person! ${esc(name(r.out))} was innocent.` : `No one was voted out. The ${r.imps.length > 1 ? 'imposters escape' : 'imposter escapes'}!`;
    return head(verdict, sub) + `<section class="pgstage pgresult"><div class="pgreveal"><div><small>The secret word</small><b>${esc(r.word)}</b></div><div><small>${r.imps.length > 1 ? 'The imposters' : 'The imposter'}</small><b>${r.imps.map(pill).join(' ')}</b></div>${r.won === 'steal' || (r.guess !== null && r.out) ? `<div><small>Their guess</small><b>${esc(r.guess || 'no guess')}</b></div>` : ''}</div><div class="pgtallies">${tallies}</div>${board()}</section>` + ctrls(r.round >= r.of ? 'Final scores' : 'Next round');
  }

  // who passes to whom: everyone around a circle, pages move clockwise after every step
  function skRing(r, isDone) {
    const n = r.order.length, R = 40, pos = i => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [50 + R * Math.cos(a), 50 + R * Math.sin(a), a]; };
    const gap = Math.min(.42, Math.PI / n * .55), arcs = r.order.map((_, i) => {
      const a0 = -Math.PI / 2 + i * 2 * Math.PI / n + gap, a1 = -Math.PI / 2 + (i + 1) * 2 * Math.PI / n - gap;
      const p = a => `${(50 + R * Math.cos(a)).toFixed(2)} ${(50 + R * Math.sin(a)).toFixed(2)}`;
      return `<path d="M ${p(a0)} A ${R} ${R} 0 0 1 ${p(a1)}" marker-end="url(#skarr)"/>`;
    }).join('');
    const people = r.order.map((id, i) => { const [x, y] = pos(i), p = ps()[id] || { name: '?', av: '' }, ok = isDone(id);
      return `<div class="skr-p ${ok ? 'ok' : ''}" style="left:${x}%;top:${y}%"><span class="av">${avi(p.av)}${ok ? `<b>${ic('check')}</b>` : ''}</span><small>${esc(p.name)}</small></div>`; }).join('');
    return `<div class="skring"><svg viewBox="0 0 100 100" aria-hidden="true"><defs><marker id="skarr" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z"/></marker></defs>${arcs}</svg>${people}<p class="skr-mid">Pages pass<br>this way${ic('rotate-cw')}</p></div>`;
  }
  function tvSketch(r) {
    if (r.phase === 'end') return head('Game over') + endScreen();
    if (r.phase === 'pick') return head('Pick a word to draw') + `<section class="pgstage"><p class="pgsub">Everyone chooses one of three words on their phone. Keep it secret! After each step, your page goes to the next person around the circle.</p>${skRing(r, id => r.books[skBookOf(id, 0)].entries.length)}</section>` + ctrls('Start drawing');
    if (r.phase === 'step') {
      const k = skKind(r.step);
      return head(k === 'draw' ? (r.step === 0 ? 'Draw your word' : 'Draw what you read') : 'Guess the drawing', `Step ${r.step + 1} of ${r.T}`) + `<section class="pgstage pgcenter"><span class="pgbadge">${ic(k === 'draw' ? 'paintbrush' : 'pencil-line')}</span><p class="pgsub">${k === 'draw' ? 'No letters or numbers. Just draw!' : 'Type what you think the drawing shows.'}</p>${skRing(r, id => r.done[id])}<div class="pgsteps">${Array.from({ length: r.T }, (_, i) => `<i class="${i < r.step ? 'd' : i === r.step ? 'n' : ''}">${ic(skKind(i) === 'draw' ? 'paintbrush' : 'pencil-line')}</i>`).join('')}</div></section>` + ctrls('Move on');
    }
    const b = r.books[r.rb], shown = b.entries.slice(0, r.re + 1);
    const card = (e, i) => e.kind === 'word' ? `<div class="pgcard word"><small>${pill(b.owner)} started with</small><b>${esc(e.v)}</b></div>`
      : e.kind === 'draw' ? `<div class="pgcard draw ${i === r.re ? 'new' : ''}"><small>${pill(e.by)} drew</small><canvas width="800" height="600" data-ent="${i}"></canvas></div>`
      : `<div class="pgcard guess ${i === r.re ? 'new' : ''}"><small>${pill(e.by)} guessed</small><b>${esc(e.v)}</b></div>`;
    const lastShown = r.re === b.entries.length - 1;
    const fav = r.phase === 'fav' ? `<p class="pgsub">${ic('thumbs-up')} Vote on your phones for the best sketch in this chain. ${Object.keys(r.favs[r.rb] || {}).length} voted.</p>` : '';
    const done = lastShown && b.survived ? `<p class="pgwin">${ic('sparkles')} The word made it all the way! +1 for everyone in this chain.</p>` : '';
    return head(`${esc(name(b.owner))}'s chain`, `Chain ${r.rb + 1} of ${r.books.length}`) + `<section class="pgstage pgchain"><div class="pgcards" data-chain="${r.rb}">${shown.map(card).join('')}</div>${done}${fav}</section>` + ctrls(r.phase === 'fav' ? 'Count the votes' : !lastShown ? 'Show next' : r.rb + 1 < r.books.length ? 'Next chain' : 'Final scores');
  }
  function addPage(r, html) {
    const row = ctx.app().querySelector('.pgcards'); if (!row || (r.phase !== 'reveal' && r.phase !== 'fav') || +row.dataset.chain !== r.rb || row.children.length > r.re + 1) return false;
    const t = document.createElement('template'); t.innerHTML = html;
    [...row.children].forEach(c => c.classList.remove('new'));
    row.append(...[...t.content.querySelector('.pgcards').children].slice(row.children.length));
    row.dataset.x = row.scrollLeft;
    row.parentNode.replaceChildren(row, ...[...t.content.querySelector('.pgchain').children].filter(x => !x.matches('.pgcards')));
    ctx.app().querySelector('.pgfoot').replaceWith(t.content.querySelector('.pgfoot'));
    return true;
  }
  // replay the newest drawing stroke by stroke; older ones appear at once. The row always ends on the newest page
  function paintTV(r, more) {
    if (r.phase !== 'reveal' && r.phase !== 'fav') return;
    const b = r.books[r.rb], row = ctx.app().querySelector('.pgcards'); if (!row) return;
    row.querySelectorAll('canvas[data-ent]').forEach(cv => {
      const i = +cv.dataset.ent, key = r.rb + ':' + i, fresh = i === r.re && anim !== key;
      if (cv.dataset.ok) return; cv.dataset.ok = 1;
      if (fresh) anim = key;
      drawStrokes(cv, b.entries[i].v, fresh ? 2600 : 0);
    });
    glide(row, more ? 700 : 0);
  }
  // one steady scroll to the far right; taking a card out and back in (the row moving in the page) does not stop it
  function glide(row, ms) {
    const from = more0(row), t0 = performance.now(), me = row.glide = {};
    const step = () => {
      if (row.glide !== me || !row.isConnected) return;
      const k = ms ? Math.min(1, (performance.now() - t0) / ms) : 1, e = 1 - (1 - k) ** 3;
      row.scrollLeft = from + (row.scrollWidth - row.clientWidth - from) * e;
      if (k < 1) requestAnimationFrame(step);
    };
    step();
  }
  const more0 = row => +row.dataset.x || 0;

  function tvAct(r) {
    if (r.phase === 'end') return head('Game over') + endScreen();
    const t = cur(), team = S().teams.find(x => x.id === t?.team), verb = r.kind === 'hum' ? 'hum' : 'act';
    const who = `${pill(t.actor)}${team ? `<span class="pgteam" style="--tc:${team.color}">${esc(team.name)}</span>` : ''}`;
    const sub = `Turn ${r.t + 1} of ${r.turns.length}`;
    if (r.phase === 'ready') return head(`${esc(name(t.actor))}, you're up`, sub) + `<section class="pgstage pgcenter"><span class="pgbadge">${ic(PARTY[r.kind].icon)}</span><p class="pgbig">${who}</p><p class="pgsub">${team ? `${esc(team.name)} guesses out loud. The other team sees the card on their phones: keep it quiet, and tap They got it when it's guessed.` : 'Everyone guesses out loud. Whoever gets it first scores too.'} Tap Start on your phone when ready.</p>${board()}</section>` + ctrls('Start the turn');
    if (r.phase === 'play') {
      const pts = r.got.reduce((s, g) => s + g.pts, 0);
      return head(r.kind === 'hum' ? 'Hum it! No words' : 'Act it out! No talking', sub) + `<section class="pgstage pgcenter"><p class="pgbig">${who}</p><div class="pgcount"><div><b>${r.got.filter(g => !g.skipped).length}</b><small>guessed</small></div><div><b>${pts}</b><small>points</small></div><div><b>${r.got.filter(g => g.skipped).length}</b><small>${r.solo ? 'skipped' : 'skipped or foul'}</small></div></div><p class="pgsub">${r.picking ? 'Picking who guessed it…' : r.card ? `${verb === 'hum' ? 'Humming' : 'Acting'} a ${r.card.level} card (${r.card.pts} point${r.card.pts > 1 ? 's' : ''}) from ${esc(r.card.cat)}` : 'Picking the next card…'}</p></section>` + ctrls('End turn');
    }
    const list = r.got.length ? `<ul class="pggot">${r.got.map(g => `<li class="${g.skipped ? 'skip' : ''}"><b>${esc(g.text)}</b>${g.by ? `<small>${esc(g.by)}</small>` : ''}<span class="lv lv-${g.level}">${g.foul ? 'foul' : g.skipped ? 'skipped' : '+' + g.pts}</span>${g.guesser ? pill(g.guesser) : ''}</li>`).join('')}</ul>` : '<p class="pgsub">No cards this turn.</p>';
    return head(`Time! ${team ? esc(team.name) + ' scored ' : ''}${((n) => `${n} point${n === 1 ? '' : 's'}`)(r.got.reduce((s, g) => s + g.pts, 0))}`, sub) + `<section class="pgstage pgsplit"><div>${list}</div>${board()}</section>` + ctrls(r.t + 1 >= r.turns.length ? 'Final scores' : `Next: ${esc(name(r.turns[r.t + 1].actor))}`);
  }

  return { leave, setupHTML, wireSetup, start, onMsg, pub, pushPrivate, render, next, toLobby, end: () => { if (R()) { finish(); ctx.changed(); ctx.render(); } } };
}

// draw a stroke list on a canvas (800 by 600 space); ms > 0 replays it over that time
export function drawStrokes(cv, strokes, ms = 0) {
  const g = cv.getContext('2d'), W = cv.width, H = cv.height, k = W / 800;
  g.fillStyle = '#fffdf6'; g.fillRect(0, 0, W, H); g.lineCap = 'round'; g.lineJoin = 'round';
  strokes = Array.isArray(strokes) ? strokes : [];
  const total = strokes.reduce((s, x) => s + x.p.length / 2, 0);
  const dot = (s, n) => {
    const p = s.p; g.strokeStyle = PALETTE[s.c] || '#000'; g.fillStyle = g.strokeStyle; g.lineWidth = s.w * k;
    if (p.length <= 2 || n <= 1) { g.beginPath(); g.arc(p[0] * k, p[1] * k, s.w * k / 2, 0, 7); g.fill(); return; }
    g.beginPath(); g.moveTo(p[0] * k, p[1] * k);
    for (let i = 2; i < Math.min(p.length, n * 2) - 2; i += 2) { const mx = (p[i] + p[i + 2]) / 2, my = (p[i + 1] + p[i + 3]) / 2; g.quadraticCurveTo(p[i] * k, p[i + 1] * k, mx * k, my * k); }
    const e = Math.min(p.length, n * 2) - 2; g.lineTo(p[e] * k, p[e + 1] * k); g.stroke();
  };
  if (!ms || !total) { strokes.forEach(s => s.p.length && dot(s, s.p.length / 2)); if (!total) { g.fillStyle = '#9a8f7a'; g.font = `${28 * k}px Schibsted Grotesk, sans-serif`; g.textAlign = 'center'; g.fillText('(nothing drawn)', W / 2, H / 2); } return; }
  // finished strokes are kept on a second canvas, so a busy drawing replays as smoothly as a simple one
  const t0 = performance.now(), id = cv.dataset.anim = Math.random(), list = strokes.filter(s => s.p.length);
  const base = document.createElement('canvas'); base.width = W; base.height = H; const bg = base.getContext('2d'); bg.drawImage(cv, 0, 0);
  let at = 0, before = 0;
  const frame = () => {
    if (cv.dataset.anim != id || !cv.isConnected) return;
    const want = Math.min(total, total * (performance.now() - t0) / ms);
    g.drawImage(base, 0, 0);
    let moved = false;
    while (at < list.length && before + list[at].p.length / 2 <= want) { dot(list[at], list[at].p.length / 2); before += list[at].p.length / 2; at++; moved = true; }
    if (moved) bg.drawImage(cv, 0, 0);
    if (at < list.length && want > before) dot(list[at], Math.ceil(want - before));
    if (want < total) requestAnimationFrame(frame);
  };
  frame();
}
