// The show around the game: a little character for every player, wipes between screens, words that pop in,
// numbers that count up, and lines that notice what the room just did.
import { fx } from './fx.js';
import { ic, AVATAR_ICONS } from './icons.js';
const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- characters ----------
// Drawn from the player's id, so everyone keeps the same one all night. The icon they picked is the badge on its belly.
const INKS = ['#e2674a', '#e4b84c', '#5fae9a', '#7fa3e6', '#b48ae0', '#f08fb0', '#8fc25a', '#f0934a', '#4fb8d6', '#d96aa0'], K = '#16130d';
const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const BODIES = [
  'M50 22c22 0 32 18 32 40s-10 38-32 38-32-16-32-38 10-40 32-40z',
  'M50 14c16 0 24 14 24 34v36c0 12-8 16-24 16s-24-4-24-16V48c0-20 8-34 24-34z',
  'M50 24c14 0 20 12 24 28 4 14 12 20 12 32 0 12-14 16-36 16s-36-4-36-16c0-12 8-18 12-32 4-16 10-28 24-28z',
  'M30 24h40c10 0 14 6 14 16v44c0 10-4 16-14 16H30c-10 0-14-6-14-16V40c0-10 4-16 14-16z',
  'M50 20c8 0 10 8 18 10s16 2 16 12-4 14-4 24 2 34-30 34-30-24-30-34-4-14-4-24 8-10 16-12 10-10 18-10z'
];
const TOPS = [ // the first six are dealt out; the rest are only for people who choose
  '', `<path d="M50 22V8" /><circle cx="50" cy="6" r="5" fill="#f3ead7"/>`,
  `<path d="M34 26 26 8l17 10zM66 26 74 8 57 18z" fill="#f3ead7"/>`,
  `<path d="M38 24 50 0l12 24z" fill="#f3ead7"/><path d="M43 14h14" /><circle cx="50" cy="1" r="4" fill="#e2574a"/>`,
  `<path d="M42 22c-6-10 2-14 4-16 0 6 4 6 5 0 4 4 10 8 5 16z" fill="#e2574a"/>`,
  `<path d="M36 22h28l-3-18H39z" fill="#c8372d"/><path d="M50 4c8-2 14 2 15 9" />`,
  `<path d="M31 26V6l9 9 10-13 10 13 9-9v20z" fill="#ffd166"/>`,
  `<path d="M24 23h52M35 22V0h30v22z" fill="#3a3550"/><path d="M36 15h28" stroke="#e2574a"/>`,
  `<path d="M50 14 31 3v22zM50 14 69 3v22z" fill="#d96aa0"/><circle cx="50" cy="14" r="5" fill="#f3ead7"/>`,
  `<path d="M17 50V40C17 6 83 6 83 40v10" fill="none"/><rect x="8" y="40" width="16" height="24" rx="6" fill="#e2574a"/><rect x="76" y="40" width="16" height="24" rx="6" fill="#e2574a"/>`,
  `<path d="M26 24C26 0 74 0 74 24z" fill="#4fb8d6"/><path d="M22 24h40" /><circle cx="50" cy="3" r="5" fill="#f3ead7"/>`
];
export const LOOK_N = [5, 3, 11, 10]; // how many bodies, eyes, tops and inks there are
export const cleanLook = v => typeof v === 'string' && /^\d{1,2}(\.\d{1,2}){3}$/.test(v) && v.split('.').every((x, i) => +x < LOOK_N[i]) ? v : null;
export function lookOf(p) { if (cleanLook(p.look)) return p.look.split('.').map(Number); const h = hash(p.id || p.name || 'x'); return [(h >>> 4) % 5, (h >>> 8) % 6 % 3, (h >>> 12) % 6, h % 10]; }
// on a team, everyone wears the team's colour. The TV says how to look it up.
let teamInk = () => null;
export const wearTeams = f => { teamInk = f; };
export function buddy(p, mood = '') {
  if (!p) return '';
  const h = hash(p.id || p.name || 'x'), L = lookOf(p), col = p.tint || teamInk(p) || INKS[L[3]], eyes = 1 + L[1], body = BODIES[L[0]], top = TOPS[L[2]];
  const ex = eyes === 1 ? [50] : eyes === 2 ? [39, 61] : [31, 50, 69], er = eyes === 1 ? 12 : eyes === 2 ? 9 : 7.5;
  const eye = mood === 'sad' ? ex.map(x => `<path d="M${x - er * .7} 42l${er * 1.4} ${er * 1.2}m0 ${-er * 1.2}l${-er * 1.4} ${er * 1.2}" fill="none"/>`).join('')
    : `<g class="bd-eyes">${ex.map(x => `<circle cx="${x}" cy="46" r="${er}" fill="#fff"/><circle class="bd-pu" cx="${x + 1}" cy="47" r="${er * .45}" fill="${K}" stroke="none"/>`).join('')}</g>`;
  const mouth = mood === 'sad' ? '<path d="M42 66q8-7 16 0" fill="none"/>' : mood === 'happy' ? `<path d="M37 60h26c0 12-26 12-26 0z" fill="#5a1f1f"/>` : '<path d="M41 61q9 7 18 0" fill="none"/>';
  const arms = mood === 'happy' ? '<path d="M20 60 6 38M80 60 94 38" fill="none"/>' : mood === 'sad' ? '<path d="M20 66 12 88M80 66 88 88" fill="none"/>' : '<path d="M20 64 8 74M80 64 92 74" fill="none"/>';
  const icon = ic(AVATAR_ICONS.includes(p.av) ? p.av : 'star').replace('<svg class="ic "', '<svg x="40" y="74" width="20" height="20"').replace('stroke-width="1.6"', 'stroke-width="2.6"');
  return `<svg class="buddy ${mood}" style="--bd:${-(h % 1600)}ms" viewBox="0 -4 100 114" aria-hidden="true"><g stroke="${K}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><g class="bd-b">${arms.replace(/stroke-width="\d+"/, '')}<path d="M37 98v8M63 98v8"/>${top}<path d="${body}" fill="${col}"/>${eye}${mouth}<g style="color:${K}" stroke-width="0"><circle cx="50" cy="84" r="13" fill="#ffffff66"/>${icon}</g></g></g></svg>`;
}

