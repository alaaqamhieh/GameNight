// Midnight Conquest map: the Middle East. Country shapes come from Natural Earth (see conquest-geo.js);
// big countries are split into regions named after a major city.
import ME from './maps/me.js';

export const REALMS = {}, TERR = {}, IDS = [], LANES = [], REALM_OFF = {};
export let VIEW = '0 0 100 100', MAP = null;
let GEO = null, NAME_LEFT = new Set(), LAB = [{}, {}];
// other modules keep things that depend on the map (missions, events, camera bounds) and refresh them here
const hooks = [];
export const onMap = f => { hooks.push(f); if (MAP) f(MAP); };

export const realmOf = id => TERR[id].realm;
export const realmIds = realm => IDS.filter(id => TERR[id].realm === realm);
const f1 = n => Math.round(n * 10) / 10;

// static layers
const spot = id => TERR[id].real || TERR[id].at;
let LANE_SVG = '', SEA_SVG = '', PTR_SVG = '', RIM = {}, LEG = [14, 478, 1];
// legend in an empty corner: realm colour (used for place names), its bonus, and who holds it all
const legend = held => `<g transform="translate(${LEG[0]} ${LEG[1]}) scale(${LEG[2]})"><rect x="0" y="0" width="236" height="${30 + Object.keys(REALMS).length * 24}" rx="12"/><text class="hd" x="14" y="24">REGIONS · BONUS ARMIES</text>` +
  Object.entries(REALMS).map(([k, R], i) => `<g transform="translate(14 ${48 + i * 24})" style="--rc:${R.tone}"><circle cx="6" cy="-5" r="6"/><text x="20" y="0">${R.name}</text>${held[k] ? `<circle class="own" cx="188" cy="-5" r="5" style="fill:${held[k]}"/>` : ''}<text class="b" x="218" y="0">+${R.bonus}</text></g>`).join('') + '</g>';
// a sea lane; on a world map a lane that would cross the whole board goes off both edges instead (the map wraps)
function laneSVG(a, b) {
  const [x1, y1] = spot(a), [x2, y2] = spot(b), [vx, , vw] = VIEW.split(' ').map(Number);
  if (MAP.wrap && Math.abs(x2 - x1) > vw / 2) { const [l, r] = x1 < x2 ? [[x1, y1], [x2, y2]] : [[x2, y2], [x1, y1]], ym = (y1 + y2) / 2; return `<line x1="${l[0]}" y1="${l[1]}" x2="${vx}" y2="${ym}"/><line x1="${r[0]}" y1="${r[1]}" x2="${vx + vw}" y2="${ym}"/>`; }
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
}

