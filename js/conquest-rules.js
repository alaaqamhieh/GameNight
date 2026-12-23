// Midnight Conquest rules: pure functions shared by the host, phones and test bots.
import { TERR, IDS, REALMS, LANES, realmIds, onMap } from './conquest-map.js';

export const CARD = {
  moon: { name: 'Moon', icon: 'moon', set: 4 },
  star: { name: 'Star', icon: 'star', set: 6 },
  sun: { name: 'Sun', icon: 'sun', set: 8 }
};
export const MIXED_SET = 10;       // one of each
export const MAX_CARDS = 5;        // at 5 you must trade before placing
export const NEUTRAL = 'wild';
export const NEUTRAL_COLOR = '#6f6a5e';
export const FACTION_COLORS = ['#e07a5f', '#d9b25f', '#7fb8a4', '#b7a3e0', '#e7a6b8', '#9cc98a'];
// extra armies each side places at the start, by number of sides (territories already hold 1 each)
const DEPLOY = { 2: 13, 3: 12, 4: 9, 5: 7, 6: 6 };

// Extras on top of the classic rules. Every one starts off, so a new game is the classic game.
export const EXTRAS = [
  ['missions', 'target', 'Secret missions', 'Each side gets a secret goal on its phones, like holding two regions or knocking out a rival. Finish it on your turn and you win at once.'],
  ['events', 'cloud-lightning', 'Event each round', 'Each round, one event changes the rules for that round: a sandstorm (attacks into a region roll one die fewer), snow in the passes (that region\'s defenders roll an extra die), a storm at sea (no attacks along sea routes), a good harvest (2 extra armies for everyone) or battle fever (attackers win ties).'],
  ['capitals', 'crown', 'Capitals', 'Your strongest land at the start becomes your capital, with 3 extra armies. Holding it gives 2 extra armies each turn. Take a rival\'s capital to win a card.'],
  ['castles', 'castle', 'Castles on capitals', 'A stone castle stands on each capital on the 3D table and crumbles when the capital falls. It only changes the look, not the rules. Needs Capitals.'],
  ['hero', 'shield-check', 'Hero knight', 'Once per game, each side can call its golden hero into one attack from the phone. For that attack, the hero rolls your lowest die again and keeps the better number.'],
  ['truces', 'handshake', 'Truces', 'Offer a truce to another side on your phone. If they accept, you can\'t attack each other for 2 rounds. Breaking it costs a card.'],
  ['fog', 'eye-off', 'Fog of war', 'You only see army counts on your own land and on the land right next to it.'],
  ['daily', 'calendar', 'Daily map', 'Everyone who plays today with the same number of sides gets the same starting deal, so you can compare results with other families.'],
  ['tour', 'eye', 'Round fly-over', 'At each new round, the camera sweeps over the lands of the side in the lead on the 3D table. It only changes the look, not the rules.']
];
export const classicCfg = cfg => { for (const [k] of EXTRAS) cfg[k] = false; cfg.rules2 = true; return cfg; };
export function conquestDefaults() {
  return { cfg: classicCfg({ turn: 90, rounds: 8 }), phase: 'setup' };
}

export const ownedBy = (C, fid) => IDS.filter(id => C.own[id] === fid);
export const alive = C => C.factions.filter(f => !f.out && f.id !== NEUTRAL);
export const realmsHeld = (C, fid) => Object.keys(REALMS).filter(k => realmIds(k).every(id => C.own[id] === fid));
export function income(C, fid) {
  const n = ownedBy(C, fid).length, base = Math.max(3, Math.floor(n / 3));
  const realms = realmsHeld(C, fid);
  return { base, realms, total: base + realms.reduce((s, k) => s + REALMS[k].bonus, 0) };
}
// stars = the score if the clock runs out: 1 per territory + each full realm's bonus
export const stars = (C, fid) => ownedBy(C, fid).length + realmsHeld(C, fid).reduce((s, k) => s + REALMS[k].bonus, 0);
export const armiesOf = (C, fid) => ownedBy(C, fid).reduce((s, id) => s + C.arm[id], 0);