// ---------- wipes ----------
// Bright bands already cover the screen the moment the next one is drawn, then sweep off, so nothing ever just cuts.
let wipeT = 0;
export function wipe({ color = '#d9b25f', title = '', sub = '', icon = '', slow = false } = {}) {
  if (reduce) return;
  document.querySelector('.wipe')?.remove(); clearTimeout(wipeT);
  const w = document.createElement('div'); w.className = 'wipe' + (slow ? ' slow' : ''); w.setAttribute('aria-hidden', 'true'); w.style.setProperty('--wc', color);
  w.innerHTML = `<i></i><i></i><i></i><i></i>${title ? `<div class="wipe-t">${icon}<div>${sub ? `<small>${esc(sub)}</small>` : ''}<b>${esc(title)}</b></div></div>` : ''}`;
  document.body.append(w); wipeT = setTimeout(() => w.remove(), slow ? 1900 : 900);
  fx.whoosh?.(slow);
}

// ---------- text and numbers ----------
export function popWords(el, step = 45) {
  if (!el || reduce) return 0; let n = 0;
  const walk = node => { for (const c of [...node.childNodes]) { if (c.nodeType === 3) { const f = document.createDocumentFragment(); for (const part of c.textContent.split(/(\s+)/)) { if (!part) continue; if (/^\s+$/.test(part)) { f.append(part); continue; } const s = document.createElement('span'); s.className = 'pw'; s.style.setProperty('--d', `${Math.min(n++, 24) * step}ms`); s.textContent = part; f.append(s); } c.replaceWith(f); } else if (c.nodeType === 1) walk(c); } };
  walk(el); el.style.animation = 'none'; return Math.min(n, 24) * step;
}
export function countUp(el, from, to, ms = 900, delay = 0, fmt = String) {
  if (!el || reduce || from === to) { if (el) el.textContent = fmt(to); return; }
  el.textContent = fmt(from); const t0 = performance.now() + delay;
  const f = t => { if (!el.isConnected) return; const u = Math.max(0, Math.min(1, (t - t0) / ms)), e = 1 - (1 - u) ** 3; el.textContent = fmt(Math.round(from + (to - from) * e)); if (u < 1) requestAnimationFrame(f); }; requestAnimationFrame(f);
}

// ---------- the show notices ----------
// One short line about what just happened, most surprising first. ans: {pid: {ms}}, res: {pid: {ok, pts}}
const one = a => a[Math.floor(Math.random() * a.length)];
export function callout({ res, ans, players, streak, teams }) {
  const ids = Object.keys(res).filter(id => players[id] && !res[id].author), nm = id => players[id].name, ok = ids.filter(id => res[id].ok), n = ids.length;
  if (n < 2) return null;
  const quick = ok.filter(id => ans[id]?.ms != null).sort((a, b) => ans[a].ms - ans[b].ms)[0], hot = ok.filter(id => (streak[id] || 0) >= 3).sort((a, b) => streak[b] - streak[a])[0];
  const L = [];
  if (!ok.length) return { who: [], text: one(['Nobody. Not one of you.', 'A perfect zero. Impressive, in a way.', 'The whole room got fooled.', 'Let us never speak of this one.']) };
  if (ok.length === 1) return { who: ok, text: one([`Only ${nm(ok[0])} got it!`, `${nm(ok[0])} against the world, and ${nm(ok[0])} wins.`, `Everyone was wrong except ${nm(ok[0])}.`]) };
  if (ok.length === n && n > 3) return { who: [], text: one(['Every single one of you. Too easy!', 'All of you got it. Showing off now.', 'A clean sweep for the whole room!']) };
  const bad = ids.filter(id => !res[id].ok);
  if (bad.length === 1 && n > 3) return { who: bad, sad: 1, text: one([`Everyone got it. Well, almost everyone, ${nm(bad[0])}.`, `Only ${nm(bad[0])} missed that one.`, `${nm(bad[0])}, we need to talk.`]) };
  if (hot) L.push({ who: [hot], text: `${nm(hot)} is on fire: ${streak[hot]} in a row!` });
  if (teams) for (const t of teams) { const m = ids.filter(id => players[id].team === t.id); if (m.length > 1 && m.every(id => res[id].ok)) L.push({ who: m.slice(0, 4), text: `All of ${t.name} got it right!` }); else if (m.length > 1 && m.every(id => !res[id].ok)) L.push({ who: m.slice(0, 4), sad: 1, text: one([`Not one person on ${t.name} got it.`, `${t.name}, what happened?`]) }); }
  if (quick && ans[quick].ms < 60000) L.push({ who: [quick], text: `${nm(quick)} was fastest: ${(ans[quick].ms / 1000).toFixed(1)} seconds` });
  return L.length ? (hot && Math.random() < .6 ? L[0] : one(L)) : null;
}
export const calloutHTML = (c, players, delay = 0) => c ? `<div class="callout" style="--d:${delay}ms">${c.who.map(id => buddy(players[id], c.sad ? 'sad' : 'happy')).join('')}<b>${esc(c.text)}</b></div>` : '';
