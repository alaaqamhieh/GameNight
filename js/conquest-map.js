// Midnight Conquest map: "The Lantern Isles", an original hex-tile archipelago.
// Each letter in GRID is one hex of a territory; '.' is sea. Pointy-top hexes, odd rows shifted right.
const GRID = [
  '............................',
  '....DDDB.........HHFFFFJJ...',
  '.AAADDDBBB......IHHHFFFJJJJ.',
  'AAAAEDDBBC.....IIHHGGKKJJJJ.',
  'AAAAEEECCC.....IIIHGGGKKJJJ.',
  '.AAEEEECCC.......IGGGKKKJJ..',
  '........C...LNN....GG.......',
  '..........LLLNNNO......ZZa..',
  '......PP..LLLNNNOO....ZZZaa.',
  '..RPPPPQ..MMMNNOOO...bZZaaa.',
  '.RRRPPPQQ..MMMNOO....bbccaa.',
  'RRRSPPQQQ..MM.......bbcccdd.',
  'RRRSSTTQQ...WWWV.UUU.bbccddd',
  'RRSSTTTQQ.WWWWVVUUUXX.ccddd.',
  '.RSSSTTT...WWWVVVUYYXX..ddd.',
  '....TTT.....WVVVVYYY........',
  '..............VVVY..........'
];

export const REALMS = {
  frost: { name: 'Frostmark', bonus: 3, tone: '#9fc4d8' },
  thorn: { name: 'Thornwood', bonus: 4, tone: '#8fb27a' },
  ember: { name: 'Emberlands', bonus: 3, tone: '#d9825b' },
  salt: { name: 'Saltmarsh', bonus: 3, tone: '#7fb8a4' },
  sun: { name: 'Sunreach', bonus: 4, tone: '#e9c46a' },
  dusk: { name: 'Duskfall', bonus: 3, tone: '#b7a3e0' }
};

const T = {
  A: ['Glacier Bay', 'frost'], B: ['Rime Peaks', 'frost'], C: ['Whitecliff', 'frost'], D: ['Snowhold', 'frost'], E: ['Icefen', 'frost'],
  F: ['Briar Gate', 'thorn'], G: ['Mossvale', 'thorn'], H: ['Elderglen', 'thorn'], I: ['Bramble Coast', 'thorn'], J: ['Wolfwood', 'thorn'], K: ['Hollow Oak', 'thorn'],
  L: ['Cinder Pass', 'ember'], M: ['Ashford', 'ember'], N: ['Forge Heart', 'ember'], O: ['Kilnmouth', 'ember'],
  P: ['Reedwater', 'salt'], Q: ['Gullhaven', 'salt'], R: ['Tidemoor', 'salt'], S: ['Brine Flats', 'salt'], T: ['Shellstrand', 'salt'],
  U: ['Goldsands', 'sun'], V: ['Dune Sea', 'sun'], W: ['Oasis Rise', 'sun'], X: ['Sunspire', 'sun'], Y: ['Amber Coast', 'sun'],
  Z: ['Twilight Reach', 'dusk'], a: ['Starfall', 'dusk'], b: ['Shadow Quay', 'dusk'], c: ['Gloam Hills', 'dusk'], d: ['Nightharbor', 'dusk']
};
// Sea routes between islands (land borders are found from the grid)
export const LANES = [['C', 'L'], ['C', 'I'], ['E', 'P'], ['I', 'N'], ['K', 'Z'], ['L', 'Q'], ['O', 'V'], ['O', 'b'], ['Q', 'W']];

// ---------- derived geometry ----------
const S = 10, HW = Math.sqrt(3) * S;           // hex radius and width
const at = (c, r) => GRID[r]?.[c] ?? '.';
// neighbour offsets in edge order E, SE, SW, W, NW, NE
const NB = r => r & 1 ? [[1, 0], [1, 1], [0, 1], [-1, 0], [0, -1], [1, -1]] : [[1, 0], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1]];
const center = (c, r) => [HW * (c + (r & 1 ? .5 : 0)) + HW / 2, 1.5 * S * r + S];
const corner = (x, y, k) => { const a = Math.PI / 180 * (-30 + 60 * k); return [x + S * Math.cos(a), y + S * Math.sin(a)]; };
const f1 = n => Math.round(n * 10) / 10;

export const TERR = {};
for (const [id, [name, realm]] of Object.entries(T)) TERR[id] = { id, name, realm, cells: [], adj: new Set() };
const cells = [];
for (let r = 0; r < GRID.length; r++) for (let c = 0; c < GRID[r].length; c++) {
  const id = at(c, r); if (id === '.') continue;
  const [x, y] = center(c, r); cells.push({ id, c, r, x, y }); TERR[id].cells.push([x, y]);
  NB(r).forEach(([dc, dr]) => { const o = at(c + dc, r + dr); if (o !== '.' && o !== id) TERR[id].adj.add(o); });
}
LANES.forEach(([a, b]) => { TERR[a].adj.add(b); TERR[b].adj.add(a); });
for (const t of Object.values(TERR)) {
  // label spot: the cell nearest the territory's middle
  const mx = t.cells.reduce((s, p) => s + p[0], 0) / t.cells.length, my = t.cells.reduce((s, p) => s + p[1], 0) / t.cells.length;
  t.at = t.cells.reduce((b, p) => (p[0] - mx) ** 2 + (p[1] - my) ** 2 < (b[0] - mx) ** 2 + (b[1] - my) ** 2 ? p : b);
  t.adj = [...t.adj].sort();
}
export const IDS = Object.keys(TERR);
export const realmOf = id => TERR[id].realm;
export const realmIds = realm => IDS.filter(id => TERR[id].realm === realm);

