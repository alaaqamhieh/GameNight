// Midnight Conquest map: the Middle East. Country shapes come from Natural Earth (see conquest-geo.js);
// big countries are split into regions named after a major city.
import { GEO } from './conquest-geo.js';

export const REALMS = {
  turkey: { name: 'Turkey & Cyprus', bonus: 2, tone: '#9fc4d8' },
  levant: { name: 'The Levant', bonus: 4, tone: '#8fd18a' },
  iraq: { name: 'Iraq & Kuwait', bonus: 3, tone: '#ffb26b' },
  arabia: { name: 'Saudi & Yemen', bonus: 4, tone: '#f2d675' },
  gulf: { name: 'Gulf States', bonus: 2, tone: '#7fe0d0' },
  nafrica: { name: 'North Africa', bonus: 4, tone: '#f0a0b8' },
  iran: { name: 'Iran', bonus: 4, tone: '#c3b0f2' }
};

const T = {
  ist: ['Istanbul', 'turkey'], ank: ['Ankara', 'turkey'], erz: ['Gaziantep', 'turkey'], cyp: ['Cyprus', 'turkey'],
  alp: ['Aleppo', 'levant'], dam: ['Damascus', 'levant'], leb: ['Lebanon', 'levant'], pal: ['Palestine', 'levant'], jor: ['Jordan', 'levant'],
  mos: ['Mosul', 'iraq'], bag: ['Baghdad', 'iraq'], bas: ['Basra', 'iraq'], kuw: ['Kuwait', 'iraq'],
  hej: ['Jeddah', 'arabia'], njd: ['Riyadh', 'arabia'], asi: ['Abha', 'arabia'], san: ['Sanaa', 'arabia'], had: ['Aden', 'arabia'],
  ahs: ['Dammam', 'gulf'], qat: ['Qatar & Bahrain', 'gulf'], uae: ['UAE', 'gulf'], omn: ['Oman', 'gulf'],
  cai: ['Cairo', 'nafrica'], sin: ['Sinai', 'nafrica'], asw: ['Aswan', 'nafrica'], tri: ['Tripoli', 'nafrica'], ben: ['Benghazi', 'nafrica'], sud: ['Khartoum', 'nafrica'],
  teh: ['Tehran', 'iran'], msh: ['Mashhad', 'iran'], isf: ['Isfahan', 'iran'], ahv: ['Ahvaz', 'iran'], shi: ['Shiraz', 'iran'], ker: ['Bandar Abbas', 'iran']
};
// sea crossings (land borders come from the shapes)
export const LANES = [['cyp', 'ank'], ['cyp', 'leb'], ['sin', 'hej'], ['asw', 'hej'], ['sud', 'hej'], ['shi', 'qat'], ['ker', 'uae'], ['ker', 'omn']];

// badge spots moved into open sea where small places sit too close together
const AT_FIX = { cyp: [[425, 165], null], leb: [[441, 203], [478, 186]], pal: [[417, 235], [456.1, 250.8]] };
const NAME_LEFT = new Set(['cyp', 'leb', 'pal']);
// each region is nudged a little apart from its neighbours, so a dark gap and a coloured rim show where regions meet
export const REALM_OFF = { turkey: [0, -8], levant: [-7, 0], iraq: [5, -3], arabia: [0, 7], gulf: [9, 7], nafrica: [-7, 4], iran: [11, -2] };
const shift = (pt, r) => pt && [Math.round((pt[0] + REALM_OFF[r][0]) * 10) / 10, Math.round((pt[1] + REALM_OFF[r][1]) * 10) / 10];
export const TERR = {};
for (const [id, [name, realm]] of Object.entries(T)) {
  const g = GEO.terr[id], [at, real] = AT_FIX[id] || [g.at, g.real];
  TERR[id] = { id, name, realm, at: shift(at, realm), real: shift(real, realm), adj: new Set(GEO.adj[id] || []) };
}
LANES.forEach(([a, b]) => { TERR[a].adj.add(b); TERR[b].adj.add(a); });
for (const t of Object.values(TERR)) t.adj = [...t.adj].sort();
export const IDS = Object.keys(TERR);
export const realmOf = id => TERR[id].realm;
export const realmIds = realm => IDS.filter(id => TERR[id].realm === realm);
export const VIEW = GEO.view;
const f1 = n => Math.round(n * 10) / 10;

