// The show around the game: a little character for every player, wipes between screens, words that pop in,
// numbers that count up, and lines that notice what the room just did.
import { fx } from './fx.js';
import { CAST, CAST_N, CAST_BOX, castNo, castArt } from './cast.js';
const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- characters ----------
// Everyone is one of the cast in cast.js (p.av is 'c0', 'c1'...). On a team the outline and one thing they wear take the team's colour.
const INKS = ['#e2674a', '#e4b84c', '#5fae9a', '#7fa3e6', '#b48ae0', '#f08fb0', '#8fc25a', '#f0934a', '#4fb8d6', '#d96aa0'];
const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
export const castOf = p => { const n = castNo(p?.av); return n >= 0 ? n : hash(p?.id || p?.name || 'x') % CAST_N; };
// The TV says how to look up a player's team colour.
let teamInk = () => null;
export const wearTeams = f => { teamInk = f; };
export function buddy(p, mood = '') {
  if (!p) return '';
  const h = hash(p.id || p.name || 'x'), n = castOf(p);
  return `<svg class="buddy ${mood} mv-${CAST[n][2]}" style="--bd:${-(h % 1600)}ms" viewBox="${CAST_BOX}" aria-hidden="true">${castArt(n, p.tint || teamInk(p) || INKS[h % 10], mood)}</svg>`;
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