// ---------- maps ----------
// Each map lives in js/maps/: its shapes (GEO), names, regions, sea lanes and a few layout tweaks.
export const MAPS = { me: 'Middle East', arab: 'Arab world', europe: 'Europe', world: 'World' };
const loaders = { arab: () => import('./maps/arab.js'), world: () => import('./maps/world.js'), europe: () => import('./maps/europe.js') };
export function useMap(cfg) {
  MAP = cfg; GEO = cfg.GEO; VIEW = GEO.view; [VX, VY, VW, VH] = VIEW.split(' ').map(Number);
  for (const o of [REALMS, TERR, REALM_OFF]) for (const k in o) delete o[k];
  Object.assign(REALMS, cfg.REALMS); Object.assign(REALM_OFF, cfg.REALM_OFF || {});
  for (const r in REALMS) REALM_OFF[r] ||= [0, 0];
  NAME_LEFT = new Set(cfg.NAME_LEFT || []);
  const shift = (pt, r) => pt && [Math.round((pt[0] + REALM_OFF[r][0]) * 10) / 10, Math.round((pt[1] + REALM_OFF[r][1]) * 10) / 10];
  for (const [id, [name, realm]] of Object.entries(cfg.T)) {
    const g = GEO.terr[id], B = (cfg.BADGE || {})[id], [at, real] = (cfg.AT_FIX || {})[id] || (B ? [B, g.real || g.at] : [g.at, g.real]);
    TERR[id] = { id, name, realm, at: shift(at, realm), real: shift(real, realm), adj: new Set(GEO.adj[id] || []) };
  }
  LANES.length = 0; LANES.push(...(cfg.LANES || []));
  LANES.forEach(([a, b]) => { TERR[a].adj.add(b); TERR[b].adj.add(a); });
  LAB = [placeNames(1, 13, true), placeNames(1.3, 14, false)];
  for (const t of Object.values(TERR)) t.adj = [...t.adj].sort();
  IDS.length = 0; IDS.push(...Object.keys(TERR));
  LANE_SVG = LANES.map(([a, b]) => laneSVG(a, b)).join('');
  SEA_SVG = GEO.seas.filter(([n]) => !(cfg.SEA_HIDE || []).includes(n)).map(([n, x, y], i) => { [x, y] = (cfg.SEA_AT || {})[n] || [x, y]; return `<text x="${x}" y="${y}"${cfg.seaSize ? ` style="font-size:${cfg.seaSize}px"` : ''}>${n}</text>`; }).join('');
  PTR_SVG = IDS.filter(id => TERR[id].real).map(id => `<line x1="${TERR[id].real[0]}" y1="${TERR[id].real[1]}" x2="${TERR[id].at[0]}" y2="${TERR[id].at[1]}"/><circle cx="${TERR[id].real[0]}" cy="${TERR[id].real[1]}" r="2.5"/>`).join('');
  RIM = Object.fromEntries(Object.keys(REALMS).map(r => [r, IDS.filter(id => TERR[id].realm === r).map(id => GEO.terr[id].d).join('')]));
  LEG = cfg.legend || [14, VH - 30 - Object.keys(REALMS).length * 24 - 14, 1];
  DEFS = makeDefs(); TEX = null; RELIEF = null;
  hooks.forEach(f => f(cfg));
}
// Place each territory's name where it overlaps the fewest other names, army numbers and soldiers.
// Worked out once per map: s is the badge scale (phones draw badges 1.3x), fs the font size, figs whether soldiers stand to the right.
function placeNames(s, fs, figs) {
  const ids = Object.keys(TERR), at = id => TERR[id].at;
  const C = [[0, 28, 'middle'], [0, -23, 'middle'], [-17, 4, 'end'], [17, 4, 'start'], [11, 26, 'start'], [-11, 26, 'end'], [11, -21, 'start'], [-11, -21, 'end'], [0, 40, 'middle'], [0, -35, 'middle']];
  const box = (id, [dx, dy, an]) => { const [x, y] = at(id), w = TERR[id].name.length * fs * .58, X = x + s * dx, Y = y + s * dy, x0 = an === 'middle' ? X - w / 2 : an === 'end' ? X - w : X; return [x0, Y - fs * .8, x0 + w, Y + fs * .25]; };
  const ov = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
  const fixed = ids.flatMap(id => { const [x, y] = at(id), r = 15 * s, o = [[x - r, y - r, x + r, y + r]]; if (figs) o.push([x + 10 * s, y - 19 * s, x + 42 * s, y + 5 * s]); return o; });
  const crowd = id => ids.filter(o => o !== id && Math.hypot(at(o)[0] - at(id)[0], at(o)[1] - at(id)[1]) < 90 * s).length;
  const placed = [], out = {};
  for (const id of [...ids].sort((a, b) => crowd(b) - crowd(a))) {
    const cands = NAME_LEFT.has(id) ? [C[2], ...C.filter(c => c !== C[2])] : C;
    let best = null, bs = Infinity;
    cands.forEach((c, i) => {
      const b = box(id, c); let sc = i * 4;
      for (const f of fixed) sc += ov(b, f) * 3;
      for (const p of placed) sc += ov(b, p) * 4;
      sc += (Math.max(0, VX - b[0]) + Math.max(0, b[2] - VX - VW) + Math.max(0, VY - b[1]) + Math.max(0, b[3] - VY - VH)) * fs * 3;
      if (sc < bs) { bs = sc; best = c; }
    });
    placed.push(box(id, best)); out[id] = best;
  }
  return out;
}
// switch to a map; the Middle East is built in, the others load the first time they are picked
export const mapReady = key => (MAP?.key || 'me') === (MAPS[key] ? key : 'me');
export async function loadMap(key) {
  key = MAPS[key] ? key : 'me';
  if (mapReady(key)) return MAP;
  const cfg = key === 'me' ? ME : (await loaders[key]()).default;
  useMap(cfg); return MAP;
}
// Map themes picked in setup
export const LOOKS = { classic: 'Midnight', desert: 'Desert sun', parchment: 'Old map', night: 'Starless night' };