// static layers
const spot = id => TERR[id].real || TERR[id].at;
const LANE_SVG = LANES.map(([a, b]) => { const [x1, y1] = spot(a), [x2, y2] = spot(b); return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`; }).join('');
const SEA_SVG = GEO.seas.filter(([n]) => n !== 'The Gulf').map(([n, x, y]) => `<text x="${x}" y="${y}">${n}</text>`).join('');
const PTR_SVG = IDS.filter(id => TERR[id].real).map(id => `<line x1="${TERR[id].real[0]}" y1="${TERR[id].real[1]}" x2="${TERR[id].at[0]}" y2="${TERR[id].at[1]}"/><circle cx="${TERR[id].real[0]}" cy="${TERR[id].real[1]}" r="2.5"/>`).join('');
// region rim: the region's territories stroked underneath, so only the outer edge shows, in the region's colour
const RIM = Object.fromEntries(Object.keys(REALMS).map(r => [r, IDS.filter(id => TERR[id].realm === r).map(id => GEO.terr[id].d).join('')]));
// legend in the empty Sahara corner: realm colour (used for place names) and its bonus
const REALM_SVG = `<rect x="14" y="478" width="236" height="${30 + Object.keys(REALMS).length * 24}" rx="12"/><text class="hd" x="28" y="502">REGIONS · BONUS ARMIES</text>` +
  Object.values(REALMS).map((R, i) => `<g transform="translate(28 ${526 + i * 24})" style="--rc:${R.tone}"><circle cx="6" cy="-5" r="6"/><text x="20" y="0">${R.name}</text><text class="b" x="218" y="0">+${R.bonus}</text></g>`).join('');

// Draw the board. view: { plus:{id:n} armies just placed, big: larger badges (phones), anim:{id:{k:'up'|'down'|'cap'}},
//   arrow:{from,to,color}, own:{id:fid}, arm:{id:n}, color:fid=>css, sel, targets:[ids], hot:[ids], names:bool, dim:[ids] }
export function mapSVG(v) {
  const col = id => v.own?.[id] != null ? v.color(v.own[id]) : '#3a3122';
  const tg = new Set(v.targets || []), hot = new Set(v.hot || []), dim = new Set(v.dim || []), an = v.anim || {};
  const terr = id => `<path class="cq-t ${v.sel === id ? 'sel' : ''} ${tg.has(id) ? 'tgt' : ''} ${hot.has(id) ? 'hot' : ''} ${dim.has(id) ? 'dim' : ''}${an[id]?.k === 'cap' ? ' a-cap' : ''}" data-t="${id}" style="--fc:${col(id)}" d="${GEO.terr[id].d}"/>`;
  const land = Object.keys(REALMS).map(r => `<g class="cq-rg" transform="translate(${REALM_OFF[r].join(' ')})" style="--rc:${REALMS[r].tone}"><path class="rim" d="${RIM[r]}"/>${realmIds(r).map(terr).join('')}</g>`).join('');
  const badges = IDS.map(id => {
    const t = TERR[id], [x, y] = t.at, n = v.arm?.[id] ?? 0;
    return `<g class="cq-b ${v.sel === id ? 'sel' : ''}${an[id] ? ' a-' + an[id].k : ''}" data-t="${id}" transform="translate(${x} ${y})${v.big ? ' scale(1.3)' : ''}"><circle r="${n >= 10 ? 15 : 13}" style="--fc:${col(id)}"/><text y="5.3">${n}</text>${v.plus?.[id] ? `<text class="plus" y="-19">+${v.plus[id]}</text>` : ''}${v.names ? `<text class="nm" ${NAME_LEFT.has(id) ? 'x="-17" y="4"' : 'y="28"'} style="fill:${REALMS[t.realm].tone}${NAME_LEFT.has(id) ? ';text-anchor:end' : ''}">${t.name}</text>` : ''}</g>`;
  }).join('');
  return `<svg class="cq-map" viewBox="${VIEW}" role="img" aria-label="Map of the Middle East">
    <path class="cq-bg" d="${GEO.bg}"/><g class="cq-seas">${SEA_SVG}</g><g class="cq-lanes">${LANE_SVG}</g>${land}
    <g class="cq-ptr">${PTR_SVG}</g><g class="cq-realms">${REALM_SVG}</g>${v.arrow ? arrowSVG(v.arrow) : ''}${badges}</svg>`;
}

// curved attack arrow between two territories
export function arrowSVG({ from, to, color }) {
  const [x1, y1] = TERR[from].at, [x2, y2] = TERR[to].at, dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy) || 1;
  const ux = dx / d, uy = dy / d, sx = x1 + ux * 16, sy = y1 + uy * 16, ex = x2 - ux * 19, ey = y2 - uy * 19;
  const mx = (sx + ex) / 2 - uy * d * .22, my = (sy + ey) / 2 + ux * d * .22;
  const ang = Math.atan2(ey - my, ex - mx), h = 13;
  const head = [[ex + Math.cos(ang) * 3, ey + Math.sin(ang) * 3], [ex - Math.cos(ang - .5) * h, ey - Math.sin(ang - .5) * h], [ex - Math.cos(ang + .5) * h, ey - Math.sin(ang + .5) * h]].map(p => p.map(f1).join(',')).join(' ');
  const p = `M${f1(sx)} ${f1(sy)}Q${f1(mx)} ${f1(my)} ${f1(ex)} ${f1(ey)}`;
  return `<g class="cq-arrow" style="--ac:${color}"><path class="halo" d="${p}"/><path class="shaft" d="${p}"/><polygon points="${head}"/></g>`;
}

// Two-finger pinch to zoom, drag to pan (when zoomed in), mouse wheel zoom on computers.
// st keeps the view between re-renders: { vb:[x,y,w,h] | null }. A drag never counts as a tap.
export function attachZoom(svg, st, onChange = () => {}) {
  if (!svg) return;
  const [bx, by, bw, bh] = VIEW.split(' ').map(Number), minW = bw / 3.5;
  const clamp = v => { let [x, y, w, h] = v; w = Math.max(minW, Math.min(bw, w)); h = w * bh / bw; x = Math.max(bx, Math.min(bx + bw - w, x)); y = Math.max(by, Math.min(by + bh - h, y)); return [x, y, w, h]; };
  const apply = () => { svg.setAttribute('viewBox', (st.vb || [bx, by, bw, bh]).map(n => Math.round(n * 10) / 10).join(' ')); svg.classList.toggle('zoomed', !!st.vb); svg.style.touchAction = st.vb ? 'none' : 'pan-y'; };
  const set = v => { v = clamp(v); st.vb = v[2] >= bw - 1 ? null : v; apply(); onChange(); };
  const toSvg = (cx, cy, v) => { const r = svg.getBoundingClientRect(); return [v[0] + (cx - r.left) / r.width * v[2], v[1] + (cy - r.top) / r.height * v[3]]; };
  apply();
  const pts = new Map(); let g = null, moved = false;
  const snap = () => { const p = [...pts.values()], v = st.vb || [bx, by, bw, bh];
    if (p.length >= 2) { const mx = (p[0].x + p[1].x) / 2, my = (p[0].y + p[1].y) / 2; g = { v, d: Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) || 1, anchor: toSvg(mx, my, v) }; }
    else if (p.length === 1) g = { v, x: p[0].x, y: p[0].y }; else g = null; };
  svg.addEventListener('pointerdown', e => { pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pts.size === 1) moved = false; snap(); });
  svg.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId) || !g) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const p = [...pts.values()], r = svg.getBoundingClientRect();
    if (p.length >= 2 && g.d) {
      moved = true;
      const d = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) || 1, w = g.v[2] * g.d / d, h = w * bh / bw;
      const mx = (p[0].x + p[1].x) / 2, my = (p[0].y + p[1].y) / 2;
      set([g.anchor[0] - (mx - r.left) / r.width * w, g.anchor[1] - (my - r.top) / r.height * h, w, h]);
    } else if (p.length === 1 && g.x != null && st.vb) {
      const dx = p[0].x - g.x, dy = p[0].y - g.y; if (Math.hypot(dx, dy) > 6) moved = true;
      if (moved) set([g.v[0] - dx / r.width * g.v[2], g.v[1] - dy / r.height * g.v[3], g.v[2], g.v[3]]);
    }
  });
  const up = e => { pts.delete(e.pointerId); snap(); };
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  svg.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
  svg.addEventListener('wheel', e => { e.preventDefault(); const v = st.vb || [bx, by, bw, bh], k = Math.exp(e.deltaY * .0015), a = toSvg(e.clientX, e.clientY, v); const w = v[2] * k, h = w * bh / bw; set([a[0] - (a[0] - v[0]) * k, a[1] - (a[1] - v[1]) * k, w, h]); }, { passive: false });
}
// zoom buttons: k < 1 zooms in around the middle, null resets
export function zoomBy(st, k) {
  const [bx, by, bw, bh] = VIEW.split(' ').map(Number);
  if (k == null) { st.vb = null; return; }
  const v = st.vb || [bx, by, bw, bh], cx = v[0] + v[2] / 2, cy = v[1] + v[3] / 2, w = Math.max(bw / 3.5, Math.min(bw, v[2] * k)), h = w * bh / bw;
  st.vb = w >= bw - 1 ? null : [Math.max(bx, Math.min(bx + bw - w, cx - w / 2)), Math.max(by, Math.min(by + bh - h, cy - h / 2)), w, h];
}
