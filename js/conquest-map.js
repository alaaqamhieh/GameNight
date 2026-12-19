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
export const TERR = {};
for (const [id, [name, realm]] of Object.entries(T)) {
  const g = GEO.terr[id], [at, real] = AT_FIX[id] || [g.at, g.real];
  TERR[id] = { id, name, realm, at, real, adj: new Set(GEO.adj[id] || []) };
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
// big faint country names underneath, so everyone knows which country a region is in
const COUNTRIES = [['TURKEY', 380, 125], ['IRAN', 855, 214], ['SAUDI ARABIA', 640, 392], ['EGYPT', 360, 338], ['LIBYA', 160, 352], ['SUDAN', 372, 560], ['YEMEN', 690, 560]];
const COUNTRY_SVG = COUNTRIES.map(([n, x, y]) => `<text x="${x}" y="${y}">${n}</text>`).join('');
// legend in the empty Sahara corner: realm colour (used for place names) and its bonus
const REALM_SVG = `<rect x="14" y="478" width="244" height="${30 + Object.keys(REALMS).length * 24}" rx="12"/><text class="hd" x="28" y="502">REGIONS · BONUS ARMIES</text>` +
  Object.values(REALMS).map((R, i) => `<g transform="translate(28 ${526 + i * 24})" style="--rc:${R.tone}"><circle cx="6" cy="-5" r="6"/><text x="20" y="0">${R.name}</text><text class="b" x="226" y="0">+${R.bonus}</text></g>`).join('');

// Draw the board. view: { plus:{id:n} armies just placed, big: larger badges (phones), anim:{id:{k:'up'|'down'|'cap'}},
//   arrow:{from,to,color}, own:{id:fid}, arm:{id:n}, color:fid=>css, sel, targets:[ids], hot:[ids], names:bool, dim:[ids] }
export function mapSVG(v) {
  const col = id => v.own?.[id] != null ? v.color(v.own[id]) : '#3a3122';
  const tg = new Set(v.targets || []), hot = new Set(v.hot || []), dim = new Set(v.dim || []), an = v.anim || {};
  const land = IDS.map(id => `<path class="cq-t ${v.sel === id ? 'sel' : ''} ${tg.has(id) ? 'tgt' : ''} ${hot.has(id) ? 'hot' : ''} ${dim.has(id) ? 'dim' : ''}${an[id]?.k === 'cap' ? ' a-cap' : ''}" data-t="${id}" style="--fc:${col(id)}" d="${GEO.terr[id].d}"/>`).join('');
  const badges = IDS.map(id => {
    const t = TERR[id], [x, y] = t.at, n = v.arm?.[id] ?? 0;
    return `<g class="cq-b ${v.sel === id ? 'sel' : ''}${an[id] ? ' a-' + an[id].k : ''}" data-t="${id}" transform="translate(${x} ${y})${v.big ? ' scale(1.3)' : ''}"><circle r="${n >= 10 ? 15 : 13}" style="--fc:${col(id)}"/><text y="5.3">${n}</text>${v.plus?.[id] ? `<text class="plus" y="-19">+${v.plus[id]}</text>` : ''}${v.names ? `<text class="nm" ${NAME_LEFT.has(id) ? 'x="-17" y="4"' : 'y="28"'} style="fill:${REALMS[t.realm].tone}${NAME_LEFT.has(id) ? ';text-anchor:end' : ''}">${t.name}</text>` : ''}</g>`;
  }).join('');
  return `<svg class="cq-map" viewBox="${VIEW}" role="img" aria-label="Map of the Middle East">
    <path class="cq-bg" d="${GEO.bg}"/><g class="cq-seas">${SEA_SVG}</g><g class="cq-lanes">${LANE_SVG}</g>${land}
    <g class="cq-cty">${COUNTRY_SVG}</g><g class="cq-ptr">${PTR_SVG}</g><g class="cq-realms">${REALM_SVG}</g>${v.arrow ? arrowSVG(v.arrow) : ''}${badges}</svg>`;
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
