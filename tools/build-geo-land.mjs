// Outlines and continents of every country, so the map rounds know who pinned the right country and continent.
// From Natural Earth 1:50m (public domain, via world-atlas, ISC), thinned out to about 3 km.
// usage: node tools/build-geo-land.mjs <folder with node_modules/world-atlas, topojson-client, i18n-iso-countries and countries-list>
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
const require = createRequire(path.resolve(process.argv[2], 'x.js')), topojson = require('topojson-client'), iso = require('i18n-iso-countries'), { countries } = require('countries-list');
const topo = JSON.parse(fs.readFileSync(require.resolve('world-atlas/countries-50m.json'), 'utf8'));
const U = 50; // units in a degree
// The game's map calls all of it Palestine. Hong Kong and Macau count as China.
const SAME = { Israel: 'Palestine', 'Hong Kong': 'China', Macao: 'China', Somaliland: 'Somalia', 'N. Cyprus': 'Cyprus', 'United States of America': 'USA', 'United Kingdom': 'UK', Czechia: 'Czech Republic', 'Puerto Rico': 'USA', 'Åland': 'Finland', 'Siachen Glacier': 'India', 'Dem. Rep. Congo': 'DR Congo', 'Bosnia and Herz.': 'Bosnia and Herzegovina', 'Dominican Rep.': 'Dominican Republic' };
const CONT = { Kosovo: 'EU', Somalia: 'AF', Cyprus: 'EU', India: 'AS', Turkey: 'EU AS', Russia: 'EU AS', Kazakhstan: 'EU AS', Egypt: 'AF AS', Georgia: 'EU AS', Azerbaijan: 'EU AS', Armenia: 'EU AS', Indonesia: 'AS OC' };
// Overseas parts a country's outline carries along: [name, continent, west, south, east, north]
const FAR = { France: [['French Guiana', 'SA', -56, 1, -50, 7], ['Guadeloupe and Martinique', 'NA', -63, 13, -60, 18], ['Réunion', 'AF', 54, -23, 57, -20], ['Mayotte', 'AF', 44, -14, 46, -12]], Netherlands: [['Caribbean Netherlands', 'NA', -71, 10, -60, 19]], Chile: [['Easter Island', 'OC', -111, -29, -108, -26]] };
const thin = (r, tol) => { // Douglas-Peucker
  const keep = new Uint8Array(r.length); keep[0] = keep[r.length - 1] = 1; const st = [[0, r.length - 1]];
  const far = r.reduce((b, p, i) => Math.hypot(p[0] - r[0][0], p[1] - r[0][1]) > Math.hypot(r[b][0] - r[0][0], r[b][1] - r[0][1]) ? i : b, 0); keep[far] = 1; st.length = 0; st.push([0, far], [far, r.length - 1]);
  while (st.length) { const [a, b] = st.pop(); let m = 0, at = 0; const [x, y] = r[a], dx = r[b][0] - x, dy = r[b][1] - y, L = dx * dx + dy * dy || 1;
    for (let i = a + 1; i < b; i++) { const t = Math.max(0, Math.min(1, ((r[i][0] - x) * dx + (r[i][1] - y) * dy) / L)), d = Math.hypot(r[i][0] - x - t * dx, r[i][1] - y - t * dy); if (d > m) { m = d; at = i; } }
    if (m > tol) { keep[at] = 1; st.push([a, at], [at, b]); } }
  return r.filter((_, i) => keep[i]);
};
const out = {};
// Scotland is an answer in Culture Trail: the top of Great Britain and its islands. It lies inside the UK as well
function scots(ring) {
  let px = 0, py = 0; const flat = []; for (const p of thin(ring.filter(p => p[1] >= 54.9), .03)) { const a = Math.round(p[0] * U), b = Math.round(p[1] * U); flat.push(a - px, b - py); px = a; py = b; }
  (out.Scotland ||= ['EU']).push(flat);
}
for (const f of topojson.feature(topo, topo.objects.countries).features) {
  const raw = f.properties.name, name = SAME[raw] || raw, two = f.id && iso.numericToAlpha2(f.id), cont = CONT[name] || countries[two]?.continent; if (raw === 'Antarctica') continue;
  if (!cont) { console.log('no continent:', raw); continue; }
  for (const [ring] of f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates) {
    const x = ring.reduce((s, p) => s + p[0], 0) / ring.length, y = ring.reduce((s, p) => s + p[1], 0) / ring.length;
    const far = (FAR[raw] || []).find(z => x > z[2] && y > z[3] && x < z[4] && y < z[5]), c = out[far?.[0] || name] ||= [far?.[1] || cont];
    let px = 0, py = 0; const flat = []; for (const p of thin(ring, .03)) { const a = Math.round(p[0] * U), b = Math.round(p[1] * U); if (flat.length && a === px && b === py) continue; flat.push(a - px, b - py); px = a; py = b; }
    c.push(flat);
    if (raw === 'United Kingdom' && ring.some(p => p[1] > 56)) scots(ring);
  }
}
fs.writeFileSync(new URL('../js/geo-land.js', import.meta.url), `// Made by tools/build-geo-land.mjs from Natural Earth (public domain). country: [continents, ...outlines], as steps of 1/${U} degree of longitude, latitude.\nexport const UNIT = ${U};\nexport const GEO = ${JSON.stringify(out)};\n`);
