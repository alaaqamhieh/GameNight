// Midnight Conquest, host (TV) side. A territory-conquest strategy game on an original map:
// place armies, roll dice to take land, hold whole realms for bonus armies, and lead on stars when the clock runs out.
// Party tuning: simultaneous opening deploy, a turn timer, a round limit with star scoring,
// and knocked-out players join the side that beat them instead of sitting out.
import { $, $$, esc, shuffle, hide, TEAM_NAMES } from './shared.js';
import { MISSIONS, dealMissions, missionOf, missionText, missionDone, missionProgress, missionSpots } from './conquest-missions.js';
import { fx } from './fx.js';
import { ic, avi } from './icons.js';
import { TERR, IDS, REALMS, LOOKS, VIEW, MAP, MAPS, mapSVG, realmIds, attachZoom, zoomBy, onMap, mapReady, loadMap } from './conquest-map.js';
const MAP_TITLE = { me: 'the Middle East', arab: 'the Arab world', europe: 'Europe', world: 'the world' };
import { speak, pregen } from './narrator.js';
import { playBattle, battleBusy, skipBattle } from './conquest-battle.js';
import { can3d, createBoard3D } from './board3d.js';
import { winnerCard, shareCard } from './conquest-card.js';
// spoken instructions, fixed wording so the voice can be prepared ahead
export const CRIES = ['Charge!', 'For glory!', 'Hold nothing back!', 'Forward, together!', 'Victory or nothing!', 'Here we come!', 'Sound the drums!', 'No retreat!'];
// the daily map: the same deal for every family playing today with the same number of sides
export const todayKey = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
function seeded(str) { let h = 1779033703 ^ str.length; for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; } return () => { h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; }
const shuffleWith = (a, rnd) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const VO = {
  defroll: 'Defenders, tap your phone to roll your dice!',
  place: 'Tap your own territories on your phone to place them, then press Done placing.',
  attack: 'Now attack! Tap one of your territories with two or more armies, then an enemy territory next to it. Roll throws the dice once. Blitz keeps rolling. When you are finished, press Done attacking.',
  movein: 'Choose how many armies march in, then press Move.',
  fortify: 'Last step. You can move armies between your own connected territories to strengthen a border, or just press End turn.',
  hurry: 'Fifteen seconds left.',
  deploy: 'Everyone, place your starting armies on your phone. Tap your own territories, then press Done.',
  trade: 'You have five cards, so trade three of them first.',
  hero: 'The hero rides into battle!',
  missions: 'Here are all the secret missions. Each side gets one of them, in secret. Look at your phone, and do not show anyone. Finish your mission on your turn and you win at once.'
};
import { CARD, MIXED_SET, MAX_CARDS, NEUTRAL, NEUTRAL_COLOR, FACTION_COLORS, DEPLOY, ownedBy, alive, income, stars, armiesOf, bestSet, canAttack, reach, roll, botMove, realmsHeld, EVENTS, eventText, drawEvent, truceOf, EXTRAS } from './conquest-rules.js';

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
export const toggleFull = () => (document.fullscreenElement ? document.exitFullscreen?.() : document.documentElement.requestFullscreen?.())?.catch?.(() => {}) || Promise.resolve();
// The 4-step tutorial, shown on the TV before the game and on phones any time
export const HOWTO = [
  { t: 'The goal', ic: 'star', d: 'Win the night one of three ways: knock out every other side, finish your secret mission (if missions are on), or hold the most stars when the last round ends. Stars: 1 per territory plus the bonus of each whole region. Knocked out? You join the side that beat you.' },
  { t: 'Place armies', ic: 'plus', d: 'Each turn you get new armies: 1 for every 3 territories you hold (at least 3), plus a bonus for every whole region you own. Tap your own land to drop them, then press Done.' },
  { t: 'Attack a neighbour', ic: 'dice', d: 'Tap one of your territories with 2 or more armies, then an enemy territory touching it (dotted lines are sea routes). You roll up to 3 dice, they roll up to 2. Highest dice face off: higher wins, a tie goes to the defender. Each loss removes 1 army. Example: you roll 6, 4, 2 and they roll 5, 5. Your 6 beats their 5 (they lose 1), your 4 loses to their 5 (you lose 1), and your 2 is not used. Roll throws once. Blitz keeps rolling until you take the land or have 1 army left.' },
  { t: 'Move in, regroup, earn cards', ic: 'move', d: 'Wipe out the defenders and the territory is yours: choose how many armies march in. When you are done attacking, make one move between your own connected territories, then end your turn. Take at least one territory on your turn to earn a card, and trade 3 cards for bonus armies.' }
];
// The narrated how-to show: one idea per scene, each shown on the map and read out, like a short video.
export const SHOW = [
  { k: 'goal', t: 'The goal', s: 'Your goal is to win the night. Knock out every other side, finish your secret mission, or hold the most stars when the last round ends.', missions: true },
  { k: 'goal', t: 'The goal', s: 'Your goal is to win the night. Knock out every other side, or hold the most stars when the last round ends.', missions: false },
  { k: 'mission', t: 'Your secret mission', s: 'You will get a secret mission on your phone. Keep it hidden. Finish it on your turn and you win at once.', missions: true },
  { k: 'stars', t: 'Counting stars', s: 'Every territory you hold is one star. Holding a whole region adds bonus stars.' },
  { k: 'sides', t: 'Every colour is a side', s: 'The map is split into territories. Each colour on it is one side.' },
  { k: 'place', t: 'New armies', s: 'Every turn starts with new armies. Tap your own land to place them.' },
  { k: 'attack', t: 'Attack a neighbour', s: 'Then attack a territory next to yours. You roll up to three dice, and they roll up to two.' },
  { k: 'dice', t: 'Highest dice face off', s: 'The highest dice face off. The higher one wins, and a tie goes to the defender.' },
  { k: 'example', t: 'A dice example', s: 'Say you roll six, four and two, and they roll five and five. Your six beats their five, so they lose one army. Your four loses to their five, so you lose one.' },
  { k: 'blitz', t: 'Roll or Blitz', s: 'Roll throws the dice once, so you can stop and think. Blitz keeps rolling for you until you take the land, or you are down to one army.' },
  { k: 'capture', t: 'Take the land', s: 'Knock out every defender and the land is yours. Choose how many armies march in.' },
  { k: 'move', t: 'Regroup', s: 'When you are done attacking, make one move between your own lands, then end your turn.' },
  { k: 'cards', t: 'Earn cards', s: 'Take a territory on your turn to earn a card. Trade three cards for extra armies.' },
  { k: 'region', t: 'Hold a whole region', s: 'Hold every territory in a region to get its bonus armies every turn. The list on the map shows each bonus.' },
  { k: 'win', t: 'Ready?', s: 'That is everything. Grow your side, guard your secret, and good luck, everyone!', missions: true },
  { k: 'win', t: 'Ready?', s: 'That is everything. Grow your side, collect stars, and good luck, everyone!', missions: false }
];
// the scenes for this game: lines marked missions only play when secret missions are on, and the other way round
export const showList = on => SHOW.filter(x => x.missions == null || x.missions === !!on);
export function howIcon(k) {
  if (k === 'dice') return die(5, 'atk') + die(3, 'def');
  if (k === 'move') return '<svg class="ic big" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m16 3 4 4-4 4"/><path d="M20 7H4"/><path d="m8 21-4-4 4-4"/><path d="M4 17h16"/></svg>';
  return ic(k, 'big');
}
// the worked dice example, pair by pair
export const showExample = () => `<div class="cq-ex">${[[6, 5, 'def'], [4, 5, 'atk']].map(([a, d, lose]) => `<div class="cq-expair">${die(a, 'atk')}<span class="vs">vs</span>${die(d, 'def')}<span class="cq-exr ${lose}">${lose === 'def' ? 'They lose 1' : 'You lose 1'}</span></div>`).join('')}<div class="cq-expair dim">${die(2, 'atk')}<span class="cq-exr">Not used: they only rolled 2 dice</span></div></div>`;
export const showBlitz = () => `<div class="cq-rb"><div><b>Roll</b><span>One throw. Look, then decide again.</span></div><div><b>Blitz</b><span>Keeps throwing until you win the land or have 1 army left.</span></div></div>`;
export const showGoal = Q => `<ul class="cq-goals"><li>${ic('crown')}<span>Knock out every other side</span></li>${Q.missions || Q.missionsOn ? `<li>${ic('target')}<span>Finish your secret mission</span></li>` : ''}<li>${ic('star')}<span>Most stars when the last round ends</span></li></ul>`;
export const howHTML = () => `<ol class="cq-steps4">${HOWTO.map((h, i) => `<li><span class="n">${i + 1}</span><span class="hi">${howIcon(h.ic)}</span><div><b>${h.t}</b><p>${h.d}</p></div></li>`).join('')}</ol>`;
// What is happening right now, in plain words (for the TV and for people waiting)
export function coach(Q, name, you) {
  const who = you ? 'You' : name, p = Q.pending;
  if (Q.phase === 'deploy') return 'Everyone is placing their starting armies at the same time. Put them where you want to attack from or where you need to defend.';
  if (Q.phase !== 'turn') return '';
  if (Q.step === 'reinforce') return `${who} ${you ? 'get' : 'gets'} ${Q.pool} new armies to place on ${you ? 'your' : 'their'} land. Armies left on a territory defend it.`;
  if (Q.step === 'attack') return Q.sel?.from && Q.sel?.to && !you ? `${name} is lining up an attack: ${TERR[Q.sel.from].name} against ${TERR[Q.sel.to].name}.` : `${who} ${you ? 'pick' : 'picks'} a territory with 2+ armies and ${you ? 'attack' : 'attacks'} a neighbour. Dice decide each fight.`;
  if (Q.step === 'move' && p) return `${who} captured ${TERR[p.to].name}! Now choosing how many armies move in from ${TERR[p.from].name}.`;
  if (Q.step === 'fortify') return `${who} ${you ? 'have' : 'has'} finished attacking and can make one last move between ${you ? 'your' : 'their'} own territories.`;
  return '';
}
// Short full-width announcement on top of the page (not wiped by re-renders)
export function banner(html, cls = '', ms = 2600, key = '') {
  // a new turn waits for the dice announcement to finish
  if (key === 'turn' && !cls.includes('mission') && document.querySelector('.cq-banner.dicepop:not(.out), .cqx:not(.out)')) return void setTimeout(() => banner(html, cls, ms, key), 2200);
  if (key) document.querySelectorAll(`.cq-banner[data-k="${key}"]`).forEach(x => x.remove());
  const d = document.createElement('div'); d.className = 'cq-banner ' + cls; d.dataset.k = key; d.innerHTML = html; document.body.append(d);
  setTimeout(() => d.classList.add('out'), ms - 350); setTimeout(() => d.remove(), ms);
}
// The big dice announcement: who rolls, from where, against whom, the dice, and what happened.
export function battleHTML(L, fac) {
  const A = fac(L.att) || {}, D = fac(L.def) || { name: 'Defenders' };
  const side = (f, cls, verb, where, n, dice) => `<div class="bs ${cls}" style="--fc:${f.color || '#6f6a5e'}"><small>${verb}</small><b>${esc(f.name || '')}</b>${cls === 'a' && L.by ? `<em>${esc(L.by)} rolls</em>` : ''}<span class="wh">${where}</span><span class="ct">${cls === 'a' ? 'attacks with' : 'defends with'} ${n} ${n === 1 ? 'army' : 'armies'}</span></div>`;
  const res = L.won ? `${esc(TERR[L.to].name)} captured!` : L.al > L.dl ? `Defence holds! Attacker loses ${L.al}` : L.dl > L.al ? `Hit! Defender loses ${L.dl}` : `Both lose ${L.al}`;
  return `<div class="bt">${side(A, 'a', 'Attacking from', esc(TERR[L.from].name), L.an ?? '', L.ad.length)}<span class="sw">${CQI.swords}</span>${side(D, 'd', 'Defending', esc(TERR[L.to].name), L.dn ?? '', L.dd.length)}</div>
    <div class="rolling">${diceHTML(L)}</div>
    <p class="dr">${res}</p><p class="dsub">${L.rolls > 1 ? `Blitz: ${L.rolls} rolls in a row. ` : ''}Highest dice are paired up. Higher wins, ties go to the defender.</p>`;
}
export const STEP_NAME = { reinforce: 'Reinforce', attack: 'Attack', move: 'Move in', fortify: 'Regroup' };

