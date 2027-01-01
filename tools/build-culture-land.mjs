// Country outlines for Culture Trail, so a pin anywhere inside the right country counts as right.
// From Natural Earth (public domain, via world-atlas, ISC), rounded to a tenth of a degree.
// usage: node tools/build-culture-land.mjs <folder with node_modules/world-atlas and topojson-client>
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
const require = createRequire(path.resolve(process.argv[2], 'x.js')), topojson = require('topojson-client');
const topo = JSON.parse(fs.readFileSync(require.resolve('world-atlas/countries-110m.json'), 'utf8'));
const feats = topojson.feature(topo, topo.objects.countries).features;
const { CULTURES } = await import('../js/content.js');
const ALIAS = { USA: ['United States of America'], Scotland: ['United Kingdom'], Palestine: ['Palestine', 'Israel'] }; // the game's map calls all of it Palestine
const out = {};
for (const [name] of CULTURES) {
  const fs2 = feats.filter(f => (ALIAS[name] || [name]).includes(f.properties.name)); if (!fs2.length) throw new Error('no outline for ' + name);
  let polys = fs2.flatMap(f => f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).map(p => p[0]);
  if (name === 'Scotland') polys = polys.filter(r => r.some(p => p[1] > 56)).map(r => r.filter(p => p[1] >= 54.9)); // the top of Great Britain
  if (name === 'France') polys = polys.filter(r => r[0][1] > 40); // without French Guiana
  out[name] = polys.map(r => r.map(p => p.map(v => Math.round(v * 10) / 10)).flat());
}
fs.writeFileSync(new URL('../js/culture-land.js', import.meta.url), `// Made by tools/build-culture-land.mjs from Natural Earth (public domain). Rings of longitude, latitude pairs.\nexport const LAND = ${JSON.stringify(out)};\n`);