// Best set to trade from a hand (array of card keys); returns { idx:[3 indexes], value } or null
export function bestSet(hand) {
  let best = null;
  const by = {}; hand.forEach((c, i) => (by[c] ||= []).push(i));
  if (by.moon && by.star && by.sun) best = { idx: [by.moon[0], by.star[0], by.sun[0]], value: MIXED_SET };
  for (const k of ['sun', 'star', 'moon']) if ((by[k]?.length || 0) >= 3 && (!best || CARD[k].set > best.value)) best = { idx: by[k].slice(0, 3), value: CARD[k].set };
  return best;
}

// Can this side attack from here to there?
// ---------- twists: events of the round, truces ----------
// One event is drawn at the start of every round when events are on. Original rules, made for this map.
export const EVENTS = {
  sand: { name: 'Sandstorm', ic: 'wind', realms: ['arabia', 'nafrica'], text: r => `A sandstorm sweeps ${r}. Attacks into it roll one die fewer.` },
  snow: { name: 'Snow in the passes', ic: 'snowflake', realms: ['turkey', 'iran'], text: r => `Snow blocks the passes in ${r}. Its defenders roll an extra die.` },
  seas: { name: 'Storm at sea', ic: 'waves', text: () => 'Storm at sea. No attacks along the sea routes this round.' },
  harvest: { name: 'Good harvest', ic: 'wheat', text: () => 'Good harvest. Every side gets 2 extra armies on its turn this round.' },
  fever: { name: 'Battle fever', ic: 'flame', text: () => 'Battle fever. Attackers win ties this round.' }
};// the sandstorm and the snow fall on regions that suit the map
onMap(cfg => { if (cfg.events) { EVENTS.sand.realms = cfg.events.sand; EVENTS.snow.realms = cfg.events.snow; } });

export const eventText = ev => ev ? EVENTS[ev.id].text(ev.realm ? REALMS[ev.realm].name : '') : '';
export function drawEvent(prev, rnd = Math.random) {
  const ids = Object.keys(EVENTS).filter(k => k !== prev?.id), id = ids[Math.floor(rnd() * ids.length)], E = EVENTS[id];
  return { id, realm: E.realms ? E.realms[Math.floor(rnd() * E.realms.length)] : null };
}
const LANE_SET = new Set(LANES.flatMap(([a, b]) => [a + b, b + a]));
const seaShut = (C, a, b) => C.event?.id === 'seas' && LANE_SET.has(a + b);
export const truceOf = (C, a, b) => (C.truces || []).find(t => ((t.a === a && t.b === b) || (t.a === b && t.b === a)) && C.round < t.until);
export const canAttack = (C, fid, from, to) => C.own[from] === fid && C.own[to] !== fid && C.arm[from] >= 2 && TERR[from].adj.includes(to) && !seaShut(C, from, to);
export const targetsOf = (C, fid, from) => C.own[from] === fid && C.arm[from] >= 2 ? TERR[from].adj.filter(o => C.own[o] !== fid && !seaShut(C, from, o)) : [];
export const attackFrom = (C, fid) => ownedBy(C, fid).filter(id => targetsOf(C, fid, id).length);
// territories reachable from `from` through your own land (for the end-of-turn move)
export function reach(C, fid, from) {
  if (C.own[from] !== fid) return [];
  const seen = new Set([from]), q = [from];
  while (q.length) { const x = q.shift(); for (const o of TERR[x].adj) if (!seen.has(o) && C.own[o] === fid) { seen.add(o); q.push(o); } }
  seen.delete(from); return [...seen];
}

