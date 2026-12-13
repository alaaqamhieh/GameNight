// Shared helpers for host and phones
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const pick = a => a[Math.floor(Math.random() * a.length)];
export const uid = (n = 8) => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('');
export const fmt = n => Number(n).toLocaleString('en-US');
export const hide = o => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).split('').reverse().join('');
export const unhide = s => JSON.parse(decodeURIComponent(escape(atob(s.split('').reverse().join('')))));
export const decodeHTML = s => { const t = document.createElement('textarea'); t.innerHTML = s; return t.value; };

export const AVATARS = ['🦊', '🐼', '🐸', '🦁', '🐙', '🦄', '🐧', '🐯', '🐨', '🐵', '🦉', '🐳', '🦖', '🐢', '🦩', '🐝', '🐞', '🦔', '🐲', '🐰', '🐶', '🐱', '🦋', '🐬'];
export const TEAM_COLORS = ['#e07a5f', '#e9c46a', '#7fb8a4', '#b7a3e0', '#e7a6b8', '#9cc98a'];
export const TEAM_NAMES = ['Fireworks', 'Confetti', 'Sparklers', 'Glitter', 'Party Hats', 'Noisemakers'];

export const ROUNDS = {
  trivia: { name: 'Trivia Ladder', blurb: 'Fast and right wins.', dur: 20, n: 8 },
  hilo: { name: 'Higher or Lower', blurb: 'Pick the winner.', dur: 12, n: 6 },
  ballpark: { name: 'Ballpark', blurb: 'Closest guess wins.', dur: 25, n: 5 },
  pin: { name: 'Pin Drop', blurb: 'Pin it on the map.', dur: 30, n: 5 },
  emoji: { name: 'Emoji Decode', blurb: 'Decode the emojis.', dur: 40, n: 6 },
  gibberish: { name: 'Gibberish', blurb: 'Say it out loud.', dur: 45, n: 6 },
  lock: { name: 'Letter Lock', blurb: 'Guess the word in 6 tries.', dur: 150, n: 1 },
  groups: { name: 'Four by Four', blurb: 'Find the 4 groups.', dur: 180, n: 1 },
  wheel: { name: 'Letter Wheel', blurb: 'Use the middle letter.', dur: 120, n: 1 },
  whos: { name: "Who's That?", blurb: 'Whose fun fact?', dur: 25, n: 6 },
  buzz: { name: 'Buzz In', blurb: 'First to buzz answers.', dur: 0, n: 6 },
  song: { name: 'Song Snippet', blurb: 'Name that song.', dur: 0, n: 6 },
  clues: { name: 'Clue Climb', blurb: 'Guess early, score big.', dur: 50, n: 5 },
  street: { name: 'Street Scout', blurb: 'Walk around. Where are you?', dur: 90, n: 5 },
  culture: { name: 'Culture Trail', blurb: 'Which country?', dur: 40, n: 5 }
};
export const STAGE_PTS = [1000, 800, 600, 450, 300, 200];
export const SONG_CLIPS = [1, 2, 4, 7, 11, 16];
export const EARLY = [1, .85, .7, .6, .5];