// Relief: a lit noise texture made once in the browser (no image files). Mountains in the north and east,
// dune ripples across Arabia and the Sahara. Drawn as light and shadow over the owner colours.
let TEX = null;
function noiseFn(seed) {
  const h = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + seed; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const sm = t => t * t * (3 - 2 * t);
  return (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = sm(x - xi), yf = sm(y - yi);
    const a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1);
    return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf; };
}
let RELIEF = null;
export const reliefField = () => { if (TEX === null) TEX = makeTexture() || ''; return RELIEF; };
function makeTexture() {
  if (typeof document === 'undefined') return null;
  try {
    const [, , VW, VH] = VIEW.split(' ').map(Number), W = 560, H = Math.round(W * VH / VW), sx = VW / W;
    const n1 = noiseFn(17), n2 = noiseFn(91), hgt = new Float32Array(W * H);
    const cl = v => Math.max(0, Math.min(1, v));
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const mx = x * sx, my = y * sx; let f = 0, a = .5, fr = 1 / 90;
      for (let o = 0; o < 5; o++) { f += a * n1(mx * fr, my * fr); a *= .45; fr *= 2.05; }
      let r = 0; a = .6; fr = 1 / 48;
      for (let o = 0; o < 4; o++) { const v = 1 - Math.abs(2 * n2(mx * fr, my * fr) - 1); r += a * v * v; a *= .5; fr *= 2.1; }
      // where the big ranges and sand seas sit, from the map's own list
      const [mtn, dune] = MAP.relief(mx, my, cl);
      const rip = Math.sin((mx * .8 + my * .45) * .16 + f * 9) * .05;
      hgt[y * W + x] = f * (.22 + mtn * .3) + r * (.06 + mtn * 1.25) + rip * dune * 1.4;
    }
    RELIEF = { W, H, hgt }; // the 3D board raises its mountains from the same heights
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d'), img = g.createImageData(W, H), px = img.data;
    const L = [-.55, -.65, .52], k = 1 / Math.hypot(...L), lx = L[0] * k, ly = L[1] * k, lz = L[2] * k;
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const i = y * W + x, dx = (hgt[i + 1] - hgt[i - 1]) * 9, dy = (hgt[i + W] - hgt[i - W]) * 9, nz = 1 / Math.hypot(dx, dy, 1);
      const s = (-dx * lx - dy * ly + lz) * nz - lz, o = i * 4;
      if (s > 0) { px[o] = 255; px[o + 1] = 246; px[o + 2] = 222; px[o + 3] = Math.min(150, s * 520); }
      else { px[o] = 10; px[o + 1] = 8; px[o + 2] = 6; px[o + 3] = Math.min(165, -s * 560); }
    }
    g.putImageData(img, 0, 0);
    const bin = atob(cv.toDataURL('image/png').split(',')[1]), u = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    return URL.createObjectURL(new Blob([u], { type: 'image/png' }));
  } catch { return null; }
}
let DEFS = '';
const makeDefs = () => {
  const shapes = Object.keys(REALMS).map(r => `<path id="cqr-${r}" d="${RIM[r]}"/><clipPath id="cqc-${r}"><use href="#cqr-${r}"/></clipPath>`).join('');
  // a small original soldier: helmet, tunic in the side's colour, shield and spear
  const sol = `<symbol id="cqsol" viewBox="0 0 11 19"><ellipse cx="5" cy="18" rx="4.4" ry="1" fill="#000" opacity=".45"/><path d="M9.3 .6v16.8" stroke="#e8dcc0" stroke-width="1"/><path d="M8.6 .9l.7-1 .7 1z" fill="#e8dcc0"/><path d="M3.3 12.8v4.6M6.6 12.8v4.6" stroke="#1d1a16" stroke-width="1.5" stroke-linecap="round"/><path d="M2.1 6.2h5.6l.9 6.8H1.2z" fill="currentColor" stroke="#0b0b0f" stroke-width=".7"/><circle cx="4.9" cy="3.6" r="2.2" fill="#e9c9a1"/><path d="M2.5 3.3a2.4 2.4 0 0 1 4.8 0z" fill="#4b4d55"/><ellipse cx="2.4" cy="9.3" rx="2.1" ry="2.8" fill="currentColor" stroke="#f3ead7" stroke-width=".7"/></symbol>`;
  const sea = `<radialGradient id="cqsea" cx="45%" cy="40%" r="75%"><stop offset="0" class="s1"/><stop offset="1" class="s2"/></radialGradient>`;
  return `<defs>${sea}<path id="cqbgp" d="${GEO.bg}"/><clipPath id="cqc-bg"><use href="#cqbgp"/></clipPath>${shapes}${sol}</defs>`;
};
let VX = 0, VY = 0, VW = 100, VH = 100;
const tex = (cls, clip, off = [0, 0]) => TEX ? `<image class="cq-tex ${cls}" href="${TEX}" x="${VX - off[0]}" y="${VY - off[1]}" width="${VW}" height="${VH}" preserveAspectRatio="none" clip-path="url(#${clip})"/>` : '';
const figs = n => n < 1 ? 0 : n <= 3 ? 1 : n <= 7 ? 2 : 3;