// One roll: attacker up to 3 dice, defender up to 2, highest pairs compared, ties go to the defender.
export function roll(C, from, to, rnd = Math.random, hero = false) {
  const d = () => 1 + Math.floor(rnd() * 6);
  const ev = C.event, inR = ev?.realm && TERR[to].realm === ev.realm;
  const na = Math.max(1, Math.min(3, C.arm[from] - 1) - (ev?.id === 'sand' && inR ? 1 : 0)), nd = Math.min(ev?.id === 'snow' && inR ? 3 : 2, C.arm[to]);
  const ad = Array.from({ length: na }, d).sort((a, b) => b - a);
  const dd = Array.from({ length: nd }, d).sort((a, b) => b - a);
  // the hero rolls your lowest die again and keeps the better number
  let hr = null;
  if (hero) { const i = ad.length - 1, again = d(); hr = [ad[i], again]; if (again > ad[i]) { ad[i] = again; ad.sort((a, b) => b - a); } }
  let al = 0, dl = 0;
  for (let i = 0; i < Math.min(ad.length, dd.length); i++) (ad[i] > dd[i] || (ev?.id === 'fever' && ad[i] === dd[i])) ? dl++ : al++;
  C.arm[from] -= al; C.arm[to] -= dl;
  return { ad, dd, al, dl, hr };
}

// ---------- simple AI, used by test bots and by the host for an empty seat ----------
// Returns the next message the side should send ({ t, ... }) or null.
export function botMove(C, fid, rnd = Math.random) {
  if (C.phase === 'deploy') {
    if (!(C.deploy?.[fid] > 0)) return C.ready?.[fid] ? null : { t: 'cdone' };
    const front = frontline(C, fid);
    return { t: 'cplace', id: front[Math.floor(rnd() * Math.min(2, front.length))] || ownedBy(C, fid)[0], n: Math.min(3, C.deploy[fid]) };
  }
  if (C.phase !== 'turn' || C.order[C.cur] !== fid) return null;
  const hand = C.cards[fid] || [];
  if (C.step === 'reinforce') {
    if (bestSet(hand) && (hand.length >= MAX_CARDS || rnd() < .7)) return { t: 'ctrade' };
    if (C.pool > 0) return { t: 'cplace', id: frontline(C, fid)[0] || ownedBy(C, fid)[0], n: C.pool };
    return { t: 'cdone' };
  }
  if (C.step === 'move') return { t: 'cmove', n: C.pending.max };
  if (C.step === 'attack') {
    let best = null;
    for (const from of attackFrom(C, fid)) for (const to of targetsOf(C, fid, from)) {
      const edge = C.arm[from] - C.arm[to] - (truceOf(C, fid, C.own[to]) ? 4 : 0);
      if (edge >= 2 && (!best || edge > best.edge)) best = { from, to, edge };
    }
    if (best) return { t: 'cattack', from: best.from, to: best.to, blitz: true, hero: C.heroes?.[fid] === 1 && (Object.values(C.caps || {}).includes(best.to) || rnd() < .12) };
    return { t: 'cendatk' };
  }
  if (C.step === 'fortify') {
    // pull a big stack from a safe spot to the front
    const mine = ownedBy(C, fid), safe = mine.filter(id => C.arm[id] > 1 && TERR[id].adj.every(o => C.own[o] === fid)).sort((a, b) => C.arm[b] - C.arm[a]);
    for (const from of safe) { const to = reach(C, fid, from).find(id => TERR[id].adj.some(o => C.own[o] !== fid)); if (to) return { t: 'cfort', from, to, n: C.arm[from] - 1 }; }
    return { t: 'cend' };
  }
  return null;
}
// own territories touching enemies, strongest edge first
function frontline(C, fid) {
  return ownedBy(C, fid).filter(id => TERR[id].adj.some(o => C.own[o] !== fid))
    .sort((a, b) => threat(C, fid, b) - threat(C, fid, a) || C.arm[b] - C.arm[a]);
}
const threat = (C, fid, id) => Math.max(0, ...TERR[id].adj.filter(o => C.own[o] !== fid).map(o => C.arm[o]));
export { DEPLOY };
