// Build js/conquest-geo.js: Middle East territory shapes from Natural Earth (world-atlas 50m).
// usage: node tools/build-conquest-geo.mjs <countries-50m.json> <topojson-client.js> <out.js> (from npm packages world-atlas@2 and topojson-client)
import fs from 'fs';
import { createRequire } from 'module';
const [, , topoPath, tcPath, outPath] = process.argv;
const require = createRequire(import.meta.url);
const topojson = require(tcPath);
const topo = JSON.parse(fs.readFileSync(topoPath, 'utf8'));
const feats = topojson.feature(topo, topo.objects.countries).features;
const byName = n => { const f = feats.filter(f => f.properties.name === n); if (!f.length) throw new Error('missing ' + n); return f; };
const polysOf = names => names.flatMap(n => byName(n)).flatMap(f => f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates);

// halfplane: [a, b, c] keeps points with a*lon + b*lat >= c
const H = { lonGE: v => [1, 0, v], lonLT: v => [-1, 0, -v], latGE: v => [0, 1, v], latLT: v => [0, -1, -v] };
function clipRing(ring, [a, b, c]) {
  const out = [], inside = p => a * p[0] + b * p[1] >= c;
  for (let i = 0; i < ring.length; i++) {
    const P = ring[i], Q = ring[(i + 1) % ring.length], pi = inside(P), qi = inside(Q);
    if (pi) out.push(P);
    if (pi !== qi) { const t = (c - a * P[0] - b * P[1]) / (a * (Q[0] - P[0]) + b * (Q[1] - P[1])); out.push([P[0] + t * (Q[0] - P[0]), P[1] + t * (Q[1] - P[1])]); }
  }
  return out;
}
const clipPolys = (polys, hps) => polys.map(poly => poly.map(r => hps.reduce((rr, h) => rr.length ? clipRing(rr, h) : rr, r)).filter(r => r.length >= 3)).filter(p => p.length);

const { lonGE, lonLT, latGE, latLT } = H;
const DEF = {
  ist: { c: ['Turkey'], p: [[lonLT(30)]] },
  ank: { c: ['Turkey'], p: [[lonGE(30), lonLT(36)]] },
  erz: { c: ['Turkey'], p: [[lonGE(36)]] },
  cyp: { c: ['Cyprus', 'N. Cyprus'] },
  alp: { c: ['Syria'], p: [[latGE(35)]] },
  dam: { c: ['Syria'], p: [[latLT(35)]] },
  leb: { c: ['Lebanon'] },
  pal: { c: ['Israel', 'Palestine'] },
  jor: { c: ['Jordan'] },
  mos: { c: ['Iraq'], p: [[latGE(35)]] },
  bag: { c: ['Iraq'], p: [[latGE(32), latLT(35)]] },
  bas: { c: ['Iraq'], p: [[latLT(32)]] },
  kuw: { c: ['Kuwait'] },
  hej: { c: ['Saudi Arabia'], p: [[lonLT(42), latGE(20)]] },
  asi: { c: ['Saudi Arabia'], p: [[latLT(20), lonLT(46)]] },
  njd: { c: ['Saudi Arabia'], p: [[lonGE(42), lonLT(47), latGE(20)]] },
  ahs: { c: ['Saudi Arabia'], p: [[lonGE(47)], [latLT(20), lonGE(46), lonLT(47)]] },
  qat: { c: ['Qatar', 'Bahrain'] },
  uae: { c: ['United Arab Emirates'] },
  omn: { c: ['Oman'] },
  san: { c: ['Yemen'], p: [[lonLT(44.6)]] },
  had: { c: ['Yemen'], p: [[lonGE(44.6)]] },
  cai: { c: ['Egypt'], p: [[latGE(27), lonLT(32.6)], [latGE(27), latLT(27.6), lonGE(32.6)]] },
  sin: { c: ['Egypt'], p: [[lonGE(32.6), latGE(27.6)]] },
  asw: { c: ['Egypt'], p: [[latLT(27)]] },
  tri: { c: ['Libya'], p: [[lonLT(19)]] },
  ben: { c: ['Libya'], p: [[lonGE(19)]] },
  sud: { c: ['Sudan'] },
  ahv: { c: ['Iran'], p: [[lonLT(51), latLT(34)]] },
  teh: { c: ['Iran'], p: [[lonLT(54), latGE(34)]] },
  msh: { c: ['Iran'], p: [[lonGE(54), latGE(34)]] },
  isf: { c: ['Iran'], p: [[lonGE(51), lonLT(56), latGE(29.5), latLT(34)]] },
  shi: { c: ['Iran'], p: [[lonGE(51), lonLT(56), latLT(29.5)]] },
  ker: { c: ['Iran'], p: [[lonGE(56), latLT(34)]] }
};
// tiny places get their army badge offset into open water, with a pointer line
const BADGE_AT = { leb: [33.4, 34.6], pal: [33.0, 32.2], kuw: [48.9, 28.9], qat: [52.0, 25.9], cyp: [33.2, 35.1] };