const EVENT_LINES = Object.entries(EVENTS).flatMap(([id, E]) => (E.realms || [null]).map(realm => eventText({ id, realm })));
export function createConquest(ctx) {
  let fastPlay = false;
  const tvZoom = { vb: null }; // TV map zoom (pinch on a touch screen or the mouse wheel)
  const C = () => ctx.S().cq;
  let tick = 0, animK = -1, prev = null; const fxAt = {};
  const fac = fid => C().factions.find(f => f.id === fid);
  const color = fid => fac(fid)?.color || NEUTRAL_COLOR;
  const fidOf = pid => C().factions.find(f => !f.out && f.members.includes(pid))?.id;
  const log = msg => { const c = C(); c.log = [msg, ...(c.log || [])].slice(0, 8); };
  const voiceOn = () => ctx.S().narr || C().cfg.voice !== false;
  // Live commentary that keeps up: every line is short and made ahead of time (see LINES), at most 2 wait,
  // and a line that is more than a few seconds old by the time its turn comes is dropped.
  const talk = []; let talking = false;
  function say(t, urgent) {
    if (!voiceOn() || !t) return;
    if (urgent) talk.length = 0;
    for (const x of Array.isArray(t) ? t : [t]) talk.push({ x, at: Date.now(), urgent });
    if (talk.length > 2) talk.splice(0, talk.length - 2);
    if (!talking || urgent) sayNext();
  }
  function sayNext() {
    let n; while ((n = talk.shift()) && !n.urgent && Date.now() - n.at > 5000);
    if (!n) { talking = false; return; }
    talking = true; speak(n.x, { onend: sayNext, late: n.urgent ? 0 : 2500 });
  }
  // every commentary line, so the realistic voice can make them all before they are needed
  const LINES = cq => [...IDS.map(id => `${TERR[id].name} falls!`), ...Object.values(REALMS).map(r => `${r.name} conquered!`), 'Time is up.', 'All armies placed. Let the conquest begin!',
    ...cq.factions.filter(f => f.id !== NEUTRAL).flatMap(f => [turnLine(f.name), outLine(f.name), winLine(f.name)])];
  // step-by-step instructions only until each side has had its first turn, then it is pure commentary
  const teach = () => C().round <= 1;
  // The narrator's lines are recorded ahead of time, so a side's name is spoken only when it is one of the fixed team names.
  const named = n => TEAM_NAMES.includes(n);
  const turnLine = n => named(n) ? `${n}, it's your turn.` : `Next up. It's your turn.`;
  const outLine = n => named(n) ? `${n} is knocked out!` : 'A side is knocked out!';
  const winLine = n => named(n) ? `${n} wins Midnight Conquest!` : 'We have a winner! Well played, everyone.';
  const armies = n => `${n} ${n === 1 ? 'army' : 'armies'}`;
  const andList = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || '';
  let hurried = '', beeped = 0, volOpen = false;
  // camera: the TV board glides to the territories being played, and back to the whole map
  const cam = { key: '', raf: 0, manualUntil: 0 };
  let VB = VIEW.split(' ').map(Number);
  onMap(() => { VB = VIEW.split(' ').map(Number); tvZoom.vb = null; });
  function focusVB(ids) {
    const [bx, by, bw, bh] = VB, pts = ids.map(id => TERR[id].at);
    const x0 = Math.min(...pts.map(p => p[0])), x1 = Math.max(...pts.map(p => p[0])), y0 = Math.min(...pts.map(p => p[1])), y1 = Math.max(...pts.map(p => p[1]));
    let w = Math.max(bw * .52, x1 - x0 + 300); if ((y1 - y0 + 230) * bw / bh > w) w = (y1 - y0 + 230) * bw / bh;
    w = Math.min(bw, w); const h = w * bh / bw;
    return [Math.max(bx, Math.min(bx + bw - w, (x0 + x1) / 2 - w / 2)), Math.max(by, Math.min(by + bh - h, (y0 + y1) / 2 - h / 2)), w, h];
  }
  function glide(target) {
    if (Date.now() < cam.manualUntil) return;
    cancelAnimationFrame(cam.raf);
    const from = tvZoom.vb || VB, to = target || VB, t0 = performance.now(), D = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 1100;
    const step = now => {
      const k = Math.min(1, (now - t0) / D), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2, v = from.map((a, i) => a + (to[i] - a) * e);
      tvZoom.vb = k === 1 && !target ? null : v;
      const svg = $('.cq-board .cq-map'); if (svg) { svg.setAttribute('viewBox', v.map(n => n.toFixed(1)).join(' ')); svg.classList.toggle('zoomed', !!tvZoom.vb); }
      if (k < 1) cam.raf = requestAnimationFrame(step); else { const b = $('#cqreset'); if (b) b.hidden = !tvZoom.vb; }
    };
    cam.raf = requestAnimationFrame(step);
  }
  const nm = fid => esc(fac(fid)?.name || '');
  const tag = fid => `<b style="color:${color(fid)}">${nm(fid)}</b>`;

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
      <p class="muted small">Take ${MAP_TITLE[c.map || 'me']} with dice. Hold whole regions for bonus armies${c.missions === true ? ', finish your secret mission' : ''} or lead on stars when time runs out.</p>
      ${warn}
      <div class="mafopts">
        <label>${ic('timer')} Turn <select id="cqturn">${[[60, '1 min'], [90, '90 sec'], [120, '2 min'], [180, '3 min'], [0, 'No limit']].map(([v, l]) => `<option value="${v}" ${v === c.turn ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
        <label>${ic('clock-12')} Length <select id="cqrounds">${[[5, '5 rounds (~30 min)'], [8, '8 rounds (~50 min)'], [12, '12 rounds (~75 min)'], [0, 'Until one side rules']].map(([v, l]) => `<option value="${v}" ${v === c.rounds ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
        ${can3d() ? `<label>${ic('layout-grid')} Board <select id="cqb3">${[['3d', '3D table'], ['flat', 'Flat map']].map(([v, l]) => `<option value="${v}" ${v === (c.board || '3d') ? 'selected' : ''}>${l}</option>`).join('')}</select></label>` : ''}
        <label>${ic('swords')} Battles <select id="cqbat">${[['full', 'Full scene'], ['short', 'Short scene'], ['off', 'Dice only']].map(([v, l]) => `<option value="${v}" ${v === (c.battles || 'full') ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
        <label>${ic('globe')} Map <select id="cqmap">${Object.entries(MAPS).map(([v, l]) => `<option value="${v}" ${v === (c.map || 'me') ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
        <label>${ic('palette')} Style <select id="cqlook">${Object.entries(LOOKS).map(([v, l]) => `<option value="${v}" ${v === (c.look || 'classic') ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
        <label class="tick"><input type="checkbox" id="cqvoice" ${c.voice !== false ? 'checked' : ''}>${ic('volume-2')} Spoken instructions</label>
      </div>
      ${extrasHTML(c)}
      <p class="muted small">${S.mode === 'teams' ? 'Each team is one side. Anyone on the team can make the moves, so talk it over.' : 'Everyone is their own side. For more than 6 players, switch to Teams.'}</p></div>`;
  }
  // the extras on top of the classic rules, each with its description
  function extrasHTML(c) {
    const on = EXTRAS.filter(([k]) => c[k] === true).length;
    const row = ([k, icn, name, d]) => { const off = k === 'castles' && c.capitals !== true; return `<div class="cq-x${off ? ' off' : ''}" data-x="${k}"><label class="tick" title="${esc(d)}"><input type="checkbox" data-xk="${k}" ${c[k] === true ? 'checked' : ''} ${off ? 'disabled' : ''}>${ic(icn)} ${esc(name)}</label><button type="button" class="cq-xi" data-x="${k}" aria-label="What does ${esc(name)} do?">${ic('info')}</button></div>`; };
    return `<div class="cq-xhd"><p class="kicker">Rules</p><span class="cq-xsum">${on ? `Classic + ${on} extra${on > 1 ? 's' : ''}` : 'Classic rules'}</span>${on ? `<button type="button" class="btn small ghost" id="cqclassic">${ic('rotate-ccw')}Back to classic</button>` : ''}<button class="btn small ghost" id="cqhow">${ic('info')}How to play</button></div>
      <p class="muted small">The game starts as classic Risk-style rules. Add any extras you like. Hover over one, or tap its i, to see what it does.</p>
      <div class="cq-xlist">${EXTRAS.map(row).join('')}</div>
      <p class="cq-tip" id="cqtip" aria-live="polite">${ic('info')}<span>Hover over an extra, or tap its i, to read what it does.</span></p>`;
  }
  function wireSetup() {
    const c = C().cfg;
    $('#cqturn').onchange = e => { c.turn = +e.target.value; ctx.changed(); };
    $('#cqrounds').onchange = e => { c.rounds = +e.target.value; ctx.changed(); };
    $('#cqhow').onclick = howTo;
    // extras: tick to add one, hover or tap the i to read what it does
    const tip = $('#cqtip'), show = k => { const x = EXTRAS.find(e => e[0] === k); if (x && tip) { tip.innerHTML = `${ic(x[1])}<span><b>${esc(x[2])}.</b> ${esc(x[3])}</span>`; tip.classList.add('on'); document.querySelectorAll('.cq-x').forEach(r => r.classList.toggle('tipped', r.dataset.x === k)); } };
    document.querySelectorAll('.cq-x').forEach(r => { r.onpointerenter = e => { if (e.pointerType === 'mouse') show(r.dataset.x); }; });
    document.querySelectorAll('.cq-xi').forEach(b => { b.onclick = e => { e.preventDefault(); show(b.dataset.x); if (tip) { b.closest('.cq-x').after(tip); tip.classList.add('inl'); } }; b.onfocus = () => show(b.dataset.x); });
    document.querySelectorAll('[data-xk]').forEach(i => i.onchange = e => { c[i.dataset.xk] = e.target.checked; if (i.dataset.xk === 'capitals' && !e.target.checked) c.castles = false; ctx.changed(); ctx.render(); });
    $('#cqclassic') && ($('#cqclassic').onclick = () => { for (const [k] of EXTRAS) c[k] = false; ctx.changed(); ctx.render(); });
    $('#cqbat').onchange = e => { c.battles = e.target.value; ctx.changed(); };
    $('#cqmap') && ($('#cqmap').onchange = e => { c.map = e.target.value; ctx.changed(); loadMap(c.map).catch(err => console.error('map', err)); });
    $('#cqb3') && ($('#cqb3').onchange = e => { c.board = e.target.value; ctx.changed(); });
    $('#cqlook').onchange = e => { c.look = e.target.value; ctx.changed(); };
    $('#cqvoice').onchange = e => { c.voice = e.target.checked; ctx.changed(); if (c.voice) speak('I will explain each step of every turn out loud.'); };
  }
  function howTo() {
    ctx.openDialog('How to play Midnight Conquest', `<div class="cq-how">
      <p><b>Goal.</b> Rule all of ${esc(MAP.title)}. If the last round ends first, the side with the most <b>stars</b> wins: 1 per territory plus the bonus of every full region you hold.</p>
      <p><b>Secret mission.</b> Each side gets one secret mission on its phones, like holding two regions or knocking out a rival. Finish it on your turn and you win at once.</p>
      <p><b>Start.</b> The land is dealt out. Everyone places extra armies at the same time on their phones.</p>
      <p><b>Your turn, on your phone.</b></p>
      <ol><li><b>Reinforce.</b> Get 1 army per 3 territories (at least 3), plus region bonuses. Tap your land to place them. Trade 3 cards for more.</li>
      <li><b>Attack.</b> Tap one of your territories with 2+ armies, then a neighbour. You roll up to 3 dice, they roll up to 2. Highest dice are compared in pairs, ties go to the defender. <b>Blitz</b> keeps rolling until one side runs out. Win and you move in.</li>
      <li><b>Regroup.</b> Make one move between your connected territories, then end your turn.</li></ol>
      <p><b>Cards.</b> Take at least one territory on your turn to earn a card. Trade 3 Moons for ${CARD.moon.set}, 3 Stars for ${CARD.star.set}, 3 Suns for ${CARD.sun.set}, or one of each for ${MIXED_SET}. At ${MAX_CARDS} cards you must trade.</p>
      <p><b>Knocked out?</b> You join the side that beat you, and win or lose with them.</p>
      <p><b>Sea routes</b> are the dotted lines across the water.</p>
      <p><b>Twists</b>, when they are on in setup:</p>
      <p>${ic('cloud-lightning')} <b>Events.</b> Every round brings one, like a sandstorm or a storm at sea, and changes the rules for that round.</p>
      <p>${ic('crown')} <b>Capitals.</b> Your strongest land at the start becomes your capital, with 3 extra armies. Holding it gives +2 armies each turn. Take a rival's capital to win a card. With castles on, a stone castle stands on each capital on the 3D table and crumbles when the capital falls.</p>
      <p>${ic('shield-check')} <b>Hero knight.</b> Once per game, each side can call its golden hero into one attack. Press Call your hero before you roll. For that whole attack, the hero rolls your lowest die again and keeps the better number.</p>
      <p>${ic('handshake')} <b>Truces.</b> Offer one to another side on your phone. If they accept, you can't attack each other for 2 rounds without breaking it, and breaking it costs a card.</p>
      <p>${ic('eye-off')} <b>Fog of war.</b> You only see army counts on your own land and right next to it.</p>
      <p>${ic('film')} <b>Midnight replay.</b> At the end, watch the whole game again in 30 seconds, then the biggest battle.</p></div>`);
  }

  // ---------- start ----------
  function start(rematch) {
    rematch = rematch === true;
    if (!mapReady(C().cfg.map)) { loadMap(C().cfg.map).then(() => start(rematch)).catch(e => { console.error('map', e); ctx.toast('Could not load that map'); }); return; }
    const S = ctx.S(), sides = planFactions();
    if (sides.length < 2) { ctx.toast('Conquest needs at least 2 players or teams.'); return; }
    if (sides.length > 6) { ctx.toast('Up to 6 sides. Switch to Teams for bigger groups.'); return; }
    const factions = sides.map(f => ({ ...f, out: false }));
    if (factions.length === 2) factions.push({ id: NEUTRAL, name: 'Wildlands', color: NEUTRAL_COLOR, members: [], out: false });
    const c = C(), rnd = c.cfg.daily ? seeded(todayKey() + ':' + factions.length) : Math.random;
    const order = shuffleWith(factions.map(f => f.id), Math.random), deal = shuffleWith(IDS, rnd);
    c.rnd = c.cfg.daily ? rnd : null; c.daily = c.cfg.daily ? todayKey() : null;
    Object.assign(c, { phase: 'deploy', factions, own: {}, arm: {}, cards: {}, order: [], cur: 0, round: 1, step: null, pool: 0, pending: null, last: null, sel: null, log: [], end: null, paused: 0, k: 0, conquered: false, missions: null, misAt: 0, event: null, truces: [], offers: [], caps: {}, heroes: {}, hist: [], big: null, evNew: false, cries: {}, spy: null, cried: {} });
    deal.forEach((id, i) => { const fid = order[i % order.length]; c.own[id] = fid; c.arm[id] = fid === NEUTRAL ? 2 : 1; });
    const n = alive(c).length;
    c.deploy = {}; c.placed = {}; c.ready = {}; alive(c).forEach(f => { c.deploy[f.id] = DEPLOY[n]; c.cards[f.id] = []; c.placed[f.id] = {}; });
    if (c.cfg.missions !== false) c.missions = dealMissions(c, shuffle);
    c.phase = 'intro'; c.deadline = 0; c.rdy = {}; c.show = { i: 0, playing: true, done: false, rules: false };
    if (voiceOn()) pregen([...Object.values(VO).filter(v => c.missions || v !== VO.missions), ...LINES(c), ...(c.cfg.events !== false ? EVENT_LINES : [])]);
    S.phase = 'conquest';
    log(rematch ? `Rematch ${(c.seriesN || 0) + 1}: same sides, a new deal.` : 'The land is dealt.');
    if (!rematch) c.series = null, c.seriesN = 0;
    if (rematch) { loop(); return afterIntro(); } // everyone already knows how to play
    fx.sound('q'); ctx.changed(); ctx.render(); loop();
  }
  const afterIntro = () => C().missions ? beginMissions() : beginDeploy();
  function beginMissions() {
    const c = C(); c.phase = 'missions'; c.misAt = Date.now(); c.deadline = 0; c.rdy = {};
    log('Secret missions are dealt. Check your phone!');
    say(VO.missions, true);
    fx.sound('q'); ctx.changed(); ctx.render();
  }
  function beginDeploy() {
    const c = C(); c.phase = 'deploy'; c.deadline = 0; // no clock: the game starts when everyone is ready, or when the host presses Start now
    log('Everyone is placing their starting armies.');
    banner(`<small>Opening move</small><b>Place your armies</b><span>Everyone at once, on your phones</span>`, 'turn', 3000, 'turn');
    say(VO.deploy, true);
    fx.sound('q'); ctx.changed(); ctx.render();
  }
  function finishDeploy() {
    const c = C();
    for (const f of alive(c)) autoPlace(f.id, c.deploy[f.id] || 0);
    c.deploy = {}; c.placed = {}; c.ready = {};
    c.order = shuffle(alive(c).map(f => f.id)); c.cur = 0; c.round = 1;
    log('Deployment done. Let the conquest begin!');
    say('All armies placed. Let the conquest begin!', true);
    c.heroes = {}; if (c.cfg.hero !== false) for (const f of alive(c)) c.heroes[f.id] = 1;
    if (c.cfg.capitals !== false) {
      // each side's capital: its strongest territory
      c.caps = {}; for (const f of alive(c)) { const best = ownedBy(c, f.id).sort((a, b) => c.arm[b] - c.arm[a])[0]; if (best) { c.caps[f.id] = best; c.arm[best] += 3; } }
      log(`Capitals, each with 3 extra armies on its walls: ${alive(c).filter(f => c.caps[f.id]).map(f => `${f.name} in ${TERR[c.caps[f.id]].name}`).join(', ')}`);
    }
    newRound();
    beginTurn();
  }
  function autoPlace(fid, n) {
    const c = C(), front = ownedBy(c, fid).filter(id => TERR[id].adj.some(o => c.own[o] !== fid));
    const spots = front.length ? front : ownedBy(c, fid);
    for (let i = 0; i < n && spots.length; i++) c.arm[spots[i % spots.length]]++;
  }

  // ---------- turns ----------
  // a new round: draw its event, let old truces run out
  // a new round: on the 3D table the camera sweeps over the lands of the side in the lead
  function flyOver() {
    const c = C(); if (fastPlay || c.cfg.tour === false || !B3 || !use3d(c) || c.phase !== 'turn') return;
    const lead = alive(c).sort((a, b) => stars(c, b.id) - stars(c, a.id))[0]; if (!lead) return;
    setTimeout(() => B3?.tour?.(ownedBy(c, lead.id), `<small>Round ${c.round}</small><b style="color:${lead.color}">${esc(lead.name)}</b><span>leads with ${stars(c, lead.id)} stars</span>`), 400);
  }
  function newRound() {
    const c = C();
    const ended = (c.truces || []).filter(t => c.round >= t.until);
    if (ended.length) { c.truces = c.truces.filter(t => c.round < t.until); ended.forEach(t => log(`The truce between ${fac(t.a).name} and ${fac(t.b).name} has ended.`)); }
    if (c.cfg.events === false) { c.event = null; return; }
    c.event = drawEvent(c.event, c.rnd || Math.random); c.evNew = true;
    log(`Round ${c.round}: ${eventText(c.event)}`);
  }
  // one frame of the midnight replay: who owns what
  const frame = () => { const c = C(); (c.hist ||= []).push({ r: c.round, o: IDS.map(id => Math.max(0, c.factions.findIndex(f => f.id === c.own[id]))).join('') }); if (c.hist.length > 400) c.hist.splice(1, 1); };
  function beginTurn() {
    const c = C(), fid = c.order[c.cur], inc = income(c, fid);
    const extra = [];
    if (c.event?.id === 'harvest') extra.push(['harvest', 2]);
    if (c.caps?.[fid] && c.own[c.caps[fid]] === fid) extra.push(['capital', 2]);
    const total = inc.total + extra.reduce((s, x) => s + x[1], 0);
    Object.assign(c, { phase: 'turn', step: 'reinforce', placed: { [fid]: {} }, pool: total, conquered: false, pending: null, sel: null, paused: 0, deadline: c.cfg.turn ? Date.now() + c.cfg.turn * 1000 : 0 });
    log(`${fac(fid).name}'s turn: +${total} armies${inc.realms.length ? ` (bonus for ${inc.realms.map(k => REALMS[k].name).join(', ')})` : ''}${extra.map(([k, n]) => ` +${n} ${k}`).join('')}`);
    frame();
    const f = fac(fid), E = c.evNew && c.event ? EVENTS[c.event.id] : null; c.evNew = false;
    const showTurn = () => banner(`<small>Round ${c.round}${c.cfg.rounds ? ` of ${c.cfg.rounds}` : ''}</small><b style="color:${f.color}">${esc(f.name)}'s turn</b><span>${total} new armies to place, then attack</span>`, 'turn', 2800, 'turn');
    if (E) { document.querySelectorAll('.cq-banner').forEach(x => x.remove()); banner(`<small>Round ${c.round} · Event</small><span class="evic">${ic(E.ic)}</span><b>${esc(E.name)}</b><span>${esc(eventText(c.event))}</span>`, 'turn event', 4200, 'event'); fx.sound('event'); setTimeout(() => C().phase === 'turn' && C().order[C().cur] === fid && showTurn(), 4300); }
    else showTurn();
    hurried = ''; cam.key = ''; cam.to = null; glide(null);
    say([E ? eventText(c.event) : '', turnLine(f.name), (c.cards[fid] || []).length >= MAX_CARDS ? VO.trade : teach() ? VO.place : ''].filter(Boolean), true);
    fx.sound('turn'); ctx.changed(); ctx.render();
  }
  function endTurn() {
    const c = C(), fid = c.order[c.cur];
    if (!fac(fid).out && checkMission(fid)) return;
    if (c.conquered && !fac(fid).out) { const k = ['moon', 'star', 'sun'][Math.floor(Math.random() * 3)]; (c.cards[fid] ||= []).push(k); }
    let next = c.cur; const old = c.cur;
    do { next = (next + 1) % c.order.length; } while (fac(c.order[next]).out && next !== c.cur);
    if (next <= c.cur) c.round++;
    c.cur = next;
    if (c.cfg.rounds && c.round > c.cfg.rounds) return endGame('time');
    if (next <= old) newRound();
    beginTurn();
    if (next <= old) flyOver();
  }
  // finished your secret mission? You win on the spot (checked on your own turn)
  function checkMission(fid) {
    const c = C(); if (!c.missions || c.phase !== 'turn' || !missionDone(c, fid)) return false;
    const m = missionOf(c.missions[fid]), f = fac(fid);
    log(`${f.name} completed their secret mission: ${m.title}!`);
    banner(`<small>Secret mission complete</small><b style="color:${f.color}">${esc(f.name)}</b><span>${esc(m.title)}: ${esc(mText(fid))}</span>`, 'turn mission', 5200, 'turn');
    endGame('mission', fid); return true;
  }
  const sideCount = () => C().factions.filter(f => f.id !== NEUTRAL).length;
  const mText = fid => { const d = C().missions?.[fid], m = missionOf(d); return m ? missionText(m, { sides: sideCount(), targetName: fac(d.target)?.name }) : ''; };
  function endGame(why, champ) {
    const c = C(), rank = alive(c).map(f => ({ id: f.id, stars: stars(c, f.id), armies: armiesOf(c, f.id), terr: ownedBy(c, f.id).length })).sort((a, b) => b.stars - a.stars || b.armies - a.armies);
    if (champ) rank.sort((a, b) => (b.id === champ) - (a.id === champ));
    const missions = c.missions ? c.factions.filter(f => c.missions[f.id]).map(f => ({ fid: f.id, title: missionOf(c.missions[f.id]).title, text: mText(f.id), done: f.id === champ })) : null;
    // allies: a truce still standing through the final round shares the win
    const allies = why === 'time' && c.cfg.truces !== false ? (c.truces || []).filter(t => t.until > (c.cfg.rounds || c.round) && (t.a === rank[0].id || t.b === rank[0].id)).map(t => t.a === rank[0].id ? t.b : t.a).filter(id => fac(id) && !fac(id).out) : [];
    Object.assign(c, { phase: 'end', end: { why, winner: rank[0].id, allies, rank, missions, daily: c.daily }, deadline: 0, step: null, sel: null });
    // a running tally across rematches, by side name (sides stay the same in a rematch)
    c.series ||= {}; c.seriesN = (c.seriesN || 0) + 1;
    [rank[0].id, ...allies].forEach(id => { const n = fac(id)?.name; if (n) c.series[n] = (c.series[n] || 0) + 1; });
    log(allies.length ? `${[rank[0].id, ...allies].map(id => fac(id).name).join(' and ')} win together, allies to the end!` : `${fac(rank[0].id).name} wins!`);
    say(allies.length ? ['Allies to the end!', 'They win together!'] : why === 'mission' ? ['A secret mission is complete!', winLine(fac(rank[0].id).name)] : winLine(fac(rank[0].id).name), true);
    fx.sound('win'); fx.confetti(6000); glide(null);
    ctx.changed(); ctx.render();
  }

  // ---------- actions ----------
  function place(fid, id, n) {
    const c = C();
    if (c.own[id] !== fid || !(n > 0)) return false;
    const mark = k => { const P = (c.placed ||= {})[fid] ||= {}; P[id] = (P[id] || 0) + k; };
    if (c.phase === 'deploy') { if (c.ready?.[fid]) return false; n = Math.min(n, c.deploy[fid] || 0); if (!n) return false; c.deploy[fid] -= n; c.arm[id] += n; mark(n); fx.sound('place'); return true; }
    if (c.step !== 'reinforce' || (c.cards[fid] || []).length >= MAX_CARDS) return false;
    n = Math.min(n, c.pool); if (!n) return false;
    c.pool -= n; c.arm[id] += n; mark(n); fx.sound('place');
    return true;
  }
  // take back armies placed this phase (until you press Done)
  function unplace(fid, id, n) {
    const c = C(), P = c.placed?.[fid] || {}; n = Math.min(n || 1, P[id] || 0);
    if (!n) return false;
    if (c.phase === 'deploy') { if (c.ready?.[fid]) return false; c.deploy[fid] += n; }
    else if (c.step === 'reinforce') c.pool += n; else return false;
    P[id] -= n; c.arm[id] -= n; fx.sound('unplace'); return true;
  }
  function placeDone(fid) {
    const c = C();
    if (c.phase === 'deploy') {
      if (c.deploy[fid] || c.ready[fid]) return false;
      c.ready[fid] = true;
      if (alive(c).every(f => c.ready[f.id])) setTimeout(() => C().phase === 'deploy' && finishDeploy(), 700);
      return true;
    }
    if (c.step !== 'reinforce' || c.pool) return false;
    const P = c.placed?.[fid] || {}, list = Object.entries(P).filter(([, n]) => n > 0).map(([id, n]) => `+${n} ${TERR[id].name}`);
    if (list.length) log(c.cfg.fog ? `${fac(fid).name} placed ${Object.values(P).reduce((a, b) => a + Math.max(0, b), 0)} armies somewhere in the fog` : `${fac(fid).name} placed ${list.join(', ')}`);
    const spoken = Object.entries(P).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).map(([id, n]) => `${n} in ${TERR[id].name}`);
    c.step = 'attack'; c.placed = {}; if (checkMission(fid)) return true;
    if (teach()) say(VO.attack); return true;
  }
  function trade(fid) {
    const c = C(), hand = c.cards[fid] || [], set = bestSet(hand);
    if (c.step !== 'reinforce' || !set) return false;
    c.cards[fid] = hand.filter((_, i) => !set.idx.includes(i));
    c.pool += set.value;
    log(`${fac(fid).name} traded cards for ${set.value} armies`);
    fx.sound('card'); return true;
  }
  // Dice duel: on a single Roll against people (not bots), the defenders throw their own dice from their phones.
  // The attacker's tap on Roll is their throw. If the defenders don't tap in time, the dice roll for them.
  const DUEL_MS = 7000; let duelK = 0, duelT = 0;
  const humanSide = id => { const f = fac(id); return !!f && id !== NEUTRAL && !f.out && f.members.some(m => !String(m).startsWith('bot')); };
  function resolveDuel(k) {
    const c = C(), d = c.duel; if (!d || d.k !== k) return;
    c.duel = null; clearTimeout(duelT); document.querySelectorAll('.cq-banner[data-k="duel"]').forEach(x => x.remove());
    const left = d.until - Date.now(); if (c.deadline && !c.paused && left > 0) c.deadline -= left;
    if (c.phase === 'turn' && c.order[c.cur] === d.fid && c.step === 'attack') attack(d.fid, d.from, d.to, false, true, d.hero);
    ctx.changed(); ctx.render();
  }
  function attack(fid, from, to, blitz, go, hero) {
    const c = C(); if (c.step !== 'attack' || !canAttack(c, fid, from, to)) return false;
    if (!fastPlay && battleBusy() && Date.now() < (c.busyUntil || 0)) return false; // one battle scene at a time
    if (c.duel) return false;
    if (false) { // the dice duel was taken out: dice always roll at once
      const k = ++duelK, D = fac(c.own[to]);
      c.duel = { k, fid, from, to, def: c.own[to], until: Date.now() + DUEL_MS, hero: !!hero };
      if (c.deadline && !c.paused) c.deadline += DUEL_MS;
      clearTimeout(duelT); duelT = setTimeout(() => resolveDuel(k), DUEL_MS);
      banner(`<small>Dice duel</small><span class="evic">${ic('hand')}</span><b style="color:${D.color}">${esc(D.name)}</b><span>${esc(TERR[from].name)} attacks ${esc(TERR[to].name)}. Tap your phone to roll your defence!</span><i class="duelbar" style="--ms:${DUEL_MS}ms"></i>`, 'turn duel', DUEL_MS, 'duel');
      fx.sound('nudge'); say(VO.defroll);
      return true;
    }
    const snap = { own: { ...c.own }, arm: { ...c.arm }, look: c.cfg.look };
    const tr = truceOf(c, fid, c.own[to]);
    if (tr) {
      c.truces = c.truces.filter(t => t !== tr);
      const hand = c.cards[fid] || [], lost = hand.length ? hand.splice(Math.floor(Math.random() * hand.length), 1)[0] : null;
      const B = fac(c.own[to]);
      log(`${fac(fid).name} broke the truce with ${B.name}${lost ? ' and lost a card' : ''}!`);
      banner(`<small>Truce broken</small><span class="evic">${ic('handshake')}</span><b style="color:${color(fid)}">${esc(fac(fid).name)}</b><span>attacks ${esc(B.name)} after promising peace${lost ? ', and loses a card' : ''}</span>`, 'turn broken', 2600, 'truce');
      fx.sound('broken'); say('A truce has been broken!', true);
    }
    const def = c.own[to], an = c.arm[from] - 1, dn = c.arm[to]; let r, al = 0, dl = 0, rolls = 0;
    const withHero = !!hero && c.cfg.hero !== false && c.heroes?.[fid] === 1; let hr = null;
    if (withHero) { c.heroes[fid] = 0; log(`${fac(fid).name} calls its hero into the attack on ${TERR[to].name}!`); if (!fastPlay) { say(VO.hero, true); fx.sound('capital'); } }
    do { r = roll(c, from, to, Math.random, withHero); hr ||= r.hr; al += r.al; dl += r.dl; rolls++; } while (blitz && c.arm[to] > 0 && c.arm[from] >= 2);
    const won = c.arm[to] === 0, by = ctx.S().players[actor]?.name || '';
    const newPair = c.last?.from !== from || c.last?.to !== to || c.last?.att !== fid;
    const cry = c.cries?.[fid]; const ck = c.round + ':' + fid + ':' + to;
    if (cry != null && CRIES[cry] && newPair && c.cried?.[fid] !== ck && !fastPlay) { (c.cried ||= {})[fid] = ck; say(CRIES[cry], true); }
    c.last = { from, to, att: fid, def, ad: r.ad, dd: r.dd, al, dl, won, an, dn, rolls, hero: withHero, hr, by: fac(fid).members.length > 1 ? by : '', k: ++c.k };
    if (!c.big || al + dl > c.big.score) c.big = { score: al + dl, L: { ...c.last }, snap, round: c.round };
    c.sel = { from, to };
    const A = fac(fid).name, D = fac(def)?.name || 'the defenders';
    const cine = fastPlay || c.cfg.battles === 'off' ? 0 : playBattle(c.last, snap, fac, color, () => { c.busyUntil = 0; ctx.changed(); }, c.cfg.battles === 'short', stage3d);
    if (cine) { c.last.cine = cine; c.busyUntil = Date.now() + cine; if (c.deadline && !c.paused) c.deadline += cine; }
    else banner(battleHTML(c.last, fac), 'dicepop ' + (won ? 'won' : ''), 4200, 'dice');
    if (won) {
      c.own[to] = fid; c.conquered = true;
      const min = r.ad.length, max = c.arm[from] - 1;
      log(`${A} attacked ${TERR[to].name} from ${TERR[from].name} and captured it (lost ${al}, ${D} lost ${dl})`);
      const capLine = `${TERR[to].name} falls!`;
      const realm = TERR[to].realm;
      if (realmIds(realm).every(id => c.own[id] === fid)) { log(`${A} now holds all of ${REALMS[realm].name}: +${REALMS[realm].bonus} armies every turn`); setTimeout(() => { banner(`<small>Region conquered</small><b style="color:${color(fid)}">${esc(REALMS[realm].name)}</b><span>${esc(A)} gets +${REALMS[realm].bonus} armies every turn</span>`, 'turn', 3000, 'turn'); say(`${REALMS[realm].name} conquered!`); }, 2600); }
      const whole = realmIds(realm).every(id => c.own[id] === fid);
      setTimeout(() => { fx.sound('capture'); if (whole) setTimeout(() => fx.sound('hold'), 700); }, cine ? cine - 900 : 0);
      if (c.caps?.[def] === to) {
        delete c.caps[def]; (c.cards[fid] ||= []).push(['moon', 'star', 'sun'][Math.floor(Math.random() * 3)]);
        log(`${A} captured ${D}'s capital, ${TERR[to].name}, and wins a card!`);
        setTimeout(() => { banner(`<small>Capital falls</small><span class="evic">${ic('crown')}</span><b style="color:${color(fid)}">${esc(TERR[to].name)}</b><span>${esc(A)} takes the capital of ${esc(D)} and wins a card</span>`, 'turn capital', 3400, 'cap'); fx.sound('capital'); say(`${TERR[to].name}, a capital city, has fallen!`, true); }, cine ? cine + 200 : 300);
      }
      frame();
      if (!ownedBy(c, def).length && def !== NEUTRAL) knockOut(def, fid);
      if (alive(c).length <= 1) { moveIn(from, to, max); endGame('rule'); return true; }
      if (min >= max) { moveIn(from, to, max); say(capLine); if (checkMission(fid)) return true; } else { c.pending = { from, to, min, max }; c.step = 'move'; say([capLine, teach() ? VO.movein : ''].filter(Boolean)); }
    } else { log(`${A} attacked ${TERR[to].name} from ${TERR[from].name}: lost ${al}, ${D} lost ${dl}`); fx.sound(al > dl ? 'wrong' : 'tick2'); }
    return true;
  }
  function moveIn(from, to, n) { const c = C(); c.arm[from] -= n; c.arm[to] += n; c.pending = null; c.step = 'attack'; }
  function knockOut(loser, winner) {
    setTimeout(() => fx.sound('out'), 2700);
    const c = C(), L = fac(loser), W = fac(winner);
    L.out = true; Object.values(c.missions || {}).forEach(d => { if (d.target === loser && !d.by) d.by = winner; });
    W.members.push(...L.members.filter(m => !W.members.includes(m)));
    (c.cards[winner] ||= []).push(...(c.cards[loser] || [])); c.cards[loser] = [];
    log(`${L.name} is knocked out and joins ${W.name}!`);
    setTimeout(() => { banner(`<small>Knocked out</small><b style="color:${L.color}">${esc(L.name)}</b><span>They now play with ${esc(W.name)}</span>`, 'turn', 3200, 'turn'); say(outLine(L.name)); }, 2700);
    fx.burst();
  }
  function fortify(fid, from, to, n) {
    const c = C(); if (c.step !== 'fortify' && c.step !== 'attack') return false;
    if (!reach(c, fid, from).includes(to)) return false;
    n = Math.max(1, Math.min(n | 0, c.arm[from] - 1)); if (c.arm[from] < 2) return false;
    c.arm[from] -= n; c.arm[to] += n;
    log(`${fac(fid).name} moved ${n} from ${TERR[from].name} to ${TERR[to].name}`);
    fx.sound('march'); endTurn(); return true;
  }
  function timeUp() {
    const c = C();
    if (c.phase === 'intro') return afterIntro();
    if (c.phase === 'missions') return beginDeploy();
    if (c.phase === 'deploy') return finishDeploy();
    if (c.phase !== 'turn') return;
    const fid = c.order[c.cur];
    if (c.step === 'reinforce') { while ((c.cards[fid] || []).length >= MAX_CARDS) trade(fid); autoPlace(fid, c.pool); c.pool = 0; }
    if (c.step === 'move' && c.pending) moveIn(c.pending.from, c.pending.to, c.pending.max);
    log(`Time! ${fac(fid).name}'s turn ends.`);
    say('Time is up.');
    endTurn();
  }

  // ---------- messages from phones ----------
  let actor = '';
  function onMsg(pid, m) {
    const c = C(); if (ctx.S().phase !== 'conquest') return;
    const fid = fidOf(pid); if (!fid) return;
    if (m.t === 'cdefroll') { const d = c.duel; if (d && d.def === fid) { fx.sound('place'); resolveDuel(d.k); } return; }
    if (m.t === 'cready' && (c.phase === 'intro' || c.phase === 'missions')) { (c.rdy ||= {})[pid] = 1; if (allRead()) { c.phase === 'intro' ? afterIntro() : beginDeploy(); } else { ctx.changed(); ctx.render(); } return; }
    actor = pid;
    if (act(fid, m)) { ctx.changed(); ctx.render(); }
    actor = '';
  }
  // cheer meter: players outside a battle tap to cheer a side; the crowd gets louder and a meter fills on the TV.
  // It only cheers, it never changes the dice.
  const cheerGap = {};
  function cheer(pid, fid, side) {
    const c = C(), L = c.last; if (!L || !(c.busyUntil > Date.now()) || (side !== 'a' && side !== 'd')) return;
    if (fid === L.att || fid === L.def) return; // the two sides in the fight can't cheer themselves
    const now = Date.now(); if (now - (cheerGap[pid] || 0) < 220) return; cheerGap[pid] = now;
    if (!c.cheer || c.cheer.k !== L.k) c.cheer = { k: L.k, a: 0, d: 0 };
    c.cheer[side]++;
    const tot = c.cheer.a + c.cheer.d; fx.sound('cheer', tot);
    drawCheer(c.cheer, 6);
  }
  function drawCheer(ch, tries) {
    const ov = document.querySelector('.cqx'); if (!ov) { if (tries > 0) setTimeout(() => { if (C().cheer === ch) drawCheer(ch, tries - 1); }, 400); return; }
    const c = { cheer: ch };
    let m = ov.querySelector('.cqx-cheer'); if (!m) { ov.insertAdjacentHTML('beforeend', '<div class="cqx-cheer"><span class="lb">Crowd</span><div class="bar"><i class="a"></i><i class="d"></i></div></div>'); m = ov.querySelector('.cqx-cheer'); }
    m.querySelector('.a').style.flexGrow = String(c.cheer.a + .001); m.querySelector('.d').style.flexGrow = String(c.cheer.d + .001);
    m.classList.remove('pulse'); void m.offsetWidth; m.classList.add('pulse');
  }
  // the how-to and mission screens wait for people to read: they move on when every player taps Ready, or the host taps Next
  const humans = () => C().factions.flatMap(f => f.out ? [] : f.members).filter(id => !String(id).startsWith('bot'));
  const allRead = () => { const h = humans(), r = C().rdy || {}; return h.length > 0 && h.every(id => r[id]); };
  const readyLine = c => { const h = humans(), n = h.filter(id => (c.rdy || {})[id]).length; return h.length ? `<p class="cq-rdy">${ic('check')}<b>${n} of ${h.length}</b> ready</p>` : ''; };
  function act(fid, m) {
    const c = C();
    if (c.phase === 'intro' || c.phase === 'missions') return false;
    if (c.phase === 'deploy') { if (m.t === 'cplace') return place(fid, m.id, +m.n || 1); if (m.t === 'cunplace') return unplace(fid, m.id, +m.n || 1); if (m.t === 'cdone') return placeDone(fid); return false; }
    if (c.phase === 'turn' && c.cfg.truces !== false && (m.t === 'ctruce' || m.t === 'ctruceok')) return truceMsg(fid, m);
    if (m.t === 'ccry') { const i = +m.i; if (!(i >= 0 && i < CRIES.length)) return false; (c.cries ||= {})[fid] = i; return true; }
    if (m.t === 'cspy') return spyOn(fid, m.on);
    if (c.phase !== 'turn' || c.order[c.cur] !== fid || c.paused) return false;
    if (m.t === 'csel') { c.sel = { from: TERR[m.from] ? m.from : null, to: TERR[m.to] ? m.to : null }; return true; }
    if (m.t === 'cplace') return place(fid, m.id, +m.n || 1);
    if (m.t === 'cunplace') return unplace(fid, m.id, +m.n || 1);
    if (m.t === 'cdone') return placeDone(fid);
    if (m.t === 'ctrade') return trade(fid);
    if (m.t === 'cattack') return attack(fid, m.from, m.to, !!m.blitz, false, !!m.hero);
    if (m.t === 'cmove' && c.step === 'move' && c.pending) { const p = c.pending, n = Math.max(p.min, Math.min(p.max, +m.n | 0)); moveIn(p.from, p.to, n); checkMission(fid); return true; }
    if (m.t === 'cendatk' && c.step === 'attack') { c.step = 'fortify'; c.sel = null; if (teach()) say(VO.fortify); return true; }
    if (m.t === 'cfort') return fortify(fid, m.from, m.to, +m.n);
    if (m.t === 'cend' && (c.step === 'attack' || c.step === 'fortify')) { endTurn(); return false; }
    return false;
  }
  // spy: spend a card on your turn to see a rival's secret mission, and their armies through the fog
  function spyOn(fid, on) {
    const c = C(), T = fac(on), hand = c.cards[fid] || [];
    if (c.phase !== 'turn' || c.order[c.cur] !== fid || !T || T.out || on === fid || on === NEUTRAL || !hand.length) return false;
    if (c.spy && c.spy.by === fid && c.spy.round === c.round) return false; // one spy per turn
    hand.splice(Math.floor(Math.random() * hand.length), 1);
    c.spy = { by: fid, on, round: c.round };
    log(`${fac(fid).name} sent a spy into ${T.name}'s camp.`);
    banner(`<small>Spy</small><span class="evic">${ic('eye')}</span><b style="color:${color(fid)}">${esc(fac(fid).name)}</b><span>slips a spy into ${esc(T.name)}'s camp</span>`, 'turn spy', 2600, 'spy');
    fx.sound('card'); say('A spy slips behind enemy lines.');
    sentMisReset(); return true;
  }
  function truceMsg(fid, m) {
    const c = C(), now = Date.now(); c.offers = (c.offers || []).filter(o => now - o.t < 45000);
    if (m.t === 'ctruce') {
      const to = m.to, F = fac(to);
      if (!F || F.out || to === fid || to === NEUTRAL || truceOf(c, fid, to) || c.offers.some(o => (o.from === fid && o.to === to) || (o.from === to && o.to === fid))) return false;
      c.offers.push({ from: fid, to, t: now }); log(`${fac(fid).name} offers ${F.name} a truce for 2 rounds.`); fx.sound('card'); return true;
    }
    const o = c.offers.find(x => x.from === m.from && x.to === fid); if (!o) return false;
    c.offers = c.offers.filter(x => x !== o);
    if (!m.yes) { log(`${fac(fid).name} turned down a truce with ${fac(o.from).name}.`); return true; }
    (c.truces ||= []).push({ a: o.from, b: fid, until: c.round + 2 });
    const A = fac(o.from), B = fac(fid);
    log(`Truce: ${A.name} and ${B.name} won't attack each other until round ${c.round + 2}.`);
    banner(`<small>Truce</small><span class="evic">${ic('handshake')}</span><b><span style="color:${A.color}">${esc(A.name)}</span> &amp; <span style="color:${B.color}">${esc(B.name)}</span></b><span>No attacks between them until round ${c.round + 2}. Breaking it costs a card.</span>`, 'turn truce', 3200, 'truce');
    fx.sound('truce'); say('A truce is agreed. No attacks between them for two rounds.'); return true;
  }
  // someone went home: their side plays on with whoever is left on it, and a side with nobody left is played by the computer
  let seatT = 0;
  function leave(pid) { for (const f of C().factions || []) if (f.members.includes(pid)) { f.members = f.members.filter(x => x !== pid); (f.away ||= []).push(pid); } ctx.changed(); ctx.render(); emptySeat(); }
  function rejoin(pid) { for (const f of C().factions || []) if (f.away?.includes(pid)) { f.away = f.away.filter(x => x !== pid); if (!f.out) f.members.push(pid); } }
  function emptySeat() {
    clearInterval(seatT); seatT = setInterval(() => {
      const c = C(); if (ctx.S().phase !== 'conquest') return clearInterval(seatT);
      const f = c.phase === 'turn' && !c.paused && fac(c.order[c.cur]); if (f && f.id !== NEUTRAL && !f.members.length && f.away?.length) autoTurn();
    }, 2500);
  }
  // the host can play a seat whose players all left (Skip button makes the AI finish the turn)
  function autoTurn() {
    const c = C(); if (c.phase !== 'turn') return;
    const fid = c.order[c.cur];
    skipBattle(); fastPlay = true;
    try { for (let i = 0; i < 200 && C().phase === 'turn' && C().order[C().cur] === fid; i++) { const m = botMove(C(), fid); if (!m) break; act(fid, m); } } finally { fastPlay = false; }
    ctx.changed(); ctx.render();
  }

  // ---------- secret missions, one private message per player ----------
  const sentMis = {}; const sentMisReset = () => { for (const k in sentMis) delete sentMis[k]; };
  function pushPrivate() {
    const c = C(), net = ctx.net?.(); if (ctx.S().phase !== 'conquest' || !net || !c.missions || c.phase === 'setup') return;
    for (const f of c.factions) {
      const d = c.missions[f.id], m = missionOf(d); if (f.out || !m) continue;
      const sp = c.spy && c.spy.by === f.id && c.spy.round === c.round && c.phase === 'turn' && c.order[c.cur] === f.id ? c.spy : null;
      const spyRep = sp ? { on: sp.on, name: fac(sp.on)?.name, title: missionOf(c.missions?.[sp.on])?.title || '', text: c.missions?.[sp.on] ? mText(sp.on) : 'They have no secret mission.' } : null;
      const card = hide({ fid: f.id, title: m.title, ic: m.ic, text: mText(f.id), prog: missionProgress(c, f.id), spots: missionSpots(c, f.id), spy: spyRep });
      for (const pid of f.members) { const o = sentMis[pid]; if (o && o.d === card && Date.now() - o.t < 8000) continue; sentMis[pid] = { d: card, t: Date.now() }; net.send({ t: 'cpriv', to: pid, d: card }); }
    }
  }

  // ---------- state for phones ----------
  function pub() {
    const c = C(); if (ctx.S().phase !== 'conquest') return { phase: 'setup', cfg: c.cfg };
    const now = Date.now();
    return { duel: c.duel || null, show: c.show && c.phase === 'intro' ? { ...c.show, n: showScenes(c).length } : null, rdy: c.rdy, cries: c.cries, spy: c.spy, daily: c.daily, event: c.event, truces: (c.truces || []).filter(t => c.round < t.until), offers: (c.offers || []).filter(o => now - o.t < 45000), caps: c.caps, heroes: c.heroes, phase: c.phase, cfg: c.cfg, factions: c.factions, own: c.own, arm: c.arm, order: c.order, cur: c.cur, round: c.round, step: c.step, pool: c.pool, cards: c.cards, pending: c.pending, last: c.last, busy: Math.max(0, (c.busyUntil || 0) - Date.now()), sel: c.sel, log: c.log, deploy: c.deploy, placed: c.placed, ready: c.ready, end: c.end, paused: !!c.paused, conquered: c.conquered, missionsOn: !!c.missions, leftMs: leftMs() };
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
      const tb = $('#cqtbt'), bar = $('#cqtbar'); if (tb) { tb.textContent = fmtT(left); tb.classList.toggle('hurry', left < 10000); }
      if (bar && c.cfg.turn) bar.style.width = Math.max(0, Math.min(100, left / (c.cfg.turn * 1000) * 100)) + '%';
      const sec = Math.ceil(left / 1000); if (c.phase === 'turn' && (sec === 10 || (sec <= 5 && sec > 0)) && sec !== beeped) { beeped = sec; fx.sound('hurry'); }
      const hk = c.phase + c.round + ':' + c.cur;
      if (left < 15500 && left > 13000 && hurried !== hk && (c.phase === 'turn' || c.phase === 'deploy')) { hurried = hk; say(VO.hurry); }
      if (left <= 0) timeUp();
    }, 300);
  }
  const fmtT = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

  // ---------- TV ----------
  // ---------- midnight replay: the whole game as a time-lapse, then the biggest battle again ----------
  let replaying = false, repT = 0;
  function replay() {
    const c = C(); if (c.phase !== 'end' || replaying || !(c.hist || []).length) return;
    if (B3 && use3d(c)) { flat2d = true; render(); }
    replaying = true; c.end.replayed = true; cam.manualUntil = 0; glide(null);
    const frames = [...c.hist, { r: c.round, o: IDS.map(id => Math.max(0, c.factions.findIndex(f => f.id === c.own[id]))).join('') }];
    const dt = Math.max(90, Math.min(650, 24000 / frames.length));
    const board = $('.cq-board'); board?.insertAdjacentHTML('beforeend', `<div class="cq-replay"><span class="evic">${ic('film')}</span><b>Midnight replay</b><span id="cqrr">Round 1</span><button class="btn small ghost" id="cqrskip">Skip</button></div>`);
    const stop = () => { clearTimeout(repT); replaying = false; flat2d = false; render(); };
    $('#cqrskip') && ($('#cqrskip').onclick = () => { skipBattle(); stop(); });
    let i = 0;
    const step = () => {
      if (C().phase !== 'end') { replaying = false; return; }
      const f = frames[i], svg = $('.cq-board .cq-map');
      if (svg) { svg.classList.add('replay'); svg.querySelectorAll('.cq-t').forEach(p => { const fi = +f.o[IDS.indexOf(p.dataset.t)]; p.style.setProperty('--fc', color(c.factions[fi]?.id)); }); }
      const r = $('#cqrr'); if (r) r.textContent = `Round ${f.r}`;
      if (i % 3 === 0) fx.sound('place');
      if (++i < frames.length) { repT = setTimeout(step, dt); return; }
      const B = c.big;
      if (!B) return void (repT = setTimeout(stop, 1500));
      repT = setTimeout(() => {
        banner(`<small>Biggest battle of the night</small><span class="evic">${ic('swords')}</span><b>${esc(TERR[B.L.from].name)} → ${esc(TERR[B.L.to].name)}</b><span>Round ${B.round} · ${B.L.al + B.L.dl} armies fell</span>`, 'turn', 2600, 'replay');
        setTimeout(() => { if (C().phase !== 'end') return; const ms = playBattle(B.L, B.snap, fac, color, stop, false); if (!ms) stop(); }, 2700);
      }, 1200);
    };
    step();
  }
  // ---------- 3D table (TV only; phones and the replay keep the flat map) ----------
  let B3 = null, b3Loading = false, b3Failed = false, flat2d = false, b3Key = '';
  const use3d = c => !flat2d && !b3Failed && (c.cfg.board || '3d') === '3d' && can3d() && ['deploy', 'turn', 'end'].includes(c.phase);
  function ensure3d() {
    if (B3 && B3.mapKey !== MAP.key) { B3.dispose(); B3 = null; b3Key = ''; }
    if (B3 || b3Loading || b3Failed) return;
    b3Loading = true;
    const tmp = document.createElement('div'); tmp.className = 'b3d-park'; document.body.append(tmp);
    createBoard3D(tmp).then(b => { B3 = b; b3Loading = false; render(); }).catch(e => { console.error('3D board', e); b3Failed = true; b3Loading = false; tmp.remove(); render(); });
  }
  const tvWide = () => matchMedia('(min-width:1000px) and (min-height:560px)').matches;
  function b3State(c, extra = {}) {
    const fog = c.cfg.fog && c.phase !== 'end';
    return { own: c.own, arm: c.arm, color, look: c.cfg.look, caps: capMarks(c), castles: c.cfg.castles !== false, weather: wxOf(c), fog, legend: !tvWide(), ...extra };
  }
  // the regions at a glance: who holds each one, or who is closest, and the bonus it pays
  function regsHTML(c) {
    const fog = c.cfg.fog && c.phase !== 'end';
    const rows = Object.entries(REALMS).map(([k, R]) => {
      const ids = realmIds(k), n = {};
      ids.forEach(id => { const o = c.own[id]; if (o != null && o !== NEUTRAL) n[o] = (n[o] || 0) + 1; });
      const [top, cnt] = Object.entries(n).sort((a, b) => b[1] - a[1])[0] || [null, 0];
      const held = cnt === ids.length, f = top != null ? fac(top) : null;
      const who = fog ? `${ids.length} lands` : held ? `${esc(f?.name || '')} holds it` : f ? `${esc(f.name)} ${cnt} of ${ids.length}` : `${ids.length} lands`;
      return `<div class="rg${held && !fog ? ' held' : ''}" style="--rc:${R.tone};--hc:${f && !fog ? f.color : 'transparent'}"><i></i><span class="nm">${esc(R.name)}</span><span class="who"><u></u>${who}</span><b>+${R.bonus}</b></div>`;
    }).join('');
    return `<div class="cq-regs"><div class="hd">Regions · bonus armies</div>${rows}</div>`;
  }
  // the battle hook: the soldiers on the table act out the fight the overlay narrates
  const stage3d = (L, snap) => B3 && B3.el.isConnected && use3d(C()) ? B3.battle(L, b3State(C(), { own: snap.own, arm: snap.arm, hot: [L.to], arrow: { from: L.from, to: L.to, color: color(L.att) } })) : null;
  function render() {
    const S = ctx.S(), c = C(), ps = S.players;
    if (replaying && c.phase === 'end') return;
    const curF = c.phase === 'turn' ? fac(c.order[c.cur]) : null;
    const members = f => f.members.map(id => ps[id]).filter(Boolean);
    const L = c.last, fresh = L && L.k !== animK; if (L) animK = L.k;
    const hot = [c.sel?.to, c.phase === 'turn' && c.step === 'attack' && fresh ? L.from : null, fresh && L.won ? L.to : null].filter(Boolean);
    const anim = changes(c);
    const arrow = c.phase === 'turn' && c.sel?.from && c.sel?.to && c.step !== 'reinforce' && c.step !== 'fortify' ? { from: c.sel.from, to: c.sel.to, color: color(c.order[c.cur]) } : null;
    const map = mapSVG({ own: c.own, arm: c.arm, color, sel: c.sel?.from, hot, names: true, arrow, anim, figs: true, look: c.cfg.look, fog: c.cfg.fog && c.phase !== 'end' ? IDS : null, caps: capMarks(c), weather: wxOf(c), focus: curF?.id, targets: c.phase === 'turn' && c.step === 'move' && c.pending ? [c.pending.to] : [] });
    const three = use3d(c); if (three) ensure3d();
    const board3 = three && B3;
    if (c.phase === 'turn') {
      const ids = [c.sel?.from, c.sel?.to, c.step === 'move' ? c.pending?.to : null].filter(Boolean), key = [...new Set(ids)].join();
      if (key !== cam.key) {
        cam.key = key; clearTimeout(cam.back);
        setTimeout(() => board3 ? B3.focusOn(ids) : glide(ids.length ? focusVB(ids) : null), 0);
        // never sit zoomed in between plays: once a move goes quiet, show the whole map again
        if (ids.length) cam.back = setTimeout(() => { if (cam.key !== key) return; const b = B3 && B3.el.isConnected && use3d(C()); if (b) B3.focusOn([]); else glide(null); }, 6000);
      }
    } else if (cam.key) { cam.key = ''; clearTimeout(cam.back); setTimeout(() => B3 && B3.el.isConnected && use3d(C()) ? B3.focusOn([]) : glide(null), 0); }
    if (c.phase === 'intro') { const first = !c.show.started; c.show.started = true; if (first) return playScene(0); return renderIntro(c); }
    if (c.phase === 'missions') return renderMissions(c);
    let head = '';
    if (c.phase === 'deploy') {
      const left = alive(c).reduce((s, f) => s + (c.deploy[f.id] || 0), 0);
      head = `<p class="kicker">Opening move</p><h2 class="cq-h">Place armies on your phones</h2><p class="cq-coach">${coach(c)}</p><p class="muted">${left} armies still to place · ${alive(c).filter(f => c.ready?.[f.id]).length}/${alive(c).length} ready</p>`;
    } else if (c.phase === 'turn') {
      const fid = curF.id;
      head = `<p class="kicker">Round ${c.round}${c.cfg.rounds ? ` of ${c.cfg.rounds}` : ''}</p>
        <div class="cq-now" style="--fc:${curF.color}"><span class="cq-dot"></span><div><b>${esc(curF.name)}</b><small>${members(curF).map(p => `<span class="av">${avi(p.av)}</span>${esc(p.name)}`).join(' ')}</small></div></div>
        <p class="cq-coach">${coach(c, esc(curF.name), false)}</p>${twistsHTML(c)}${c.paused ? '<p class="cq-paused">Paused</p>' : ''}`;
    } else if (c.phase === 'end') {
      const w = fac(c.end.winner);
      const al = (c.end.allies || []).map(fac).filter(Boolean);
      head = `<p class="kicker">${al.length ? 'Allies to the end' : c.end.why === 'rule' ? MAP.united : c.end.why === 'mission' ? 'Secret mission complete' : 'Time is up'}</p><h2 class="cq-h win" style="--fc:${w.color}">${[w, ...al].map(f => `<span style="color:${f.color}">${esc(f.name)}</span>`).join(' &amp; ')} ${al.length ? 'win together!' : 'wins!'}</h2><p class="muted">${[w, ...al].flatMap(members).map(p => esc(p.name)).join(', ')}</p>${c.end.daily ? `<p class="cq-daily">${ic('calendar')}Daily map, ${esc(c.end.daily)}</p>` : ''}${misList(c.end.missions)}`;
      if (c.seriesN > 1 && c.series) head += `<p class="cq-series">${ic('trophy')}<span>After ${c.seriesN} games: ${Object.entries(c.series).sort((a, b) => b[1] - a[1]).map(([n, w]) => `<b>${esc(n)}</b> ${w}`).join(' · ')}</span></p>`;
    }
    const battle = L && c.phase !== 'deploy' ? `<div class="cq-battle ${fresh ? 'fresh' : ''}"><p class="small"><b style="color:${color(L.att)}">${esc(fac(L.att)?.name)}</b> ${TERR[L.from].name} → ${TERR[L.to].name} <b style="color:${color(L.def)}">${esc(fac(L.def)?.name)}</b></p>${diceHTML(L)}${L.hero && L.hr ? `<p class="small cq-herol">${ic('shield-check')}The hero rolled a ${L.hr[0]} again and got ${L.hr[1]}</p>` : ''}<p class="cq-res">${L.won ? `${TERR[L.to].name} taken!` : `Attacker lost ${L.al}, defender lost ${L.dl}`}</p></div>` : '';
    const rows = (c.phase === 'end' ? c.end.rank.map(r => fac(r.id)) : c.factions.filter(f => f.id !== NEUTRAL || ownedBy(c, NEUTRAL).length))
      .concat(c.phase === 'end' ? c.factions.filter(f => f.out) : [])
      .map(f => {
        const realms = realmsHeld(c, f.id);
        return `<div class="cq-row ${f.out ? 'out' : ''} ${curF?.id === f.id ? 'now' : ''}" style="--fc:${f.color}"><span class="cq-dot"></span><span class="nm">${esc(f.name)}${f.out ? ' <small>out</small>' : ''}${realms.length ? `<small class="rl">${realms.map(k => REALMS[k].name).join(', ')}</small>` : ''}</span><span title="Stars">${ic('star')}${stars(c, f.id)}</span><span title="Territories">${ownedBy(c, f.id).length}</span><span title="Armies">${c.cfg.fog && c.phase !== 'end' ? '?' : armiesOf(c, f.id)}</span><span title="Cards">${f.id === NEUTRAL ? '' : (c.cards[f.id] || []).length + ' cards'}</span></div>`;
      }).join('');
    let ctrls = '';
    if (c.phase === 'end') ctrls = `<button class="btn ghost" id="cqcard">${ic('share-2')}Winner picture</button>${(c.hist || []).length ? `<button class="btn ghost" id="cqreplay">${ic('film')}Replay</button>` : ''}<button class="btn ghost" id="cqlobby">Back to lobby</button><button class="btn big" data-next id="cqagain">${ic('rotate-ccw')}Rematch</button>`;
    else ctrls = `<button class="btn ghost" id="cqpause">${c.paused ? 'Resume' : 'Pause'}</button>${c.phase === 'turn' && c.deadline ? '<button class="btn ghost" id="cqplus">+30 sec</button>' : ''}${c.phase === 'turn' ? '<button class="btn ghost" id="cqskip" title="Let the computer finish this turn">Auto-play turn</button>' : '<button class="btn big" data-next id="cqgo">Start now</button>'}<button class="btn ghost" id="cqstop">End game</button>`;
    ctx.app().innerHTML = ctx.shell(`<main class="cq">
      <section class="cq-board ${curF ? 'has-bar' : ''}">${curF ? tbar(c, curF) : ''}${board3 ? '<div class="cq-b3slot"></div>' + regsHTML(c) : map}<button class="btn small ghost cq-reset" id="cqreset" ${tvZoom.vb ? '' : 'hidden'}>Show whole map</button></section>
      <aside class="cq-side">${head}${battle}<div class="cq-table"><div class="cq-row th"><span></span><span></span><span>Stars</span><span>Land</span><span>Armies</span><span></span></div>${rows}</div>
        <ul class="cq-log" aria-live="polite">${(c.log || []).slice(0, 4).map((x, i) => `<li class="${i === 0 ? 'new' : ''}">${esc(x)}</li>`).join('')}</ul></aside>
      <footer class="qfoot"><div class="row gap"><button class="btn ghost" id="cqhow2">${ic('info')}Rules</button><span class="cq-vol"><button class="btn ghost" id="cqvolb" aria-expanded="${volOpen}">${ic(fx.vol() ? 'volume-2' : 'volume-x')}Sound</button><input type="range" id="cqvol" min="0" max="1" step="0.05" value="${fx.vol()}" aria-label="Volume" ${volOpen ? '' : 'hidden'}></span>${document.fullscreenEnabled ? `<button class="btn ghost" id="cqfs">${document.fullscreenElement ? 'Exit full screen' : 'Full screen'}</button>` : ''}</div><div class="ctrls">${ctrls}</div></footer></main>`, 'tint-cq');
    $('#cqhow2').onclick = howTo;
    if (board3) {
      B3.attach($('.cq-b3slot'));
      // on a TV the map fills the screen: keep the table centred in the part the panels leave free
      if (matchMedia('(min-width:1000px) and (min-height:560px)').matches && B3.setInsets) {
        const W = innerWidth, H = innerHeight, sd = $('.cq-side')?.getBoundingClientRect(), ft = $('.qfoot')?.getBoundingClientRect(), tp = ($('.cq-tbar') || $('.topbar'))?.getBoundingClientRect();
        B3.setInsets({ l: 0, r: sd ? Math.max(0, W - sd.left + 8) : 0, t: tp ? Math.max(0, tp.bottom + 6) : 0, b: ft ? Math.max(0, H - ft.top + 4) : 0 });
      } else B3.setInsets?.({ l: 0, r: 0, t: 0, b: 0 });
      const st = b3State(c, { hot, arrow, focus: curF?.id }), k = JSON.stringify([st.own, st.arm, st.hot, st.arrow, st.focus, st.caps, st.fog, st.weather, st.castles, st.legend]);
      if (k !== b3Key) { b3Key = k; B3.update(st); }
    }
    if ($('.cq-board .cq-map')) attachZoom($('.cq-board .cq-map'), tvZoom, () => { cam.manualUntil = Date.now() + 20000; cancelAnimationFrame(cam.raf); const b = $('#cqreset'); if (b) b.hidden = !tvZoom.vb; });
    $('#cqreset').onclick = () => { cam.manualUntil = 0; cancelAnimationFrame(cam.raf); zoomBy(tvZoom, null); render(); };
    $('#cqvolb').onclick = () => { volOpen = !volOpen; $('#cqvol').hidden = !volOpen; $('#cqvolb').setAttribute('aria-expanded', volOpen); };
    $('#cqvol').oninput = e => { fx.setVol(e.target.value); $('#cqvolb').innerHTML = `${ic(fx.vol() ? 'volume-2' : 'volume-x')}Sound`; fx.sound('place'); };
    $('#cqfs') && ($('#cqfs').onclick = () => toggleFull().then(() => setTimeout(render, 150)));
    $('#cqpause') && ($('#cqpause').onclick = () => { if (c.paused) { if (c.deadline) c.deadline += Date.now() - c.paused; c.paused = 0; } else c.paused = Date.now(); ctx.changed(); render(); });
    $('#cqplus') && ($('#cqplus').onclick = () => { c.deadline += 30000; ctx.changed(); });
    $('#cqskip') && ($('#cqskip').onclick = autoTurn);
    $('#cqgo') && ($('#cqgo').onclick = () => finishDeploy());
    $('#cqstop') && ($('#cqstop').onclick = () => { if ($('#cqstop').dataset.sure) endGame('time'); else { $('#cqstop').dataset.sure = 1; $('#cqstop').textContent = 'Sure? Score now'; } });
    $('#cqlobby') && ($('#cqlobby').onclick = () => { c.series = null; c.seriesN = 0; S.phase = 'lobby'; c.phase = 'setup'; ctx.changed(); ctx.render(); });
    $('#cqagain') && ($('#cqagain').onclick = () => start(true));
    $('#cqreplay') && ($('#cqreplay').onclick = replay);
    $('#cqcard') && ($('#cqcard').onclick = async () => {
      const b = $('#cqcard'); b.disabled = true;
      try {
        const blob = await winnerCard({ ...pub(), round: c.round }, fac), url = URL.createObjectURL(blob);
        const dlg = ctx.openDialog('Winner picture', `<img class="cq-cardimg" src="${url}" alt="The final map and the winner"><p class="muted small">Everyone can also save it from their phone, on the end screen.</p><div class="row gap"><button class="btn" id="cqcarddl">${ic('download')}Save picture</button></div>`);
        $('#cqcarddl', dlg)?.addEventListener('click', () => shareCard(blob));
      } catch (e) { console.error('winner card', e); ctx.toast('Could not make the picture'); } finally { b.disabled = false; }
    });
    if (c.phase === 'end' && !c.end.replayed && (c.hist || []).length > 2 && !c.end.repAt) { c.end.repAt = 1; setTimeout(() => { const d = C(); if (d.phase === 'end' && !d.end.replayed) replay(); }, 6500); }
    loop();
  }
  function tbar(c, f) {
    const pct = c.cfg.turn && c.deadline ? Math.max(0, Math.min(100, leftMs() / (c.cfg.turn * 1000) * 100)) : 0;
    return `<div class="cq-tbar" style="--fc:${f.color}"><span class="cq-dot"></span><b>${esc(f.name)}</b><span class="muted small">Round ${c.round}${c.cfg.rounds ? ` of ${c.cfg.rounds}` : ''}</span>
      <div class="st">${['reinforce', 'attack', 'fortify'].map(s => `<span class="${c.step === s || (s === 'attack' && c.step === 'move') ? 'on' : ''}">${STEP_NAME[s]}</span>`).join('')}</div>
      <span class="tm" id="cqtbt">${c.deadline ? fmtT(leftMs()) : ''}</span>${c.cfg.turn ? `<i class="bar" id="cqtbar" style="width:${pct}%"></i>` : ''}</div>`;
  }
  // snow or sand over the region the round's event falls on
  const wxOf = c => c.phase === 'turn' && (c.event?.id === 'sand' || c.event?.id === 'snow') && c.event.realm ? { kind: c.event.id, realm: c.event.realm } : null;
  // capitals still held by the side that founded them
  const capMarks = c => { if (!c.caps) return null; const o = {}; for (const [fid, id] of Object.entries(c.caps)) if (c.own[id] === fid) o[id] = color(fid); return o; };
  function twistsHTML(c) {
    const E = c.event && EVENTS[c.event.id];
    const ev = E ? `<div class="cq-ev">${ic(E.ic)}<div><b>${esc(E.name)}</b><span>${esc(eventText(c.event))}</span></div></div>` : '';
    const tr = (c.truces || []).filter(t => c.round < t.until).map(t => `<span><b style="color:${color(t.a)}">${esc(fac(t.a).name)}</b> &amp; <b style="color:${color(t.b)}">${esc(fac(t.b).name)}</b> until round ${t.until}</span>`).join('');
    return ev + (tr ? `<div class="cq-tr">${ic('handshake')}<div>${tr}</div></div>` : '');
  }
  const misList = list => list?.length ? `<div class="cq-misend"><p class="kicker">The secret missions were</p>${list.map(x => `<p class="${x.done ? 'done' : ''}" style="--fc:${color(x.fid)}"><b>${esc(fac(x.fid)?.name || '')}</b> ${esc(x.title)}: ${esc(x.text)}${x.done ? ' ✓' : ''}</p>`).join('')}</div>` : '';
  // TV: every possible mission flips in, then one face-down card flies to each side
  function renderMissions(c) {
    const el = (Date.now() - c.misAt) / 1000, sides = c.factions.filter(f => f.id !== NEUTRAL), n = sideCount();
    const delay = t => `animation-delay:${(t - el).toFixed(2)}s`;
    const cards = MISSIONS.map((m, i) => `<div class="cq-mcard" style="${delay(.3 + i * .28)}"><span class="mi">${ic(m.ic)}</span><b>${esc(m.title)}</b><p>${esc(missionText(m, { sides: n }))}</p></div>`).join('');
    const dealT = .3 + MISSIONS.length * .28 + 1.2;
    const deal = sides.map((f, i) => `<div class="cq-dealt" style="--fc:${f.color}"><div class="cq-mback" style="${delay(dealT + i * .6)}">${ic('target')}</div><b>${esc(f.name)}</b></div>`).join('');
    ctx.app().innerHTML = ctx.shell(`<main class="cq cq-mis">
      <section><p class="kicker">Secret missions</p><h1 class="cq-h">One of these is yours</h1>
        <p class="cq-coach">Each side gets one mission, shown only on its own phones. Finish it on your turn and you win at once. If nobody does, stars decide at the end.</p>
        <div class="cq-mgrid">${cards}</div>
        <p class="kicker cq-dealhd" style="${delay(dealT - .4)}">Dealing, face down</p><div class="cq-deal">${deal}</div></section>
      <footer class="qfoot"><div class="row gap"><p class="muted">Look at your phone and keep it secret.</p>${readyLine(c)}</div><div class="ctrls"><button class="btn big" data-next id="cqmisgo">Start placing armies</button></div></footer></main>`, 'tint-cq');
    $('#cqmisgo').onclick = beginDeploy;
    loop();
  }
  // which badges/territories changed since the last frame (kept for 900ms so re-renders don't cut the animation)
  function changes(c) {
    const now = Date.now(), out = {};
    if (prev && c.phase !== 'intro') for (const id of IDS) {
      if (prev.own[id] !== c.own[id]) fxAt[id] = { k: 'cap', t: now };
      else if (prev.arm[id] !== c.arm[id]) fxAt[id] = { k: c.arm[id] > prev.arm[id] ? 'up' : 'down', t: now };
    }
    prev = { own: { ...c.own }, arm: { ...c.arm } };
    for (const [id, a] of Object.entries(fxAt)) { const age = now - a.t; if (age < (a.k === 'cap' ? 2600 : 900)) out[id] = { k: a.k, age }; else delete fxAt[id]; }
    return out;
  }
  // ---------- how-to show ----------
  const showScenes = c => showList(c.missions);
  let showT = 0, showTok = 0, showVB = null;
  // a demo move on the real map: one of the first side's lands next to an enemy
  function showDemo(c) {
    const A = c.factions.find(f => f.id !== NEUTRAL), mine = IDS.filter(id => c.own[id] === A.id);
    const from = mine.find(id => TERR[id].adj.some(n => c.own[n] !== A.id)) || mine[0];
    const to = TERR[from].adj.find(n => c.own[n] !== A.id) || TERR[from].adj[0];
    const back = TERR[from].adj.find(n => c.own[n] === A.id) || mine.find(id => id !== from);
    return { A, from, to, back, region: realmIds(MAP.demoRealm || Object.keys(REALMS)[0]) };
  }
  function sceneMap(c, sc, demo, t) {
    const own = { ...c.own }, arm = { ...c.arm }; let hot = [], arrow = null, focus = null, anim = {};
    const ac = color(demo.A.id);
    if (sc.k === 'sides') focus = null;
    if (sc.k === 'place') { hot = [demo.from]; arm[demo.from] += Math.min(3, Math.floor(t / 700)); anim[demo.from] = { k: 'add', age: 0 }; }
    if (['attack', 'dice', 'example', 'blitz'].includes(sc.k)) { arrow = { from: demo.from, to: demo.to, color: ac }; hot = [demo.to]; arm[demo.from] = Math.max(arm[demo.from], 5); }
    if (sc.k === 'capture') { arm[demo.from] = 2; if (t > 900) { own[demo.to] = demo.A.id; arm[demo.to] = 3; anim[demo.to] = { k: 'cap', age: t - 900 }; } else arrow = { from: demo.from, to: demo.to, color: ac }; }
    if (sc.k === 'move' && demo.back) { arrow = { from: demo.back, to: demo.from, color: ac }; hot = [demo.from]; }
    if (sc.k === 'region') { demo.region.forEach(id => { own[id] = demo.A.id; }); hot = demo.region; }
    if (sc.k === 'sides' || sc.k === 'win' || sc.k === 'goal' || sc.k === 'stars') focus = sc.k === 'sides' ? null : demo.A.id;
    if (sc.k === 'stars') hot = IDS.filter(id => own[id] === demo.A.id);
    return mapSVG({ own, arm, color, names: true, figs: true, look: c.cfg.look, hot, arrow, anim, focus, caps: capMarks(c) });
  }
  // camera for each scene: close on the demo move, wide for the big-picture scenes
  function sceneBox(sc, demo) {
    const pts = sc.k === 'region' ? demo.region : sc.k === 'move' && demo.back ? [demo.back, demo.from] : ['place', 'attack', 'dice', 'example', 'blitz', 'capture'].includes(sc.k) ? [demo.from, demo.to] : null;
    if (!pts) return VB;
    const xy = pts.map(id => TERR[id].at), xs = xy.map(p => p[0]), ys = xy.map(p => p[1]);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
    const w = Math.max(360, (Math.max(...xs) - Math.min(...xs)) * 2.2), h = w * VB[3] / VB[2];
    return [cx - w / 2, cy - h / 2, w, h];
  }
  function showGlide(to) {
    const svg = $('.cq-showmap svg'); if (!svg) return;
    const from = showVB || VB, t0 = performance.now(), D = 1200;
    const step = now => { const k = Math.min(1, (now - t0) / D), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2, v = from.map((a, i) => a + (to[i] - a) * e); showVB = v; const el = $('.cq-showmap svg'); if (el) el.setAttribute('viewBox', v.map(n => n.toFixed(1)).join(' ')); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  // play scene i: draw it, glide the camera, read it out, and move on when the line ends and there was time to read
  function playScene(i, solo) {
    const c = C(), list = showScenes(c); if (c.phase !== 'intro') return;
    const tok = ++showTok; clearTimeout(showT);
    c.show.i = Math.max(0, Math.min(list.length - 1, i)); if (!solo) c.show.done = false;
    const sc = list[c.show.i], t0 = Date.now(), minMs = 1800 + sc.s.split(/\s+/).length * 330;
    ctx.changed(); renderIntro(c);
    let spoke = !voiceOn(), waited = false;
    const next = () => { if (tok !== showTok || !spoke || !waited) return; if (solo || !c.show.playing) return; if (c.show.i >= list.length - 1) { c.show.done = true; c.show.playing = false; ctx.changed(); renderIntro(c); } else playScene(c.show.i + 1); };
    if (voiceOn()) speak(sc.s, { onend: () => { spoke = true; next(); } });
    showT = setTimeout(() => { waited = true; next(); }, minMs);
    // tick the map for scenes that move (armies arriving, a capture)
    if (['place', 'capture'].includes(sc.k)) { const tick = () => { if (tok !== showTok) return; const el = $('.cq-showmap'); if (el) { el.innerHTML = sceneMap(c, sc, showDemo(c), Date.now() - t0); const svg = el.querySelector('svg'); if (showVB && svg) svg.setAttribute('viewBox', showVB.map(n => n.toFixed(1)).join(' ')); } if (Date.now() - t0 < 2400) setTimeout(tick, 350); }; setTimeout(tick, 350); }
  }
  function renderIntro(c) {
    const ps = ctx.S().players, list = showScenes(c), sh = c.show || (c.show = { i: 0, playing: true, done: false, rules: false });
    const sc = list[sh.i], demo = showDemo(c);
    const sides = c.factions.filter(f => f.id !== NEUTRAL).map(f => `<b style="color:${f.color}">${esc(f.name)}</b>${f.members.length > 1 ? ` <small>(${f.members.map(id => esc(ps[id]?.name || '')).join(', ')})</small>` : ''}`).join(', ');
    const extra = sc.k === 'dice' ? `<div class="cq-showx">${diceHTML({ ad: [6, 4, 2], dd: [5, 4], al: 1, dl: 1 })}</div>`
      : sc.k === 'example' ? showExample()
      : sc.k === 'blitz' ? showBlitz()
      : sc.k === 'goal' ? showGoal(c)
      : sc.k === 'stars' ? `<div class="cq-showx"><span class="cq-bigstar">${ic('star')}</span><span class="cq-starsum">${stars(c, demo.A.id)} stars for <b style="color:${demo.A.color}">${esc(demo.A.name)}</b> right now</span></div>`
      : sc.k === 'cards' ? `<div class="cq-showx cards">${['sun', 'star', 'moon'].map(k => `<span class="cq-card ${k}">${ic(CARD[k].icon)}<small>${CARD[k].name}</small></span>`).join('')}</div>`
      : sc.k === 'mission' ? `<div class="cq-showx"><span class="cq-mback">${ic('target')}</span></div>`
      : sc.k === 'sides' ? `<p class="cq-showsides">${sides}</p>` : sc.k === 'win' ? `<div class="cq-showx"><span class="cq-bigstar">${ic('star')}</span></div>` : '';
    const dots = list.map((x, k) => `<button class="cq-sdot ${k === sh.i ? 'on' : ''} ${k < sh.i || sh.done ? 'seen' : ''}" data-scene="${k}" aria-label="${esc(x.t)}"></button>`).join('');
    const recap = sh.done ? `<div class="cq-recap"><p class="kicker">Tap any step to hear it again</p>${list.map((x, k) => `<button class="cq-rstep" data-scene="${k}"><b>${k + 1}</b>${esc(x.t)}</button>`).join('')}</div>` : '';
    const rules = sh.rules ? `<div class="cq-fullrules">${howHTML()}</div>` : '';
    ctx.app().innerHTML = ctx.shell(`<main class="cq cq-intro cq-show">
      <section class="cq-showstage"><div class="cq-showmap">${sceneMap(c, sc, demo, 0)}</div></section>
      <aside class="cq-side cq-showside">
        <p class="kicker">How to play · ${sh.i + 1} of ${list.length}</p>
        <div class="cq-scene" key="${sh.i}"><h1 class="cq-h">${esc(sc.t)}</h1><p class="cq-line">${esc(sc.s)}</p>${extra}</div>
        <div class="cq-sdots">${dots}</div>
        <div class="row gap cq-showctl"><button class="btn ghost" id="cqsback" ${sh.i ? '' : 'disabled'} aria-label="Back">${ic('skip-back')}</button><button class="btn ghost" id="cqsplay">${ic(sh.playing ? 'pause' : 'play')}${sh.playing ? 'Pause' : sh.done ? 'Watch again' : 'Play'}</button><button class="btn ghost" id="cqsnext" ${sh.i < list.length - 1 ? '' : 'disabled'} aria-label="Next">${ic('skip-forward')}</button><button class="btn ghost" id="cqsrules">${ic('list-ordered')}${sh.rules ? 'Hide full rules' : 'Full rules'}</button></div>
        ${recap}${rules}${readyLine(c)}
      </aside>
      <footer class="qfoot"><div class="row gap"><p class="muted">Know it already? Skip ahead.</p></div><div class="ctrls"><button class="btn big" data-next id="cqdeploy">${c.missions ? 'Deal secret missions' : 'Start placing armies'}</button></div></footer></main>`, 'tint');
    const svg = $('.cq-showmap svg'); if (svg && showVB) svg.setAttribute('viewBox', showVB.map(n => n.toFixed(1)).join(' '));
    showGlide(sceneBox(sc, demo));
    $('#cqdeploy').onclick = () => { showTok++; clearTimeout(showT); afterIntro(); };
    $('#cqsback').onclick = () => { sh.playing = false; playScene(sh.i - 1, true); };
    $('#cqsnext').onclick = () => { sh.playing = false; playScene(sh.i + 1, true); };
    $('#cqsplay').onclick = () => { if (sh.playing) { sh.playing = false; showTok++; clearTimeout(showT); ctx.changed(); renderIntro(c); } else { sh.playing = true; playScene(sh.done ? 0 : sh.i); } };
    $('#cqsrules').onclick = () => { sh.rules = !sh.rules; ctx.changed(); renderIntro(c); };
    $$('[data-scene]').forEach(b => b.onclick = () => { sh.playing = false; playScene(+b.dataset.scene, true); });
    loop();
  }

  // pause and resume from outside (the midnight countdown); returns true when it did pause
  function hold(on) {
    const c = C(); if (!c || (c.phase !== 'turn' && c.phase !== 'deploy')) return false;
    if (on) { if (c.paused) return false; c.paused = Date.now(); }
    else { if (!c.paused) return false; if (c.deadline) c.deadline += Date.now() - c.paused; c.paused = 0; }
    ctx.changed(); ctx.render(); return true;
  }
  function toLobby() {
    const c = C();
    clearInterval(tick); showTok++; clearTimeout(showT); clearTimeout(repT); replaying = false; clearTimeout(duelT); clearTimeout(cam.back);
    c.duel = null; c.series = null; c.seriesN = 0; c.phase = 'setup';
    document.querySelectorAll('.cq-banner').forEach(x => x.remove());
    ctx.S().phase = 'lobby'; ctx.changed(); ctx.render();
  }
  return { leave, rejoin, setupHTML, wireSetup, start, onMsg, pub, render, pushPrivate, hold, toLobby, get board3d() { return B3; }, flyOver };
}
