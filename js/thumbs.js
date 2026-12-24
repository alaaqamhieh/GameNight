// Picture cards for the game menus: each game gets a small drawing that shows how it plays.
// Flat shapes with a dark outline, drawn here as SVG so they stay sharp on a TV. No emoji.
const K = '#16130d', CR = '#f3ead7';
// outline attributes, with any given in extra taking the place of the defaults (an attribute may only appear once)
const o = (extra = '') => { const a = { stroke: K, 'stroke-width': 4, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }; for (const [, k, v] of extra.matchAll(/([a-z-]+)="([^"]*)"/g)) a[k] = v; return Object.entries(a).map(([k, v]) => `${k}="${v}"`).join(' '); };
const R = (x, y, w, h, f, r = 6, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${o(extra)}/>`;
const C = (x, y, r, f, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${o(extra)}/>`;
const P = (d, f = 'none', extra = '') => `<path d="${d}" fill="${f}" ${o(extra)}/>`;
const T = (x, y, s, txt, f = K, w = 800) => `<text x="${x}" y="${y}" font-size="${s}" font-weight="${w}" fill="${f}" text-anchor="middle" font-family="Schibsted Grotesk,system-ui,sans-serif">${txt}</text>`;
const person = (x, y, f, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${R(-11, -6, 22, 30, f, 9)}${C(0, -16, 10, '#e8c39e')}</g>`;
const car = (x, y, f, a = 0) => `<g transform="translate(${x} ${y}) rotate(${a})">${R(-16, -9, 32, 18, f, 6)}<rect x="0" y="-5" width="7" height="10" fill="${K}"/><rect x="-14" y="-14" width="8" height="5" fill="${K}"/><rect x="-14" y="9" width="8" height="5" fill="${K}"/><rect x="7" y="-13" width="7" height="4" fill="${K}"/><rect x="7" y="9" width="7" height="4" fill="${K}"/></g>`;
// the race track, the same circuit as in the game, shrunk to fit the card
const CIRCUIT = (() => { const cp = [[320, 150], [1250, 150], [1430, 220], [1450, 360], [1180, 410], [1080, 500], [1180, 590], [1450, 640], [1430, 780], [1250, 805], [1000, 800], [900, 745], [800, 800], [330, 805], [170, 720], [140, 450], [180, 240]].map(([x, y]) => [x / 1600 * 176 + 12, y / 900 * 116 + 12]), n = cp.length, out = []; for (let i = 0; i < n; i++) { const p0 = cp[(i - 1 + n) % n], p1 = cp[i], p2 = cp[(i + 1) % n], p3 = cp[(i + 2) % n]; for (let k = 0; k < 8; k++) { const t = k / 8, t2 = t * t, t3 = t2 * t; out.push([0, 1].map(q => (.5 * (2 * p1[q] + (-p0[q] + p2[q]) * t + (2 * p0[q] - 5 * p1[q] + 4 * p2[q] - p3[q]) * t2 + (-p0[q] + 3 * p1[q] - 3 * p2[q] + p3[q]) * t3)).toFixed(1)).join(' ')); } } return 'M' + out.join(' L') + 'Z'; })();
const tiles = (x, y, letters, f = CR, s = 24) => letters.split('').map((l, i) => `${R(x + i * (s + 4), y, s, s, f, 4)}${T(x + i * (s + 4) + s / 2, y + s * .72, s * .62, l)}`).join('');

// one entry per game: [background colour, drawing]
const ART = {
  trivia: ['#7fa6e3', () => `${R(30, 22, 140, 34, CR, 10)}${T(100, 46, 18, 'Which one?')}${['#e07a5f', '#d9b25f', '#7fb8a4', '#b7a3e0'].map((f, i) => R(30 + (i % 2) * 74, 66 + Math.floor(i / 2) * 30, 66, 24, f, 7)).join('')}${P('M154 120l10 10 18-22', 'none', 'stroke="#fff"')}`],
  hilo: ['#e7a6b8', () => `${R(26, 30, 64, 80, CR, 10)}${R(110, 30, 64, 80, CR, 10)}${T(58, 82, 30, '?')}${T(142, 82, 30, '?')}${P('M100 20v100', 'none', 'stroke-dasharray="6 8"')}${P('M52 120l6-8 6 8', '#7fb8a4')}${P('M136 112l6 8 6-8', '#e07a5f')}`],
  ballpark: ['#9cc98a', () => `${R(20, 70, 160, 14, CR, 7)}${[0, 1, 2, 3, 4].map(i => `<rect x="${32 + i * 34}" y="64" width="4" height="26" fill="${K}"/>`).join('')}${P('M118 30h30v26l-15 12-15-12z', '#e07a5f')}${T(133, 50, 14, '42')}${C(70, 112, 8, '#d9b25f')}${C(120, 112, 8, '#7fa6e3')}`],
  pin: ['#7fb8a4', () => `${P('M20 40l40-14 40 14 40-14 40 14v80l-40 14-40-14-40 14-40-14z', '#d4e7c5')}${P('M60 26v94M100 40v80M140 26v94', 'none', 'stroke-width="2"')}${P('M120 40c-14 0-24 10-24 22 0 18 24 40 24 40s24-22 24-40c0-12-10-22-24-22z', '#e07a5f')}${C(120, 62, 8, CR)}`],
  street: ['#b7a3e0', () => `${P('M100 70L20 130h160z', '#6b7280')}${P('M100 70v60', 'none', 'stroke="#f3ead7" stroke-dasharray="8 8"')}${R(14, 30, 46, 70, '#e7a6b8', 4)}${R(140, 22, 46, 80, '#9cc98a', 4)}${R(24, 42, 12, 12, CR, 2)}${R(152, 34, 12, 12, CR, 2)}${C(100, 34, 16, '#d9b25f')}${T(100, 41, 20, '?')}`],
  culture: ['#d9b25f', () => `${C(100, 72, 46, '#7fa6e3')}${P('M70 50c10 8 18 0 26 8s-4 18 6 24 16-6 20 4M64 86c10-4 20 4 28 0', 'none', 'stroke-width="3"')}${R(24, 22, 40, 26, '#e07a5f', 4)}${R(140, 96, 40, 26, '#9cc98a', 4)}${P('M44 22v-10M160 96v-10', 'none')}`],
  emoji: ['#e7a6b8', () => `${C(52, 70, 24, '#ffd166')}${C(100, 70, 24, '#ffd166')}${C(148, 70, 24, '#ffd166')}${C(44, 64, 3, K)}${C(60, 64, 3, K)}${P('M42 78q10 10 20 0')}${P('M92 64h6M104 64h6')}${P('M92 80h16')}${C(140, 64, 3, K)}${C(156, 64, 3, K)}${C(148, 80, 6, K)}${R(60, 104, 80, 22, CR, 8)}${T(100, 121, 15, 'Movie?')}`],
  gibberish: ['#b7a3e0', () => `${P('M24 30h120a12 12 0 0 1 12 12v34a12 12 0 0 1-12 12H70l-22 18v-18H24a12 12 0 0 1-12-12V42a12 12 0 0 1 12-12z', CR)}${T(84, 66, 18, 'Hap Pea Bur')}${C(160, 104, 18, '#e8c39e')}${P('M152 112q8 6 16 0')}`],
  lock: ['#9cc98a', () => `${tiles(20, 22, 'CRANE', '#d9b25f', 22)}${tiles(20, 52, 'TOAST', CR, 22)}${tiles(20, 82, 'BLA__', CR, 22)}${R(156, 92, 26, 24, '#e07a5f', 6)}${P('M162 92v-7a7 7 0 0 1 14 0v7')}`],
  groups: ['#d9b25f', () => [0, 1, 2, 3].map(r => [0, 1, 2, 3].map(c => R(26 + c * 38, 18 + r * 28, 32, 22, r === 0 ? '#7fb8a4' : CR, 5)).join('')).join('')],
  wheel: ['#7fa6e3', () => `${[...Array(7)].map((_, i) => { const a = i / 7 * 6.283, x = 100 + Math.cos(a) * 42, y = 70 + Math.sin(a) * 42; return C(x, y, 16, CR) + T(x, y + 6, 16, 'LETSRNA'[i]); }).join('')}${C(100, 70, 18, '#d9b25f')}${T(100, 77, 18, 'E')}`],
  spell: ['#e07a5f', () => `${P('M40 56h18l22-18v64L58 84H40z', CR)}${P('M92 52q12 18 0 36M104 42q22 28 0 56', 'none')}${tiles(118, 58, 'B__', CR, 20)}`],
  whos: ['#e7a6b8', () => `${C(100, 60, 30, '#e8c39e')}${P('M70 54q30-40 60 0', K)}${R(66, 92, 68, 30, '#b7a3e0', 12)}${T(100, 72, 34, '?', CR)}${C(40, 40, 12, CR)}${C(160, 40, 12, CR)}${T(40, 46, 14, '1')}${T(160, 46, 14, '2')}`],
  song: ['#b7a3e0', () => `${C(64, 96, 16, '#d9b25f')}${C(132, 86, 16, '#d9b25f')}${P('M80 96V36l68-12v62', 'none', 'stroke-width="6"')}${P('M80 52l68-12', 'none', 'stroke-width="6"')}${[0, 1, 2, 3, 4].map(i => `<rect x="${24 + i * 10}" y="${40 - i * 4}" width="6" height="${12 + i * 8}" fill="${K}"/>`).join('')}`],
  clues: ['#9cc98a', () => `${[0, 1, 2, 3].map(i => R(30 + i * 28, 104 - i * 24, 60, 18, i === 3 ? '#d9b25f' : CR, 5)).join('')}${P('M150 24l6 12 13 2-10 9 3 13-12-7-12 7 3-13-10-9 13-2z', '#d9b25f')}`],
  mini: ['#f3ead7', () => [0, 1, 2, 3, 4].map(r => [0, 1, 2, 3, 4].map(c => R(50 + c * 21, 18 + r * 21, 21, 21, (r * 5 + c) % 7 === 3 ? K : '#fff', 0)).join('')).join('') + T(61, 34, 14, 'C') + T(82, 34, 14, 'A') + T(103, 34, 14, 'T')],
  sudoku: ['#7fb8a4', () => `${R(40, 14, 120, 112, '#fff', 4)}${P('M80 14v112M120 14v112M40 51h120M40 88h120', 'none')}${T(60, 41, 20, '3')}${T(140, 78, 20, '7')}${T(100, 115, 20, '1')}${T(100, 41, 20, '5', '#e07a5f')}`],
  trail: ['#d9b25f', () => `${[0, 1, 2, 3].map(r => [0, 1, 2, 3].map(c => C(46 + c * 36, 22 + r * 32, 12, CR)).join('')).join('')}${P('M46 22L82 54 118 54 154 86', 'none', 'stroke="#e07a5f" stroke-width="7" opacity=".85"')}`],
  stack: ['#7fa6e3', () => `${R(60, 110, 80, 16, '#d9b25f', 2)}${R(64, 94, 74, 16, '#e07a5f', 2)}${R(68, 78, 66, 16, '#7fb8a4', 2)}${R(72, 62, 60, 16, '#b7a3e0', 2)}${R(96, 26, 60, 16, '#e7a6b8', 2)}${P('M126 44v12', 'none', 'stroke-dasharray="3 5"')}`],
  dash: ['#9cc98a', () => `<rect x="0" y="108" width="200" height="32" fill="#6b4c1e"/>${person(70, 60, '#e07a5f')}${R(120, 88, 24, 20, '#d9b25f', 2)}${P('M150 40q10-10 20 0q10-10 20 0', 'none')}${P('M56 100l-10 8M84 100l10 8')}`],
  tiles: ['#2d3a4f', () => `${[0, 1, 2, 3].map(c => `<rect x="${30 + c * 36}" y="10" width="34" height="120" fill="${CR}"/>`).join('')}${R(30, 28, 34, 40, K, 2)}${R(102, 70, 34, 40, K, 2)}${C(120, 96, 10, '#e7a6b8')}`],
  flap: ['#7fb8a4', () => `${R(130, -10, 30, 54, '#9cc98a', 4)}${R(130, 90, 30, 60, '#9cc98a', 4)}${C(78, 70, 16, '#d9b25f')}${C(84, 66, 3, K)}${P('M92 72l10 3-10 3', '#e07a5f')}${P('M66 70q-10-10-16 4q8 6 16 0', CR)}`],
  dodge: ['#6b7280', () => `${P('M70 0v140M130 0v140', 'none', 'stroke="#f3ead7" stroke-dasharray="12 12"')}${car(100, 104, '#e07a5f', -90)}${car(40, 34, '#7fa6e3', 90)}${car(160, 60, '#9cc98a', 90)}${C(100, 46, 9, '#d9b25f')}`],
  guard: ['#2b2540', () => `${C(100, 70, 52, '#3a3355')}${P('M60 34a52 52 0 0 1 80 0', 'none', 'stroke="#d9b25f" stroke-width="10"')}${P('M60 106a52 52 0 0 0 80 0', 'none', 'stroke="#7fb8a4" stroke-width="10"')}${C(112, 62, 8, '#fff')}`],
  bumper: ['#3a3355', () => `${R(20, 18, 160, 104, '#2b2540', 30, 'stroke-dasharray="10 8" stroke="#d9b25f"')}${C(82, 74, 18, '#e07a5f')}${C(82, 74, 8, K)}${C(122, 64, 18, '#7fb8a4')}${C(122, 64, 8, K)}${P('M50 82h14M48 70h12', 'none', 'stroke="#f3ead7"')}`],
  race: ['#4c9140', () => `${P(CIRCUIT, 'none', 'stroke-width="22"')}${P(CIRCUIT, 'none', 'stroke="#34353b" stroke-width="15"')}${car(118, 25, '#e07a5f', 0)}${car(160, 112, '#7fa6e3', 160)}${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${60 + (i % 2) * 5}" y="${20 + Math.floor(i / 2) * 5}" width="5" height="5" fill="${(i + Math.floor(i / 2)) % 2 ? '#fff' : K}"/>`).join('')}`],
  rope: ['#5a7f4f', () => `<rect x="88" y="0" width="24" height="140" fill="#2d3a4f"/>${P('M14 76h172', 'none', 'stroke="#a8763e" stroke-width="8"')}${P('M100 62l10 14-10 14-10-14z', '#d9b25f')}${person(44, 70, '#e07a5f')}${person(156, 70, '#7fb8a4')}${P('M30 92l-10 22M58 92l4 22M142 92l-4 22M170 92l10 22', 'none')}`],
  pong: ['#c49a5c', () => `${R(60, 10, 80, 120, '#3f8f5a', 2)}${P('M100 10v120', 'none', 'stroke="#f3ead7" stroke-width="3"')}<rect x="52" y="67" width="96" height="6" fill="${K}"/>${C(86, 120, 13, '#e07a5f')}<rect x="82" y="128" width="8" height="12" fill="${K}"/>${C(118, 20, 13, '#7fa6e3')}<rect x="114" y="0" width="8" height="8" fill="${K}"/>${C(108, 86, 5, '#fff')}${P('M96 106l10-16', 'none', 'stroke="#fff" stroke-width="2" opacity=".7"')}`],
  // whole-night games
  night: ['#d9b25f', () => `${R(26, 30, 60, 80, '#7fa6e3', 10)}${R(70, 22, 60, 80, '#e07a5f', 10)}${R(114, 30, 60, 80, '#7fb8a4', 10)}${T(100, 72, 30, '?', CR)}${P('M150 50l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z', CR)}`],
  mafia: ['#2b2540', () => `${P('M40 56q60-30 120 0v14a26 26 0 0 1-26 26c-14 0-22-6-34-12-12 6-20 12-34 12a26 26 0 0 1-26-26z', '#e07a5f')}${C(76, 70, 9, K)}${C(124, 70, 9, K)}${C(100, 120, 8, '#d9b25f')}`],
  conquest: ['#7fa6e3', () => `${P('M24 40l30-16 40 10 30-12 46 18-8 40 12 30-40 16-34-10-36 12-30-26 6-30z', '#9cc98a')}${P('M70 36l18 40 40-6M88 76l-20 34', 'none', 'stroke-width="3"')}${C(60, 56, 9, '#e07a5f')}${C(130, 58, 9, '#d9b25f')}${C(100, 100, 9, '#b7a3e0')}`],
  imposter: ['#b7a3e0', () => `${person(50, 76, '#7fb8a4')}${person(100, 70, '#e07a5f')}${person(150, 76, '#7fb8a4')}${C(100, 26, 12, CR)}${T(100, 32, 16, '?')}`],
  sketch: ['#7fb8a4', () => `${R(30, 20, 110, 90, '#fff', 6)}${P('M54 86q20-40 40-10t30-30', 'none', 'stroke="#e07a5f" stroke-width="6"')}${P('M150 30l20 20-50 50-24 4 4-24z', '#d9b25f')}`],
  charades: ['#e7a6b8', () => `${person(80, 76, '#7fa6e3', 1.3)}${P('M66 74l-22-24M94 74l22-30', 'none', 'stroke-width="6"')}${R(122, 74, 56, 40, CR, 8)}${T(150, 100, 22, '?')}`],
  hum: ['#d9b25f', () => `${C(70, 74, 30, '#e8c39e')}${C(70, 84, 7, K)}${P('M110 50q10-10 20 0t20 0M110 74q10-10 20 0t20 0M110 98q10-10 20 0t20 0', 'none', 'stroke-width="5"')}`]
};

export const hasThumb = k => !!ART[k];
export function thumb(k, label = '') {
  const a = ART[k] || [CR, () => T(100, 80, 40, '?')];
  return `<svg class="thumb" viewBox="0 0 200 140" role="img" aria-label="${label}"><rect x="2" y="2" width="196" height="136" rx="18" fill="${a[0]}" stroke="${K}" stroke-width="4"/><g clip-path="inset(0 round 18px)">${a[1]()}</g></svg>`;
}