// projection: equirectangular, squashed by cos(28°), 20 units per degree of latitude
const LON0 = 9, LON1 = 64, LAT0 = 43.5, LAT1 = 8, K = 20, CX = Math.cos(28 * Math.PI / 180);
const pr = ([lon, lat]) => [(lon - LON0) * K * CX, (LAT0 - lat) * K];
const W = (LON1 - LON0) * K * CX, Ht = (LAT0 - LAT1) * K;
const r1 = n => Math.round(n * 10) / 10;
function pathOf(polys) {
  let d = '';
  for (const poly of polys) for (const ring of poly) {
    let last = '', pts = [];
    for (const p of ring) { const [x, y] = pr(p).map(r1); const k = x + ',' + y; if (k !== last) pts.push(k); last = k; }
    if (pts.length >= 3) d += 'M' + pts.join('L') + 'Z';
  }
  return d;
}
// interior label point: grid search for the spot furthest from the edge, inside the largest piece
function inside(pt, ring) { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [xi, yi] = ring[i], [xj, yj] = ring[j]; if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < (xj - xi) * (pt[1] - yi) / (yj - yi) + xi) c = !c; } return c; }
function segDist(p, a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy || 1; let t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l; t = Math.max(0, Math.min(1, t)); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); }
function labelAt(polys) {
  const rings = polys.map(p => p[0].map(pr));
  const area = r => Math.abs(r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2);
  const big = rings.sort((a, b) => area(b) - area(a))[0];
  const xs = big.map(p => p[0]), ys = big.map(p => p[1]);
  let best = null;
  for (let i = 0; i <= 40; i++) for (let j = 0; j <= 40; j++) {
    const p = [Math.min(...xs) + (Math.max(...xs) - Math.min(...xs)) * i / 40, Math.min(...ys) + (Math.max(...ys) - Math.min(...ys)) * j / 40];
    if (!inside(p, big)) continue;
    let d = Infinity; for (let k = 0; k < big.length; k++) d = Math.min(d, segDist(p, big[k], big[(k + 1) % big.length]));
    if (!best || d > best.d) best = { p, d };
  }
  return best ? best.p.map(r1) : [r1(xs[0]), r1(ys[0])];
}
const terr = {}, segs = {};
for (const [id, def] of Object.entries(DEF)) {
  const base = polysOf(def.c);
  const polys = def.p ? def.p.flatMap(hps => clipPolys(base, hps)) : base;
  const real = labelAt(polys);
  terr[id] = { d: pathOf(polys), at: BADGE_AT[id] ? pr(BADGE_AT[id]).map(r1) : real, real: BADGE_AT[id] ? real : null };
  segs[id] = polys.flatMap(poly => poly.flatMap(r => r.map((p, i) => [p, r[(i + 1) % r.length]])));
}
// land borders: two territories touch if an edge midpoint of one lies on an edge of the other
const adj = {};
const ids = Object.keys(DEF);
for (const a of ids) for (const b of ids) {
  if (a >= b) continue;
  let touch = 0;
  const sb = segs[b];
  for (const [p, q] of segs[a]) {
    const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    if (Math.hypot(q[0] - p[0], q[1] - p[1]) < 1e-6) continue;
    for (const [u, v] of sb) if (segDist(m, u, v) < 0.02) { touch++; break; }
    if (touch >= 1) break;
  }
  if (touch >= 1) { (adj[a] ||= []).push(b); (adj[b] ||= []).push(a); }
}
// background land for orientation
const ctxNames = ['Greece', 'Bulgaria', 'Georgia', 'Armenia', 'Azerbaijan', 'Turkmenistan', 'Afghanistan', 'Pakistan', 'Eritrea', 'Ethiopia', 'Djibouti', 'Somalia', 'Somaliland', 'Chad', 'Niger', 'Algeria', 'Tunisia', 'S. Sudan', 'Central African Rep.', 'Italy', 'Malta', 'Uzbekistan', 'Kazakhstan', 'Russia', 'Romania', 'Ukraine', 'Macedonia', 'Albania', 'Serbia', 'Moldova', 'Kenya', 'Uganda', 'Dem. Rep. Congo', 'Cameroon', 'Nigeria', 'Mali', 'Tajikistan', 'India'];
const clipBox = polys => clipPolys(polys, [lonGE(LON0 - 1), lonLT(LON1 + 1), latGE(LAT1 - 1), latLT(LAT0 + 1)]);
const bg = pathOf(clipBox(ctxNames.flatMap(n => { try { return polysOf([n]); } catch { console.error('skip', n); return []; } })));
const SEAS = [['Mediterranean Sea', 24, 34.2], ['Black Sea', 35, 42.6], ['Red Sea', 38.3, 19.2], ['The Gulf', 51.0, 27.3], ['Arabian Sea', 60, 17], ['Caspian Sea', 51, 40.5]].map(([n, lon, lat]) => [n, ...pr([lon, lat]).map(r1)]);
const out = `// Middle East territory shapes for Midnight Conquest. Generated from Natural Earth (public domain) via world-atlas (ISC).
// Big countries are split into regions with straight cuts. Rebuild with tools/build-conquest-geo.mjs if you change it.
export const GEO = ${JSON.stringify({ view: `0 0 ${r1(W)} ${r1(Ht)}`, terr, adj, bg, seas: SEAS })};
`;
fs.writeFileSync(outPath, out);
console.log('size', out.length);
for (const id of ids) console.log(id, (adj[id] || []).join(' '));
