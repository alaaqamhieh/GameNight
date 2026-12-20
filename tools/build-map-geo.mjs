// Build a Midnight Conquest map's shapes from Natural Earth (public domain, via world-atlas, ISC).
// usage: node tools/build-map-geo.mjs <map def .mjs> <countries-50m.json> <topojson-client dir> <out.js>
// The def file lists each territory as a set of countries, optionally cut with straight lines of longitude/latitude.
import fs from 'fs';
import { createRequire } from 'module';
import { pathToFileURL } from 'url';
import path from 'path';
const [, , defPath, topoPath, tcPath, outPath] = process.argv;
const require = createRequire(import.meta.url);
const topojson = require(tcPath);
const topo = JSON.parse(fs.readFileSync(topoPath, 'utf8'));
const feats = topojson.feature(topo, topo.objects.countries).features;
const H = { lonGE: v => [1, 0, v], lonLT: v => [-1, 0, -v], latGE: v => [0, 1, v], latLT: v => [0, -1, -v] };
const M = (await import(pathToFileURL(path.resolve(defPath)))).default(H);
const { DEF, BADGE_AT = {}, PROJ, CTX = [], SEAS = [], TOL = .5, title } = M;
const wrap = p => (PROJ.WRAP != null && p[0] < PROJ.WRAP ? [p[0] + 360, p[1]] : p);
const byName = n => { const f = feats.filter(f => f.properties.name === n); if (!f.length) throw new Error('missing ' + n); return f; };
// polygons with longitudes moved past the wrap line, so a country that crosses it stays in one piece
const polysOf = names => names.flatMap(n => byName(n)).flatMap(f => f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates)
  .map(poly => poly.map(r => { const w = r.map(wrap); const xs = w.map(p => p[0]); if (Math.max(...xs) - Math.min(...xs) > 180) return r.map(p => [p[0] < 0 ? p[0] + 360 : p[0], p[1]]); return w; }));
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
const { LON0, LON1, LAT0, LAT1, K, CLAT = 0 } = PROJ, CX = Math.cos(CLAT * Math.PI / 180);
const pr = ([lon, lat]) => [(lon - LON0) * K * CX, (LAT0 - lat) * K];
const W = (LON1 - LON0) * K * CX, Ht = (LAT0 - LAT1) * K;
const r1 = n => Math.round(n * 10) / 10;
// Douglas-Peucker on projected points
function dp(pts, tol) {
  if (pts.length < 4) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const st = [[0, pts.length - 1]];
  while (st.length) { const [a, b] = st.pop(); let md = 0, mi = -1;
    for (let i = a + 1; i < b; i++) { const d = segDist(pts[i], pts[a], pts[b]); if (d > md) { md = d; mi = i; } }
    if (md > tol) { keep[mi] = 1; st.push([a, mi], [mi, b]); } }
  return pts.filter((_, i) => keep[i]);
}
function area(r) { return Math.abs(r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2); }
function pathOf(polys, tol = TOL, minArea = 1.5) {
  let d = '';
  for (const poly of polys) for (const ring of poly) {
    const P = dp(ring.map(pr), tol); if (P.length < 3 || area(P) < minArea) continue;
    let last = '', pts = [];
    for (const p of P) { const [x, y] = p.map(r1); const k = x + ',' + y; if (k !== last) pts.push(k); last = k; }
    if (pts.length >= 3) d += 'M' + pts.join('L') + 'Z';
  }
  return d;
}
function inside(pt, ring) { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [xi, yi] = ring[i], [xj, yj] = ring[j]; if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < (xj - xi) * (pt[1] - yi) / (yj - yi) + xi) c = !c; } return c; }
function segDist(p, a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy || 1; let t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l; t = Math.max(0, Math.min(1, t)); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); }
function labelAt(polys) {
  const rings = polys.map(p => p[0].map(pr));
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
  // a territory is one or more parts, each a set of countries, optionally cut by straight lines
  const partPolys = d => { const base = polysOf(d.c); return d.p ? d.p.flatMap(hps => clipPolys(base, hps)) : base; };
  const polys = (def.parts || [def]).flatMap(partPolys);
  if (!polys.length) throw new Error('empty ' + id);
  const real = labelAt(polys);
  terr[id] = { d: pathOf(polys, TOL, .3), at: BADGE_AT[id] ? pr(BADGE_AT[id]).map(r1) : real, real: BADGE_AT[id] ? real : null };
  segs[id] = polys.flatMap(poly => poly.flatMap(r => r.map((p, i) => [p, r[(i + 1) % r.length]])));
}
const adj = {}, ids = Object.keys(DEF);
for (const a of ids) for (const b of ids) {
  if (a >= b) continue;
  let touch = false; const sb = segs[b];
  for (const [p, q] of segs[a]) {
    if (Math.hypot(q[0] - p[0], q[1] - p[1]) < 1e-6) continue;
    const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    for (const [u, v] of sb) if (segDist(m, u, v) < 0.02) { touch = true; break; }
    if (touch) break;
  }
  if (touch) { (adj[a] ||= []).push(b); (adj[b] ||= []).push(a); }
}
const clipBox = polys => clipPolys(polys, [H.lonGE(LON0 - 1), H.lonLT(LON1 + 1), H.latGE(LAT1 - 1), H.latLT(LAT0 + 1)]);
const bg = pathOf(clipBox(CTX.flatMap(n => { try { return polysOf([n]); } catch { console.error('skip', n); return []; } })), TOL * 1.4, 2);
const seas = SEAS.map(([n, lon, lat]) => [n, ...pr([lon, lat]).map(r1)]);
const out = `// ${title} territory shapes for Midnight Conquest. Generated from Natural Earth (public domain) via world-atlas (ISC).
// Rebuild with tools/build-map-geo.mjs and tools/maps/ if you change it.
export const GEO = ${JSON.stringify({ view: `0 0 ${r1(W)} ${r1(Ht)}`, terr, adj, bg, seas })};
`;
fs.writeFileSync(outPath, out);
console.log('size', out.length, 'view', r1(W), r1(Ht));
for (const id of ids) console.log(id.padEnd(5), (adj[id] || []).join(' '));