const minY = Math.min(...cells.map(c => c.y)) - S - 8, maxY = Math.max(...cells.map(c => c.y)) + S + 8;
const minX = Math.min(...cells.map(c => c.x)) - HW / 2 - 4, maxX = Math.max(...cells.map(c => c.x)) + HW / 2 + 4;
export const VIEW = `${f1(minX)} ${f1(minY)} ${f1(maxX - minX)} ${f1(maxY - minY)}`;

// static layers, built once: hex outlines per territory, inner borders, coasts, sea lanes
const hexPts = (x, y) => Array.from({ length: 6 }, (_, k) => corner(x, y, k).map(f1).join(',')).join(' ');
const inner = [], coast = [];
for (const cl of cells) NB(cl.r).forEach(([dc, dr], k) => {
  const o = at(cl.c + dc, cl.r + dr); if (o === cl.id) return;
  const [a, b] = [corner(cl.x, cl.y, k), corner(cl.x, cl.y, (k + 1) % 6)];
  const seg = `M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}`;
  if (o === '.') coast.push(seg); else if (cl.id < o) inner.push(seg);
});
const HEX = {}; for (const cl of cells) (HEX[cl.id] ||= []).push(hexPts(cl.x, cl.y));
const laneLine = ([a, b]) => {
  let best = null;
  for (const p of TERR[a].cells) for (const q of TERR[b].cells) { const d = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2; if (!best || d < best.d) best = { d, p, q }; }
  return `<line x1="${f1(best.p[0])}" y1="${f1(best.p[1])}" x2="${f1(best.q[0])}" y2="${f1(best.q[1])}"/>`;
};
const LANE_SVG = LANES.map(laneLine).join('');
// realm name spots, in grid columns/rows (kept in open sea)
const LABEL_AT = { frost: [5, 0], thorn: [20.5, 0], ember: [12.3, 5.75], salt: [2.8, 15.9], sun: [10.6, 15.8], dusk: [25, 14.9] };
const REALM_LABEL = Object.entries(REALMS).map(([k, R]) => { const [c, r] = LABEL_AT[k], x = HW * c + HW / 2, y = 1.5 * S * r + S; return `<text x="${f1(x)}" y="${f1(y + 2.5)}">${R.name.toUpperCase()} +${R.bonus}</text>`; }).join('');

// Draw the board. view: { plus:{id:n} armies just placed, big: larger army badges (phones), own:{id:fid}, arm:{id:n}, color:fid=>css, sel, targets:[ids], hot:[ids], names:bool, dim:[ids] }
export function mapSVG(v) {
  const col = id => v.own?.[id] != null ? v.color(v.own[id]) : '#3a3122';
  const tg = new Set(v.targets || []), hot = new Set(v.hot || []), dim = new Set(v.dim || []);
  const an = v.anim || {};
  const land = IDS.map(id => `<g class="cq-t ${v.sel === id ? 'sel' : ''} ${tg.has(id) ? 'tgt' : ''} ${hot.has(id) ? 'hot' : ''} ${dim.has(id) ? 'dim' : ''}${an[id]?.k === 'cap' ? ' a-cap' : ''}" data-t="${id}" style="--fc:${col(id)}">${HEX[id].map(p => `<polygon points="${p}"/>`).join('')}</g>`).join('');
  const badges = IDS.map(id => {
    const t = TERR[id], [x, y] = t.at, n = v.arm?.[id] ?? 0;
    return `<g class="cq-b ${v.sel === id ? 'sel' : ''}${an[id] ? ' a-' + an[id].k : ''}" data-t="${id}" transform="translate(${f1(x)} ${f1(y)})${v.big ? ' scale(1.45)' : ''}"><circle r="${n >= 10 ? 8.2 : 7.2}" style="--fc:${col(id)}"/><text y="3.3">${n}</text>${v.plus?.[id] ? `<text class="plus" y="-9.5">+${v.plus[id]}</text>` : ''}${v.names ? `<text class="nm" y="${f1(15.5)}">${t.name}</text>` : ''}</g>`;
  }).join('');
  return `<svg class="cq-map" viewBox="${VIEW}" role="img" aria-label="Map of the Lantern Isles">
    <g class="cq-lanes">${LANE_SVG}</g>${land}
    <path class="cq-inner" d="${inner.join('')}"/><path class="cq-coast" d="${coast.join('')}"/>
    <g class="cq-realms">${REALM_LABEL}</g>${v.arrow ? arrowSVG(v.arrow) : ''}${badges}</svg>`;
}

// curved attack arrow between two territories
export function arrowSVG({ from, to, color }) {
  const [x1, y1] = TERR[from].at, [x2, y2] = TERR[to].at, dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy) || 1;
  const ux = dx / d, uy = dy / d, sx = x1 + ux * 9, sy = y1 + uy * 9, ex = x2 - ux * 11, ey = y2 - uy * 11;
  const mx = (sx + ex) / 2 - uy * d * .22, my = (sy + ey) / 2 + ux * d * .22;
  const ang = Math.atan2(ey - my, ex - mx), h = 6;
  const head = [[ex + Math.cos(ang) * 2, ey + Math.sin(ang) * 2], [ex - Math.cos(ang - .5) * h, ey - Math.sin(ang - .5) * h], [ex - Math.cos(ang + .5) * h, ey - Math.sin(ang + .5) * h]].map(p => p.map(f1).join(',')).join(' ');
  return `<g class="cq-arrow" style="--ac:${color}"><path class="halo" d="M${f1(sx)} ${f1(sy)}Q${f1(mx)} ${f1(my)} ${f1(ex)} ${f1(ey)}"/><path class="shaft" d="M${f1(sx)} ${f1(sy)}Q${f1(mx)} ${f1(my)} ${f1(ex)} ${f1(ey)}"/><polygon points="${head}"/></g>`;
}