// Draw the board. view: { plus:{id:n} armies just placed, big: larger badges (phones), anim:{id:{k:'up'|'down'|'cap'}},
//   arrow:{from,to,color}, own:{id:fid}, arm:{id:n}, color:fid=>css, sel, targets:[ids], hot:[ids], names:bool, dim:[ids] }
//   figs: soldier figures by each count, focus: fid whose lands stand out, look: map theme
export function mapSVG(v) {
  if (TEX === null) TEX = makeTexture() || '';
  const col = id => v.own?.[id] != null ? v.color(v.own[id]) : '#3a3122';
  const tg = new Set(v.targets || []), hot = new Set(v.hot || []), dim = new Set(v.dim || []), an = v.anim || {};
  const foc = v.focus != null && v.own;
  const held = {};
  for (const r of Object.keys(REALMS)) { const ids = realmIds(r), o = v.own?.[ids[0]]; if (o != null && ids.every(id => v.own[id] === o)) held[r] = v.color(o); }
  const terr = id => `<path class="cq-t ${v.sel === id ? 'sel' : ''} ${tg.has(id) ? 'tgt' : ''} ${hot.has(id) ? 'hot' : ''} ${dim.has(id) ? 'dim' : ''}${foc ? (v.own[id] === v.focus ? ' fo' : ' nf') : ''}${an[id]?.k === 'cap' ? ' a-cap' : ''}" data-t="${id}" style="--fc:${col(id)}${an[id] ? `;--age:-${an[id].age | 0}ms` : ''}" d="${GEO.terr[id].d}"/>`;
  const land = Object.keys(REALMS).map(r => `<g class="cq-rg${held[r] ? ' held' : ''}" transform="translate(${REALM_OFF[r].join(' ')})" style="--rc:${REALMS[r].tone}${held[r] ? `;--hc:${held[r]}` : ''}"><use class="sh" href="#cqr-${r}" transform="translate(2.5 5)"/><use class="shore" href="#cqr-${r}"/><use class="rim" href="#cqr-${r}"/>${realmIds(r).map(terr).join('')}${tex('t', 'cqc-' + r, REALM_OFF[r])}</g>`).join('');
 const fog = new Set(v.fog || []);
  const badges = IDS.map(id => {
    const t = TERR[id], [x, y] = t.at, n = v.arm?.[id] ?? 0, a = an[id], hid = fog.has(id), cap = v.caps?.[id];
    const army = v.figs && !hid ? Array.from({ length: figs(n) }, (_, i) => `<use href="#cqsol" x="${13 + i * 8}" y="${-18 + (i % 2) * 3}" width="12" height="20.7"/>`).join('') : '';
    const flag = a?.k === 'cap' ? `<g class="cq-flag"><path class="pole" d="M0 -12V-54"/><circle class="tip" cy="-55" r="2"/><path class="cl" d="M.8 -53h24l-5.5 7.5 5.5 7.5H.8z"/></g>` : '';
    return `<g class="cq-b ${v.sel === id ? 'sel' : ''}${hid ? ' fog' : ''}${cap ? ' capital' : ''}${a ? ' a-' + a.k : ''}" data-t="${id}" transform="translate(${x} ${y})${v.big ? ' scale(1.3)' : ''}" style="--fc:${col(id)}${a ? `;--age:-${a.age | 0}ms` : ''}">${army ? `<g class="army">${army}</g>` : ''}${flag}${cap ? `<path class="cap" style="--cc:${cap}" d="M-9 -13.5l-2-9 5.5 4 5.5-7 5.5 7 5.5-4-2 9z"/>` : ''}<circle r="${n >= 10 && !hid ? 15 : 13}"/><text y="5.3">${hid ? '?' : n}</text>${v.plus?.[id] ? `<text class="plus" y="-19">+${v.plus[id]}</text>` : ''}${v.names ? (([nx, ny, na]) => `<text class="nm" x="${nx}" y="${ny}" style="fill:${REALMS[t.realm].tone}${na !== 'middle' ? ';text-anchor:' + na : ''}">${t.name}</text>`)(LAB[v.big ? 1 : 0][id] || [0, 28, 'middle']) : ''}</g>`;
  }).join('');
  return `<svg class="cq-map${foc ? ' spot' : ''}" data-look="${LOOKS[v.look] ? v.look : 'classic'}" viewBox="${VIEW}" role="img" aria-label="Map of ${MAP.title}">${DEFS}
    <rect class="cq-sea" x="${VX}" y="${VY}" width="${VW}" height="${VH}" rx="16" fill="url(#cqsea)"/>
    <use class="cq-coast" href="#cqbgp"/><use class="cq-bg" href="#cqbgp"/>${tex('b', 'cqc-bg')}<g class="cq-seas">${SEA_SVG}</g><g class="cq-lanes">${LANE_SVG}</g>${land}
${v.weather && !v.bare ? weatherSVG(v.weather) : ''}
    <g class="cq-ptr">${v.bare ? '' : PTR_SVG}</g>${v.legend === false ? '' : `<g class="cq-realms">${legend(held)}</g>`}${v.arrow ? arrowSVG(v.arrow) : ''}${v.bare ? (v.names ? namesOnly() : '') : badges}</svg>`;
}

