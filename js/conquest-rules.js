// Midnight Conquest rules: pure functions shared by the host, phones and test bots.
import { TERR, IDS, REALMS, realmIds } from './conquest-map.js';

export const CARD = {
  moon: { name: 'Moon', icon: 'moon', set: 4 },
  star: { name: 'Star', icon: 'star', set: 6 },
  sun: { name: 'Sun', icon: 'sun', set: 8 }
};
export const MIXED_SET = 10;       // one of each
export const MAX_CARDS = 5;        // at 5 you must trade before placing
export const NEUTRAL = 'wild';
export const NEUTRAL_COLOR = '#6f6a5e';
export const FACTION_COLORS = ['#e07a5f', '#e9c46a', '#7fb8a4', '#b7a3e0', '#e7a6b8', '#9cc98a'];
// extra armies each side places at the start, by number of sides (territories already hold 1 each)
const DEPLOY = { 2: 13, 3: 12, 4: 9, 5: 7, 6: 6 };

export function conquestDefaults() {
  return { cfg: { turn: 90, rounds: 8, missions: true }, phase: 'setup' };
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
export const canAttack = (C, fid, from, to) => C.own[from] === fid && C.own[to] !== fid && C.arm[from] >= 2 && TERR[from].adj.includes(to);
export const attackFrom = (C, fid) => ownedBy(C, fid).filter(id => C.arm[id] >= 2 && TERR[id].adj.some(o => C.own[o] !== fid));
export const targetsOf = (C, fid, from) => C.own[from] === fid && C.arm[from] >= 2 ? TERR[from].adj.filter(o => C.own[o] !== fid) : [];
// territories reachable from `from` through your own land (for the end-of-turn move)
export function reach(C, fid, from) {
  if (C.own[from] !== fid) return [];
  const seen = new Set([from]), q = [from];
  while (q.length) { const x = q.shift(); for (const o of TERR[x].adj) if (!seen.has(o) && C.own[o] === fid) { seen.add(o); q.push(o); } }
  seen.delete(from); return [...seen];
}

// One roll: attacker up to 3 dice, defender up to 2, highest pairs compared, ties go to the defender.
export function roll(C, from, to, rnd = Math.random) {
  const d = () => 1 + Math.floor(rnd() * 6);
  const ad = Array.from({ length: Math.min(3, C.arm[from] - 1) }, d).sort((a, b) => b - a);
  const dd = Array.from({ length: Math.min(2, C.arm[to]) }, d).sort((a, b) => b - a);
  let al = 0, dl = 0;
  for (let i = 0; i < Math.min(ad.length, dd.length); i++) ad[i] > dd[i] ? dl++ : al++;
  C.arm[from] -= al; C.arm[to] -= dl;
  return { ad, dd, al, dl };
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
      const edge = C.arm[from] - C.arm[to];
      if (edge >= 2 && (!best || edge > best.edge)) best = { from, to, edge };
    }
    if (best) return { t: 'cattack', from: best.from, to: best.to, blitz: true };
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
