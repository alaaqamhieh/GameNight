// Points for the map rounds: right continent, right country, right city and distance all add up.
import { GEO, UNIT } from './geo-land.js';
import { km } from './shared.js';

// outlines as degrees, with a box around each so most can be skipped
const LANDS = Object.entries(GEO).map(([name, [cont, ...rings]]) => ({ name, cont: cont.split(' '), rings: rings.map(f => {
  const pts = new Float32Array(f.length); let x = 0, y = 0, w = 999, e = -999, s = 999, n = -999;
  for (let i = 0; i < f.length; i += 2) { pts[i] = x += f[i] / UNIT; pts[i + 1] = y += f[i + 1] / UNIT; w = Math.min(w, x); e = Math.max(e, x); s = Math.min(s, y); n = Math.max(n, y); }
  return { pts, w, e, s, n };
}) }));
const BY = Object.fromEntries(LANDS.map(l => [l.name, l])), ALSO = { Korea: ['South Korea', 'North Korea'], USA: ['USA'] };

// km from a spot to a country, 0 inside it
function toLand(l, lat, lon, stop = Infinity) {
  const c = Math.cos(lat * Math.PI / 180); let best = Infinity;
  for (const { pts: r, w, e, s, n } of l.rings) {
    for (const lo of [lon, lon - 360, lon + 360]) { // across the date line too
      const gap = Math.max(0, w - lo, lo - e), up = Math.max(0, s - lat, lat - n); if (up * 111 > Math.min(best, stop) || gap > 180) continue;
      let inside = false;
      for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
        const x1 = r[j], y1 = r[j + 1], x2 = r[i], y2 = r[i + 1];
        if (y1 > lat !== y2 > lat && lo < (x2 - x1) * (lat - y1) / (y2 - y1) + x1) inside = !inside;
        const dx = (x2 - x1) * c, dy = y2 - y1, px = (lo - x1) * c, py = lat - y1, t = Math.max(0, Math.min(1, (px * dx + py * dy) / (dx * dx + dy * dy || 1)));
        const near = Math.hypot(px - t * dx, py - t * dy); if (near * 111 < best * 2 + 50) best = Math.min(best, km(lat, lo, y1 + t * (y2 - y1), x1 + t * (x2 - x1)));
      }
      if (inside) return 0;
    }
  }
  return best;
}
// the countries a spot is in; at sea, the nearest one within reach
function landsAt(lat, lon, reach) {
  const all = LANDS.map(l => [toLand(l, lat, lon, reach), l]).sort((a, b) => a[0] - b[0]), inn = all.filter(x => !x[0]);
  return (inn.length ? inn : all.slice(0, 1).filter(x => x[0] <= reach)).map(x => x[1]);
}
const inAny = (ls, lat, lon, reach = 40) => ls.some(l => { const d = toLand(l, lat, lon, reach + 20); return d < 10 || d < reach && !landsAt(lat, lon, 0).length; }); // just off the coast still counts, for thumbs

// Some answers are a whole country ("Sushi: Japan"). Then anywhere inside it is a perfect answer
const whole = name => { const n = name.replace(/ \(.*/, ''); return ALSO[n]?.map(x => BY[x]) || BY[n] && [BY[n]]; };
export const isWhole = name => !!whole(name);
export const MAP_PTS = { continent: 50, country: 150, city: 200, distance: 600, jackpot: 500 };
const DIST = d => d >= 2000 ? 0 : Math.round(MAP_PTS.distance * Math.exp(-d / 700));
const SPOT = { street: ['City', 25, 1], pin: ['Right area', 50, 25] }; // km that count as the city, and as the jackpot

// One pin: how far off it is and its points, part by part
export function mapPoints(type, q, lat, lon) {
  const w = type === 'street' ? null : whole(q.name), parts = [], add = (n, p) => p && parts.push([n, p]);
  let d = km(lat, lon, q.lat, q.lon), country, cont;
  if (w) { country = inAny(w, lat, lon); d = country ? 0 : Math.min(...w.map(l => toLand(l, lat, lon))); cont = w.flatMap(l => l.cont); }
  else {
    let at = landsAt(q.lat, q.lon, 300);
    if (type === 'pin' && !q.name.includes(',')) at = LANDS.filter(l => at.includes(l) || toLand(l, q.lat, q.lon, 5) < 5); // a landmark on a border, such as Niagara Falls, is in both
    country = inAny(at, lat, lon, 40 + Math.min(...at.map(l => toLand(l, q.lat, q.lon)), 300)); cont = at.flatMap(l => l.cont);
  }
  if (country || landsAt(lat, lon, 300).some(l => l.cont.some(c => cont.includes(c)))) add('Continent', MAP_PTS.continent);
  if (country) add('Country', MAP_PTS.country + (w ? MAP_PTS.city : 0));
  const [spot, near, jack] = SPOT[type] || [];
  if (!w && d <= near) add(spot, MAP_PTS.city);
  add('Distance', DIST(d));
  if (!w && d <= jack) add('Jackpot', MAP_PTS.jackpot);
  return { d, country: !!country, whole: !!w, parts, pts: parts.reduce((s, p) => s + p[1], 0) };
}
// The closer pin always ends up with more: where the parts alone say otherwise (a near miss across a border), it is lifted just above the farther one
export function closerWins(list) {
  list.sort((a, b) => b.d - a.d); let top = 0, tie = null;
  for (const x of list) {
    const even = tie && tie.d - x.d < .005, floor = even ? tie.pts : top + 10;
    if (top && (even ? x.pts < floor : x.pts <= top)) { x.parts.push(['Closer', floor - x.pts]); x.pts = floor; }
    top = Math.max(top, x.pts); tie = x;
  }
  return list.reverse();
}