// Weather over one region: snow drifting down or sand blowing across, clipped to the region's land
function weatherSVG({ kind, realm }) {
  if (!RIM[realm] || (kind !== 'snow' && kind !== 'sand')) return '';
  const pts = realmIds(realm).map(id => TERR[id].at), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const x0 = Math.min(...xs) - 90, x1 = Math.max(...xs) + 90, y0 = Math.min(...ys) - 90, y1 = Math.max(...ys) + 90;
  let seed = realm.length * 977 + kind.length * 31; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const n = Math.min(90, Math.round((x1 - x0) * (y1 - y0) / 1400));
  const bits = Array.from({ length: n }, () => {
    const x = f1(x0 + rnd() * (x1 - x0)), y = f1(y0 + rnd() * (y1 - y0)), d = (kind === 'snow' ? 5 + rnd() * 5 : 1.4 + rnd() * 1.6).toFixed(2), del = (-rnd() * 10).toFixed(2);
    return kind === 'snow' ? `<circle cx="${x}" cy="${y}" r="${(1.2 + rnd() * 2).toFixed(1)}" style="--d:${d}s;--del:${del}s"/>` : `<path d="M${x} ${y}h${f1(8 + rnd() * 16)}" style="--d:${d}s;--del:${del}s"/>`;
  }).join('');
  const off = REALM_OFF[realm] || [0, 0];
  return `<g class="cq-wx wx-${kind}" transform="translate(${off.join(' ')})"><clipPath id="cqwx-${realm}"><path d="${RIM[realm]}"/></clipPath><g clip-path="url(#cqwx-${realm})"><rect class="haze" x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}"/>${bits}</g></g>`;
}