// Small drawn badge per round (no emoji)
export function badge(type, size = 64) {
  const s = {
    trivia: '<rect x="10" y="12" width="44" height="40" rx="8" fill="#e9c46a"/><text x="32" y="44" font-size="30" text-anchor="middle" font-family="Playfair Display" fill="#16130d">?</text>',
    hilo: '<path d="M18 40 L28 18 L38 40Z" fill="#f3ead7"/><path d="M30 26 L40 48 L50 26Z" fill="#c99a3e"/>',
    ballpark: '<circle cx="32" cy="34" r="20" fill="none" stroke="#e9c46a" stroke-width="6"/><circle cx="32" cy="34" r="8" fill="#c99a3e"/>',
    pin: '<path d="M32 54 C20 38 16 32 16 24 a16 16 0 0 1 32 0 c0 8 -4 14 -16 30Z" fill="#c99a3e"/><circle cx="32" cy="24" r="6" fill="#fff"/>',
    emoji: '<circle cx="32" cy="32" r="20" fill="#e9c46a"/><circle cx="25" cy="28" r="3" fill="#16130d"/><circle cx="39" cy="28" r="3" fill="#16130d"/><path d="M23 37 q9 9 18 0" stroke="#16130d" stroke-width="3" fill="none" stroke-linecap="round"/>',
    gibberish: '<path d="M12 18h40v24H30l-10 9v-9h-8z" fill="#d4a84b"/><path d="M20 28h6M30 28h4M38 28h6M22 34h18" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
    lock: '<rect x="8" y="22" width="14" height="14" rx="3" fill="#c99a3e"/><rect x="25" y="22" width="14" height="14" rx="3" fill="#e9c46a"/><rect x="42" y="22" width="14" height="14" rx="3" fill="#ffffff55"/>',
    groups: '<rect x="12" y="12" width="18" height="18" rx="4" fill="#e9c46a"/><rect x="34" y="12" width="18" height="18" rx="4" fill="#f3ead7"/><rect x="12" y="34" width="18" height="18" rx="4" fill="#c99a3e"/><rect x="34" y="34" width="18" height="18" rx="4" fill="#d4a84b"/>',
    wheel: '<polygon points="32,10 51,21 51,43 32,54 13,43 13,21" fill="none" stroke="#e9c46a" stroke-width="5"/><circle cx="32" cy="32" r="9" fill="#c99a3e"/>',
    whos: '<circle cx="24" cy="26" r="9" fill="#f3ead7"/><circle cx="42" cy="26" r="9" fill="#f6dd9b"/><path d="M10 52c2-10 26-10 28 0M28 52c2-10 26-10 28 0" fill="#ffffff44"/>',
    song: '<path d="M24 14v26a7 7 0 1 1-4-6V18l24-6v22a7 7 0 1 1-4-6V8z" fill="#f6dd9b"/>',
    clues: '<rect x="14" y="44" width="36" height="8" rx="3" fill="#e9c46a"/><rect x="18" y="32" width="28" height="8" rx="3" fill="#f3ead7"/><rect x="22" y="20" width="20" height="8" rx="3" fill="#c99a3e"/><rect x="26" y="8" width="12" height="8" rx="3" fill="#fff"/>',
    street: '<rect x="8" y="14" width="48" height="36" rx="6" fill="#f3ead7"/><path d="M8 44 L26 28 L36 38 L44 32 L56 42 V50 H8Z" fill="#16130daa"/><circle cx="44" cy="22" r="5" fill="#e9c46a"/>',
    culture: '<circle cx="32" cy="32" r="22" fill="#f3ead7"/><path d="M14 28c8 2 10-6 18-4s6 10 14 8M16 42c6-2 12 2 18 0s10-6 14-4" stroke="#16130d" stroke-width="4" fill="none" stroke-linecap="round"/>',
    buzz: '<ellipse cx="32" cy="44" rx="22" ry="8" fill="#16130d99"/><path d="M14 40 a18 14 0 0 1 36 0z" fill="#c99a3e"/>'
  }[type] || '';
  return `<svg viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true">${s}</svg>`;
}

// ---------- matching ----------
export function norm(s) {
  return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/&/g, ' and ').replace(/[^a-z0-9 ]/g, ' ').replace(/\b(the|a|an)\b/g, ' ').replace(/\s+/g, ' ').trim();
}
export function lev(a, b) {
  const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[n];
}
export function matches(guess, answers) {
  const g = norm(guess).replace(/ /g, ''); if (!g) return false;
  return answers.some(a => {
    const t = norm(a).replace(/ /g, '');
    if (!t) return false;
    if (g === t) return true;
    if (t.length >= 5 && g.includes(t)) return true;
    return lev(g, t) <= Math.max(1, Math.floor(t.length * 0.2));
  });
}

// ---------- geo ----------
export function km(lat1, lon1, lat2, lon2) {
  const R = 6371, r = Math.PI / 180;
  const a = Math.sin((lat2 - lat1) * r / 2) ** 2 + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin((lon2 - lon1) * r / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

// ---------- scoring ----------
export const speedPts = (ms, dur) => Math.round(500 * Math.max(0, 1 - ms / (dur * 1000)));
export function ballparkPts(g, a) {
  if (!isFinite(g)) return 0;
  if (a >= 1500 && a <= 2100) return Math.max(0, Math.round(1000 - Math.abs(g - a) * 25));
  if (g <= 0) return 0;
  const r = Math.min(g, a) / Math.max(g, a);
  return Math.round(1000 * r * r);
}
export const pinPts = d => Math.round(1000 * Math.exp(-d / 2500));

// Letter Lock: returns string of 'c' (right spot), 'p' (in word), 'x' (absent)
export function lockEval(guess, ans) {
  const res = Array(5).fill('x'), left = {};
  for (let i = 0; i < 5; i++) { if (guess[i] === ans[i]) res[i] = 'c'; else left[ans[i]] = (left[ans[i]] || 0) + 1; }
  for (let i = 0; i < 5; i++) if (res[i] !== 'c' && left[guess[i]]) { res[i] = 'p'; left[guess[i]]--; }
  return res.join('');
}
export const wheelPts = w => (w.length === 4 ? 1 : w.length) + (new Set(w).size === 7 ? 7 : 0);
