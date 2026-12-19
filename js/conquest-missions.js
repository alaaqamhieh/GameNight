// Secret missions for Midnight Conquest. Each side gets one at the start, shown only on its own phones.
// Finish yours (checked after every capture and at the end of your turn) and you win at once.
import { TERR, IDS, REALMS, realmIds, onMap } from './conquest-map.js';
import { ownedBy, NEUTRAL } from './conquest-rules.js';

const nm = ids => ids.map(id => TERR[id].name);
const list = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0];
const holdsRealm = (C, fid, r) => realmIds(r).every(id => C.own[id] === fid);

// how many territories a "land" mission asks for, so it is fair for 2 to 6 sides
export const landGoal = sides => Math.min(24, Math.ceil(IDS.length / sides) + 7);

// k: kind, ic: icon name for the card
const GENERIC = [
  { id: 'land', k: 'land', ic: 'map', title: 'Wide Reach' },
  { id: 'land2', k: 'land2', ic: 'shield-check', title: 'Dug In' },
  { id: 'hunt', k: 'hunt', ic: 'target', title: 'Rival' }
];
// each map brings its own region and city missions; the rest work on any map
export const MISSIONS = [];
onMap(cfg => { MISSIONS.length = 0; MISSIONS.push(...(cfg.missions || []), ...GENERIC); });

// card text for one mission, made concrete for this game (target side, numbers)
export function missionText(m, ctx = {}) {
  const sides = ctx.sides || 4, n = landGoal(sides);
  if (m.k === 'realms') return `Hold all of ${list(m.realms.map(r => REALMS[r].name))}${m.plus ? ', plus one more whole region' : ''}.`;
  if (m.k === 'set') return `Hold ${list(nm(m.ids))} at the same time.`;
  if (m.k === 'land') return `Hold ${n} territories.`;
  if (m.k === 'land2') return `Hold ${n - 4} territories with at least 2 armies on each.`;
  if (m.k === 'hunt') return ctx.targetName ? `Knock out ${ctx.targetName}. If someone else does it first, hold ${n} territories instead.` : `Knock out a rival side (named on your card). If someone else does it first, hold ${n} territories instead.`;
  return '';
}

// deal one mission per playing side. Hunt targets another real side, never yourself.
export function dealMissions(C, shuffle) {
  const sides = C.factions.filter(f => f.id !== NEUTRAL), pool = shuffle(MISSIONS.slice()), out = {};
  sides.forEach((f, i) => {
    let m = pool[i % pool.length];
    const d = { id: m.id };
    if (m.k === 'hunt') { const foes = sides.filter(o => o.id !== f.id); d.target = shuffle(foes.map(o => o.id))[0]; }
    out[f.id] = d;
  });
  return out;
}

export const missionOf = d => MISSIONS.find(m => m.id === d?.id);

// has side fid finished its mission?
export function missionDone(C, fid) {
  const d = C.missions?.[fid], m = missionOf(d); if (!m) return false;
  const sides = C.factions.filter(f => f.id !== NEUTRAL).length, n = landGoal(sides), mine = ownedBy(C, fid);
  if (m.k === 'realms') {
    if (!m.realms.every(r => holdsRealm(C, fid, r))) return false;
    return !m.plus || Object.keys(REALMS).some(r => !m.realms.includes(r) && holdsRealm(C, fid, r));
  }
  if (m.k === 'set') return m.ids.every(id => C.own[id] === fid);
  if (m.k === 'land') return mine.length >= n;
  if (m.k === 'land2') return mine.filter(id => C.arm[id] >= 2).length >= n - 4;
  if (m.k === 'hunt') {
    const t = C.factions.find(f => f.id === d.target);
    if (t?.out) return d.by === fid ? true : mine.length >= n; // knocked out by us wins; by someone else falls back
    return false;
  }
  return false;
}

// progress line for the phone card, like "4 of 6 held"
export function missionProgress(C, fid) {
  const d = C.missions?.[fid], m = missionOf(d); if (!m) return '';
  const sides = C.factions.filter(f => f.id !== NEUTRAL).length, n = landGoal(sides), mine = ownedBy(C, fid);
  if (m.k === 'realms') return m.realms.map(r => `${REALMS[r].name}: ${realmIds(r).filter(id => C.own[id] === fid).length}/${realmIds(r).length}`).join(' · ');
  if (m.k === 'set') return `${m.ids.filter(id => C.own[id] === fid).length} of ${m.ids.length} held`;
  if (m.k === 'land') return `${mine.length} of ${n} territories`;
  if (m.k === 'land2') return `${mine.filter(id => C.arm[id] >= 2).length} of ${n - 4} with 2+ armies`;
  if (m.k === 'hunt') { const t = C.factions.find(f => f.id === d.target); return t?.out ? `${t.name} is out. ${mine.length} of ${n} territories` : `${t ? t.name : 'Target'} holds ${t ? ownedBy(C, t.id).length : 0} territories`; }
  return '';
}

// the territories a mission points at, for highlighting on the phone map
export function missionSpots(C, fid) {
  const d = C.missions?.[fid], m = missionOf(d); if (!m) return [];
  if (m.k === 'realms') return m.realms.flatMap(realmIds);
  if (m.k === 'set') return m.ids;
  if (m.k === 'hunt') { const t = C.factions.find(f => f.id === d.target); return t && !t.out ? ownedBy(C, t.id) : []; }
  return [];
}