// names alone, for the 3D table's picture (its army numbers and soldiers are drawn in 3D)
function namesOnly() {
  return `<g class="cq-names3">${IDS.map(id => { const t = TERR[id], [x, y] = t.at, [nx, ny, na] = LAB[0][id] || [0, 28, 'middle']; return `<text x="${f1(x + nx)}" y="${f1(y + ny)}" style="fill:${REALMS[t.realm].tone}${na !== 'middle' ? ';text-anchor:' + na : ''}">${t.name}</text>`; }).join('')}</g>`;
}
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
// The view follows the shape of the element the map sits in: on a TV it is the map's own shape; in a phone's
// full-screen game view it can be tall and narrow, and the view then shows the map's full width with sea around it.
function frameOf(st) {
  const [bx, by, bw, bh] = VIEW.split(' ').map(Number), ar = st.ar || bh / bw;
  // the whole map, in this shape
  const full = ar >= bh / bw ? [bx, by - (bw * ar - bh) / 2, bw, bw * ar] : [bx - (bh / ar - bw) / 2, by, bh / ar, bh];
  const clamp = v => {
    let [x, y, w] = v; w = Math.max(full[2] / 4, Math.min(full[2], w)); const h = w * ar;
    const fx = (lo, size, span, base) => span >= size ? lo + (size - span) / 2 : Math.max(lo, Math.min(lo + size - span, base));
    x = fx(bx, bw, w, x); y = fx(by, bh, h, y);
    return [x, y, w, h];
  };
  return { full, clamp, ar };
}
// fingers currently down on a map; a screen can wait for them to lift before it redraws
let touching = 0; const lifted = new Set();
export const gestureActive = () => touching > 0;
export const onGestureEnd = f => lifted.add(f);
export function attachZoom(svg, st, onChange = () => {}) {
  if (!svg) return;
  const shape = () => { const r = svg.getBoundingClientRect(); if (svg.classList.contains('fill') && r.width > 0 && r.height > 0) st.ar = r.height / r.width; else delete st.ar; };
  shape();
  const F = () => frameOf(st);
  const cur = () => st.vb ? F().clamp(st.vb) : F().full;
  const apply = () => { svg.setAttribute('viewBox', cur().map(n => Math.round(n * 10) / 10).join(' ')); svg.classList.toggle('zoomed', !!st.vb); svg.style.touchAction = st.vb || svg.classList.contains('fill') ? 'none' : 'pan-y'; };
  const set = v => { const { clamp, full } = F(); v = clamp(v); st.vb = v[2] >= full[2] - 1 ? null : v; apply(); onChange(); };
  const toSvg = (cx, cy, v) => { const r = svg.getBoundingClientRect(); return [v[0] + (cx - r.left) / r.width * v[2], v[1] + (cy - r.top) / r.height * v[3]]; };
  apply();
  if (svg.classList.contains('fill')) { const ro = new ResizeObserver(() => { shape(); apply(); }); ro.observe(svg); }
  const pts = new Map(); let g = null, moved = false;
  const snap = () => { const p = [...pts.values()], v = cur();
    if (p.length >= 2) { const mx = (p[0].x + p[1].x) / 2, my = (p[0].y + p[1].y) / 2; g = { v, d: Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) || 1, anchor: toSvg(mx, my, v) }; }
    else if (p.length === 1) g = { v, x: p[0].x, y: p[0].y }; else g = null; };
  svg.addEventListener('pointerdown', e => { if (!pts.has(e.pointerId)) touching++; pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pts.size === 1) moved = false; snap(); });
  svg.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId) || !g || !svg.isConnected) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const p = [...pts.values()], r = svg.getBoundingClientRect(), ar = F().ar;
    if (!r.width || !r.height) return;
    if (p.length >= 2 && g.d) {
      moved = true;
      const d = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) || 1, w = g.v[2] * g.d / d, h = w * ar;
      const mx = (p[0].x + p[1].x) / 2, my = (p[0].y + p[1].y) / 2;
      set([g.anchor[0] - (mx - r.left) / r.width * w, g.anchor[1] - (my - r.top) / r.height * h, w, h]);
    } else if (p.length === 1 && g.x != null && (st.vb || svg.classList.contains('fill'))) {
      const dx = p[0].x - g.x, dy = p[0].y - g.y; if (Math.hypot(dx, dy) > 6) moved = true;
      if (moved) set([g.v[0] - dx / r.width * g.v[2], g.v[1] - dy / r.height * g.v[3], g.v[2], g.v[3]]);
    }
  });
  const up = e => { if (pts.delete(e.pointerId)) touching = Math.max(0, touching - 1); snap(); if (!touching) { const fs = [...lifted]; lifted.clear(); fs.forEach(f => setTimeout(f, 0)); } };
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  svg.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
  svg.addEventListener('wheel', e => { e.preventDefault(); const v = cur(), k = Math.exp(e.deltaY * .0015), a = toSvg(e.clientX, e.clientY, v); const w = v[2] * k, h = w * F().ar; set([a[0] - (a[0] - v[0]) * k, a[1] - (a[1] - v[1]) * k, w, h]); }, { passive: false });
}
// zoom buttons: k < 1 zooms in around the middle, null resets
export function zoomBy(st, k) {
  if (k == null) { st.vb = null; return; }
  const { full, clamp } = frameOf(st), v = st.vb ? clamp(st.vb) : full, cx = v[0] + v[2] / 2, cy = v[1] + v[3] / 2, w = v[2] * k;
  const n = clamp([cx - w / 2, cy - w * frameOf(st).ar / 2, w]);
  st.vb = n[2] >= full[2] - 1 ? null : n;
}
// a view that frames these territories, in the element's shape
export function focusOn(st, ids, pad = 120) {
  const pts = ids.map(id => TERR[id]?.at).filter(Boolean); if (!pts.length) return;
  const { clamp, ar } = frameOf(st);
  const x0 = Math.min(...pts.map(p => p[0])) - pad, x1 = Math.max(...pts.map(p => p[0])) + pad, y0 = Math.min(...pts.map(p => p[1])) - pad, y1 = Math.max(...pts.map(p => p[1])) + pad;
  const w = Math.max(x1 - x0, (y1 - y0) / ar);
  st.vb = clamp([(x0 + x1) / 2 - w / 2, (y0 + y1) / 2 - w * ar / 2, w]);
}
useMap(ME);
