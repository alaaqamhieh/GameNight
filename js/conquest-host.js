// Midnight Conquest, host (TV) side. A territory-conquest strategy game on an original map:
// place armies, roll dice to take land, hold whole realms for bonus armies, and lead on stars when the clock runs out.
// Party tuning: simultaneous opening deploy, a turn timer, a round limit with star scoring,
// and knocked-out players join the side that beat them instead of sitting out.
import { $, $$, esc, shuffle } from './shared.js';
import { fx } from './fx.js';
import { ic, avi } from './icons.js';
import { TERR, IDS, REALMS, mapSVG } from './conquest-map.js';
import { CARD, MIXED_SET, MAX_CARDS, NEUTRAL, NEUTRAL_COLOR, FACTION_COLORS, DEPLOY, ownedBy, alive, income, stars, armiesOf, bestSet, canAttack, reach, roll, botMove, realmsHeld } from './conquest-rules.js';

export { conquestDefaults } from './conquest-rules.js';
// Lucide (ISC) shapes not in the shared icon set
export const CQI = {
  swords: '<svg class="ic big" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="14.5 17.5 3 6 3 3 6 3 17.5 14.5"/><line x1="13" x2="19" y1="19" y2="13"/><line x1="16" x2="20" y1="16" y2="20"/><line x1="19" x2="21" y1="21" y2="19"/><polyline points="14.5 6.5 18 3 21 3 21 6 17.5 9.5"/><line x1="5" x2="9" y1="14" y2="18"/><line x1="7" x2="4" y1="17" y2="20"/><line x1="3" x2="5" y1="19" y2="21"/></svg>'
};
const PIPS = { 1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[26, 26], [50, 50], [74, 74]], 4: [[28, 28], [72, 28], [28, 72], [72, 72]], 5: [[26, 26], [74, 26], [50, 50], [26, 74], [74, 74]], 6: [[28, 24], [72, 24], [28, 50], [72, 50], [28, 76], [72, 76]] };
export const die = (n, side, lost) => `<svg class="die ${side} ${lost ? 'lost' : ''}" viewBox="0 0 100 100" aria-label="${n}"><rect x="4" y="4" width="92" height="92" rx="20"/>${PIPS[n].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9"/>`).join('')}</svg>`;
// dice row: lost[i] marks which pair the side lost
export function diceHTML(L) {
  if (!L) return '';
  const pairs = Math.min(L.ad.length, L.dd.length), aLost = L.ad.map((d, i) => i < pairs && d <= L.dd[i]), dLost = L.dd.map((d, i) => i < pairs && L.ad[i] > d);
  return `<div class="cq-dice"><div>${L.ad.map((d, i) => die(d, 'atk', aLost[i])).join('')}</div><span class="vs">vs</span><div>${L.dd.map((d, i) => die(d, 'def', dLost[i])).join('')}</div></div>`;
}
export const STEP_NAME = { reinforce: 'Reinforce', attack: 'Attack', move: 'Move in', fortify: 'Regroup' };

export function createConquest(ctx) {
  const C = () => ctx.S().cq;
  let tick = 0, animK = -1;
  const fac = fid => C().factions.find(f => f.id === fid);
  const color = fid => fac(fid)?.color || NEUTRAL_COLOR;
  const fidOf = pid => C().factions.find(f => !f.out && f.members.includes(pid))?.id;
  const log = msg => { const c = C(); c.log = [msg, ...(c.log || [])].slice(0, 7); };

  // ---------- sides ----------
  function planFactions() {
    const S = ctx.S(), ps = Object.values(S.players);
    if (S.mode === 'teams') return S.teams.map(t => ({ id: t.id, name: t.name, color: t.color, members: ps.filter(p => p.team === t.id).map(p => p.id) })).filter(f => f.members.length);
    return ps.map((p, i) => ({ id: p.id, name: p.name, color: FACTION_COLORS[i % FACTION_COLORS.length], members: [p.id], av: p.av }));
  }

  // ---------- lobby panel ----------
  function setupHTML() {
    const c = C().cfg, sides = planFactions(), S = ctx.S();
    const warn = sides.length > 6 ? `<p class="cq-warn">${sides.length} sides is too many. Switch to Teams (up to 6).</p>` : sides.length < 2 ? '<p class="muted">Needs at least 2 players or teams. Play in Teams for big groups.</p>' : sides.length === 2 ? '<p class="muted small">With 2 sides, neutral wildlands hold a third of the map.</p>' : '';
    return `<div class="cqsetup">
      <h3>Midnight Conquest</h3>
      <p class="muted small">Take territories with dice, hold whole realms for bonus armies, lead on stars when time runs out.</p>
      ${warn}
      <div class="mafopts">
        <label>${ic('timer')} Turn <select id="cqturn">${[[60, '1 min'], [90, '90 sec'], [120, '2 min'], [180, '3 min'], [0, 'No limit']].map(([v, l]) => `<option value="${v}" ${v === c.turn ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
        <label>${ic('clock-12')} Length <select id="cqrounds">${[[5, '5 rounds (~30 min)'], [8, '8 rounds (~50 min)'], [12, '12 rounds (~75 min)'], [0, 'Until one side rules']].map(([v, l]) => `<option value="${v}" ${v === c.rounds ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
        <button class="btn small ghost" id="cqhow">${ic('info')}How to play</button>
      </div>
      <p class="muted small">${S.mode === 'teams' ? 'Each team is one side. Anyone on the team can make the moves, so talk it over.' : 'Everyone is their own side. For more than 6 players, switch to Teams.'}</p></div>`;
  }
  function wireSetup() {
    const c = C().cfg;
    $('#cqturn').onchange = e => { c.turn = +e.target.value; ctx.changed(); };
    $('#cqrounds').onchange = e => { c.rounds = +e.target.value; ctx.changed(); };
    $('#cqhow').onclick = howTo;
  }
  function howTo() {
    ctx.openDialog('How to play Midnight Conquest', `<div class="cq-how">
      <p><b>Goal.</b> Rule the Lantern Isles. If the last round ends first, the side with the most <b>stars</b> wins: 1 per territory plus the bonus of every full realm you hold.</p>
      <p><b>Start.</b> The land is dealt out. Everyone places extra armies at the same time on their phones.</p>
      <p><b>Your turn, on your phone.</b></p>
      <ol><li><b>Reinforce.</b> Get 1 army per 3 territories (at least 3), plus realm bonuses. Tap your land to place them. Trade 3 cards for more.</li>
      <li><b>Attack.</b> Tap one of your territories with 2+ armies, then a neighbour. You roll up to 3 dice, they roll up to 2. Highest dice are compared in pairs, ties go to the defender. <b>Blitz</b> keeps rolling until one side runs out. Win and you move in.</li>
      <li><b>Regroup.</b> Make one move between your connected territories, then end your turn.</li></ol>
      <p><b>Cards.</b> Take at least one territory on your turn to earn a card. Trade 3 Moons for ${CARD.moon.set}, 3 Stars for ${CARD.star.set}, 3 Suns for ${CARD.sun.set}, or one of each for ${MIXED_SET}. At ${MAX_CARDS} cards you must trade.</p>
      <p><b>Knocked out?</b> You join the side that beat you, and win or lose with them.</p>
      <p><b>Sea routes</b> are the dotted lines between islands.</p></div>`);
  }

  // ---------- start ----------
  function start() {
    const S = ctx.S(), sides = planFactions();
    if (sides.length < 2) { ctx.toast('Conquest needs at least 2 players or teams.'); return; }
    if (sides.length > 6) { ctx.toast('Up to 6 sides. Switch to Teams for bigger groups.'); return; }
    const factions = sides.map(f => ({ ...f, out: false }));
    if (factions.length === 2) factions.push({ id: NEUTRAL, name: 'Wildlands', color: NEUTRAL_COLOR, members: [], out: false });
    const c = C(), order = shuffle(factions.map(f => f.id)), deal = shuffle(IDS);
    Object.assign(c, { phase: 'deploy', factions, own: {}, arm: {}, cards: {}, order: [], cur: 0, round: 1, step: null, pool: 0, pending: null, last: null, sel: null, log: [], end: null, paused: 0, k: 0, conquered: false });
    deal.forEach((id, i) => { const fid = order[i % order.length]; c.own[id] = fid; c.arm[id] = fid === NEUTRAL ? 2 : 1; });
    const n = alive(c).length;
    c.deploy = {}; alive(c).forEach(f => { c.deploy[f.id] = DEPLOY[n]; c.cards[f.id] = []; });
    c.deadline = Date.now() + 75000;
    S.phase = 'conquest';
    log('The land is dealt. Everyone deploys at once.');
    fx.sound('q'); ctx.changed(); ctx.render(); loop();
  }
  function finishDeploy() {
    const c = C();
    for (const f of alive(c)) autoPlace(f.id, c.deploy[f.id] || 0);
    c.deploy = {};
    c.order = shuffle(alive(c).map(f => f.id)); c.cur = 0; c.round = 1;
    log('Deployment done. Let the conquest begin!');
    beginTurn();
  }
  function autoPlace(fid, n) {
    const c = C(), front = ownedBy(c, fid).filter(id => TERR[id].adj.some(o => c.own[o] !== fid));
    const spots = front.length ? front : ownedBy(c, fid);
    for (let i = 0; i < n && spots.length; i++) c.arm[spots[i % spots.length]]++;
  }

  // ---------- turns ----------
  function beginTurn() {
    const c = C(), fid = c.order[c.cur], inc = income(c, fid);
    Object.assign(c, { phase: 'turn', step: 'reinforce', pool: inc.total, conquered: false, pending: null, sel: null, paused: 0, deadline: c.cfg.turn ? Date.now() + c.cfg.turn * 1000 : 0 });
    log(`${fac(fid).name}: +${inc.total} armies${inc.realms.length ? ` (${inc.realms.map(k => REALMS[k].name).join(', ')})` : ''}`);
    fx.sound('q'); ctx.changed(); ctx.render();
  }
  function endTurn() {
    const c = C(), fid = c.order[c.cur];
    if (c.conquered && !fac(fid).out) { const k = ['moon', 'star', 'sun'][Math.floor(Math.random() * 3)]; (c.cards[fid] ||= []).push(k); }
    let next = c.cur;
    do { next = (next + 1) % c.order.length; } while (fac(c.order[next]).out && next !== c.cur);
    if (next <= c.cur) c.round++;
    c.cur = next;
    if (c.cfg.rounds && c.round > c.cfg.rounds) return endGame('time');
    beginTurn();
  }
  function endGame(why) {
    const c = C(), rank = alive(c).map(f => ({ id: f.id, stars: stars(c, f.id), armies: armiesOf(c, f.id), terr: ownedBy(c, f.id).length })).sort((a, b) => b.stars - a.stars || b.armies - a.armies);
    Object.assign(c, { phase: 'end', end: { why, winner: rank[0].id, rank }, deadline: 0, step: null, sel: null });
    log(`${fac(rank[0].id).name} wins!`);
    fx.sound('final'); fx.confetti(6000);
    ctx.changed(); ctx.render();
  }

  // ---------- actions ----------
  function place(fid, id, n) {
    const c = C();
    if (c.own[id] !== fid || !(n > 0)) return false;
    if (c.phase === 'deploy') { n = Math.min(n, c.deploy[fid] || 0); if (!n) return false; c.deploy[fid] -= n; c.arm[id] += n; if (alive(c).every(f => !c.deploy[f.id])) setTimeout(() => C().phase === 'deploy' && finishDeploy(), 900); return true; }
    if (c.step !== 'reinforce' || (c.cards[fid] || []).length >= MAX_CARDS) return false;
    n = Math.min(n, c.pool); if (!n) return false;
    c.pool -= n; c.arm[id] += n;
    if (!c.pool) c.step = 'attack';
    return true;
  }
  function trade(fid) {
    const c = C(), hand = c.cards[fid] || [], set = bestSet(hand);
    if (c.step !== 'reinforce' || !set) return false;
    c.cards[fid] = hand.filter((_, i) => !set.idx.includes(i));
    c.pool += set.value; if (c.step === 'attack') c.step = 'reinforce';
    log(`${fac(fid).name} traded cards for ${set.value} armies`);
    fx.sound('reveal'); return true;
  }
  function attack(fid, from, to, blitz) {
    const c = C(); if (c.step !== 'attack' || !canAttack(c, fid, from, to)) return false;
    const def = c.own[to]; let r, al = 0, dl = 0;
    do { r = roll(c, from, to); al += r.al; dl += r.dl; } while (blitz && c.arm[to] > 0 && c.arm[from] >= 2);
    const won = c.arm[to] === 0;
    c.last = { from, to, att: fid, def, ad: r.ad, dd: r.dd, al, dl, won, k: ++c.k };
    c.sel = { from, to };
    if (won) {
      c.own[to] = fid; c.conquered = true;
      const min = r.ad.length, max = c.arm[from] - 1;
      log(`${fac(fid).name} took ${TERR[to].name}`);
      fx.sound('reveal');
      if (!ownedBy(c, def).length && def !== NEUTRAL) knockOut(def, fid);
      if (alive(c).length <= 1) { moveIn(from, to, max); endGame('rule'); return true; }
      if (min >= max) moveIn(from, to, max); else { c.pending = { from, to, min, max }; c.step = 'move'; }
    } else fx.sound(al > dl ? 'wrong' : 'tick2');
    return true;
  }
  function moveIn(from, to, n) { const c = C(); c.arm[from] -= n; c.arm[to] += n; c.pending = null; c.step = 'attack'; }
  function knockOut(loser, winner) {
    const c = C(), L = fac(loser), W = fac(winner);
    L.out = true; W.members.push(...L.members.filter(m => !W.members.includes(m)));
    (c.cards[winner] ||= []).push(...(c.cards[loser] || [])); c.cards[loser] = [];
    log(`${L.name} is out and joins ${W.name}!`);
    fx.burst();
  }
  function fortify(fid, from, to, n) {
    const c = C(); if (c.step !== 'fortify' && c.step !== 'attack') return false;
    if (!reach(c, fid, from).includes(to)) return false;
    n = Math.max(1, Math.min(n | 0, c.arm[from] - 1)); if (c.arm[from] < 2) return false;
    c.arm[from] -= n; c.arm[to] += n;
    log(`${fac(fid).name} moved ${n} to ${TERR[to].name}`);
    endTurn(); return true;
  }
  function timeUp() {
    const c = C();
    if (c.phase === 'deploy') return finishDeploy();
    if (c.phase !== 'turn') return;
    const fid = c.order[c.cur];
    if (c.step === 'reinforce') { while ((c.cards[fid] || []).length >= MAX_CARDS) trade(fid); autoPlace(fid, c.pool); c.pool = 0; }
    if (c.step === 'move' && c.pending) moveIn(c.pending.from, c.pending.to, c.pending.max);
    log(`Time! ${fac(fid).name}'s turn ends.`);
    endTurn();
  }

  // ---------- messages from phones ----------
  function onMsg(pid, m) {
    const c = C(); if (ctx.S().phase !== 'conquest') return;
    const fid = fidOf(pid); if (!fid) return;
    if (act(fid, m)) { ctx.changed(); ctx.render(); }
  }
  function act(fid, m) {
    const c = C();
    if (m.t === 'cplace' && c.phase === 'deploy') return place(fid, m.id, +m.n || 1);
    if (c.phase !== 'turn' || c.order[c.cur] !== fid || c.paused) return false;
    if (m.t === 'csel') { c.sel = { from: TERR[m.from] ? m.from : null, to: TERR[m.to] ? m.to : null }; return true; }
    if (m.t === 'cplace') return place(fid, m.id, +m.n || 1);
    if (m.t === 'ctrade') return trade(fid);
    if (m.t === 'cattack') return attack(fid, m.from, m.to, !!m.blitz);
    if (m.t === 'cmove' && c.step === 'move' && c.pending) { const p = c.pending; moveIn(p.from, p.to, Math.max(p.min, Math.min(p.max, +m.n | 0))); return true; }
    if (m.t === 'cendatk' && c.step === 'attack') { c.step = 'fortify'; c.sel = null; return true; }
    if (m.t === 'cfort') return fortify(fid, m.from, m.to, +m.n);
    if (m.t === 'cend' && (c.step === 'attack' || c.step === 'fortify')) { endTurn(); return false; }
    return false;
  }
  // the host can play a seat whose players all left (Skip button makes the AI finish the turn)
  function autoTurn() {
    const c = C(); if (c.phase !== 'turn') return;
    const fid = c.order[c.cur];
    for (let i = 0; i < 200 && C().phase === 'turn' && C().order[C().cur] === fid; i++) { const m = botMove(C(), fid); if (!m) break; act(fid, m); }
    ctx.changed(); ctx.render();
  }

  // ---------- state for phones ----------
  function pub() {
    const c = C(); if (ctx.S().phase !== 'conquest') return { phase: 'setup', cfg: c.cfg };
    return { phase: c.phase, cfg: c.cfg, factions: c.factions, own: c.own, arm: c.arm, order: c.order, cur: c.cur, round: c.round, step: c.step, pool: c.pool, cards: c.cards, pending: c.pending, last: c.last, sel: c.sel, log: c.log, deploy: c.deploy, end: c.end, paused: !!c.paused, conquered: c.conquered, leftMs: leftMs() };
  }
  function leftMs() { const c = C(); return c.deadline ? Math.max(0, c.deadline - (c.paused || Date.now())) : 0; }
  function loop() {
    clearInterval(tick);
    tick = setInterval(() => {
      const S = ctx.S(); if (S.phase !== 'conquest') return clearInterval(tick);
      const c = C(), el = $('#cqclock');
      if (!c.deadline || c.paused) return;
      const left = c.deadline - Date.now();
      if (el) { el.textContent = fmtT(left); el.classList.toggle('hurry', left < 10000); }
      if (left <= 0) timeUp();
    }, 300);
  }
  const fmtT = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

  // ---------- TV ----------
  function render() {
    const S = ctx.S(), c = C(), ps = S.players;
    const curF = c.phase === 'turn' ? fac(c.order[c.cur]) : null;
    const members = f => f.members.map(id => ps[id]).filter(Boolean);
    const L = c.last, fresh = L && L.k !== animK; if (L) animK = L.k;
    const hot = [c.sel?.to, fresh && L.won ? L.to : null].filter(Boolean);
    const map = mapSVG({ own: c.own, arm: c.arm, color, sel: c.sel?.from, hot, names: true, targets: c.phase === 'turn' && c.step === 'move' && c.pending ? [c.pending.to] : [] });
    let head = '';
    if (c.phase === 'deploy') {
      const left = alive(c).reduce((s, f) => s + (c.deploy[f.id] || 0), 0);
      head = `<p class="kicker">Opening move</p><h2 class="cq-h">Deploy on your phones</h2><p class="muted">${left} armies still to place</p><div class="cq-clock" id="cqclock">${fmtT(leftMs())}</div>`;
    } else if (c.phase === 'turn') {
      const fid = curF.id;
      head = `<p class="kicker">Round ${c.round}${c.cfg.rounds ? ` of ${c.cfg.rounds}` : ''}</p>
        <div class="cq-now" style="--fc:${curF.color}"><span class="cq-dot"></span><div><b>${esc(curF.name)}</b><small>${members(curF).map(p => `<span class="av">${avi(p.av)}</span>${esc(p.name)}`).join(' ')}</small></div></div>
        <div class="cq-steps">${['reinforce', 'attack', 'fortify'].map(s => `<span class="${c.step === s || (s === 'attack' && c.step === 'move') ? 'on' : ''}">${STEP_NAME[s]}</span>`).join('')}</div>
        ${c.step === 'reinforce' ? `<p class="cq-pool"><b>${c.pool}</b> armies to place</p>` : ''}
        <div class="cq-clock" id="cqclock">${c.deadline ? fmtT(leftMs()) : ''}</div>${c.paused ? '<p class="cq-paused">Paused</p>' : ''}`;
    } else if (c.phase === 'end') {
      const w = fac(c.end.winner);
      head = `<p class="kicker">${c.end.why === 'rule' ? 'The isles are united' : 'Time is up'}</p><h2 class="cq-h win" style="--fc:${w.color}">${esc(w.name)} wins!</h2><p class="muted">${members(w).map(p => esc(p.name)).join(', ')}</p>`;
    }
    const battle = L && c.phase !== 'deploy' ? `<div class="cq-battle ${fresh ? 'fresh' : ''}"><p class="small"><b style="color:${color(L.att)}">${esc(fac(L.att)?.name)}</b> ${TERR[L.from].name} → ${TERR[L.to].name} <b style="color:${color(L.def)}">${esc(fac(L.def)?.name)}</b></p>${diceHTML(L)}<p class="cq-res">${L.won ? `${TERR[L.to].name} taken!` : `Attacker lost ${L.al}, defender lost ${L.dl}`}</p></div>` : '';
    const rows = (c.phase === 'end' ? c.end.rank.map(r => fac(r.id)) : c.factions.filter(f => f.id !== NEUTRAL || ownedBy(c, NEUTRAL).length))
      .concat(c.phase === 'end' ? c.factions.filter(f => f.out) : [])
      .map(f => {
        const realms = realmsHeld(c, f.id);
        return `<div class="cq-row ${f.out ? 'out' : ''} ${curF?.id === f.id ? 'now' : ''}" style="--fc:${f.color}"><span class="cq-dot"></span><span class="nm">${esc(f.name)}${f.out ? ' <small>out</small>' : ''}${realms.length ? `<small class="rl">${realms.map(k => REALMS[k].name).join(', ')}</small>` : ''}</span><span title="Stars">${ic('star')}${stars(c, f.id)}</span><span title="Territories">${ownedBy(c, f.id).length}</span><span title="Armies">${armiesOf(c, f.id)}</span><span title="Cards">${f.id === NEUTRAL ? '' : (c.cards[f.id] || []).length + ' cards'}</span></div>`;
      }).join('');
    let ctrls = '';
    if (c.phase === 'end') ctrls = `<button class="btn ghost" id="cqlobby">Back to lobby</button><button class="btn big" data-next id="cqagain">Play again</button>`;
    else ctrls = `<button class="btn ghost" id="cqpause">${c.paused ? 'Resume' : 'Pause'}</button>${c.phase === 'turn' && c.deadline ? '<button class="btn ghost" id="cqplus">+30 sec</button>' : ''}${c.phase === 'turn' ? '<button class="btn ghost" id="cqskip" title="Let the computer finish this turn">Auto-play turn</button>' : '<button class="btn big" data-next id="cqgo">Start now</button>'}<button class="btn ghost" id="cqstop">End game</button>`;
    ctx.app().innerHTML = ctx.shell(`<main class="cq">
      <section class="cq-board">${map}</section>
      <aside class="cq-side">${head}${battle}<div class="cq-table"><div class="cq-row th"><span></span><span></span><span>Stars</span><span>Land</span><span>Armies</span><span></span></div>${rows}</div>
        <ul class="cq-log">${(c.log || []).slice(0, 4).map(x => `<li>${esc(x)}</li>`).join('')}</ul></aside>
      <footer class="qfoot"><div class="row gap"><button class="btn ghost" id="cqhow2">${ic('info')}Rules</button></div><div class="ctrls">${ctrls}</div></footer></main>`, 'tint-cq');
    $('#cqhow2').onclick = howTo;
    $('#cqpause') && ($('#cqpause').onclick = () => { if (c.paused) { if (c.deadline) c.deadline += Date.now() - c.paused; c.paused = 0; } else c.paused = Date.now(); ctx.changed(); render(); });
    $('#cqplus') && ($('#cqplus').onclick = () => { c.deadline += 30000; ctx.changed(); });
    $('#cqskip') && ($('#cqskip').onclick = autoTurn);
    $('#cqgo') && ($('#cqgo').onclick = () => finishDeploy());
    $('#cqstop') && ($('#cqstop').onclick = () => { if ($('#cqstop').dataset.sure) endGame('time'); else { $('#cqstop').dataset.sure = 1; $('#cqstop').textContent = 'Sure? Score now'; } });
    $('#cqlobby') && ($('#cqlobby').onclick = () => { S.phase = 'lobby'; c.phase = 'setup'; ctx.changed(); ctx.render(); });
    $('#cqagain') && ($('#cqagain').onclick = start);
    loop();
  }
  return { setupHTML, wireSetup, start, onMsg, pub, render };
}
