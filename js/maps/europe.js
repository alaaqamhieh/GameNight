// Europe map: 36 territories in 8 regions. Shapes in ./europe-geo.js (Natural Earth, public domain).
import { GEO } from './europe-geo.js';
// map units: x = (lon + 25) * 20 * cos 52°, y = (71.5 - lat) * 20
const CX = 20 * Math.cos(52 * Math.PI / 180), P = (lon, lat) => [(lon + 25) * CX, (71.5 - lat) * 20];
const bump = (list, mx, my) => list.reduce((m, [x, y, r]) => Math.max(m, Math.exp(-((mx - x) ** 2 + (my - y) ** 2) / (r * r))), 0);
const MTN = [[...P(9, 46.3), 70], [...P(0, 42.7), 45], [...P(25, 46), 55], [...P(20, 49), 40], [...P(14, 64), 90], [...P(-4, 57), 35], [...P(22, 42), 50], [...P(34, 39), 80], [...P(43, 43), 50], [...P(13, 42), 40], [...P(-4, 40.5), 35]];
const SAND = [[...P(-3.5, 38), 70], [...P(37, 38.5), 60]];
export default {
  key: 'europe', title: 'Europe', united: 'Europe is united', GEO,
  REALMS: {
    brit: { name: 'The British Isles', bonus: 2, tone: '#9fc4d8' },
    nord: { name: 'The North', bonus: 3, tone: '#a8d8b0' },
    fra: { name: 'France & Benelux', bonus: 3, tone: '#c3b0f2' },
    ibe: { name: 'Iberia', bonus: 2, tone: '#f2d675' },
    cen: { name: 'Central Europe', bonus: 4, tone: '#f0a0b8' },
    ita: { name: 'Italy & the Alps', bonus: 2, tone: '#8fd18a' },
    bal: { name: 'The Balkans & Anatolia', bonus: 3, tone: '#ffb26b' },
    east: { name: 'The East', bonus: 3, tone: '#7fe0d0' }
  },
  T: {
    ire: ['Ireland', 'brit'], sco: ['Scotland', 'brit'], yor: ['York', 'brit'], lon: ['London', 'brit'],
    isl: ['Iceland', 'nord'], nor: ['Norway', 'nord'], swe: ['Sweden', 'nord'], fin: ['Finland', 'nord'], den: ['Denmark', 'nord'],
    par: ['Paris', 'fra'], lyo: ['Lyon', 'fra'], bor: ['Bordeaux', 'fra'], bnl: ['Low Countries', 'fra'],
    lis: ['Lisbon', 'ibe'], mad: ['Madrid', 'ibe'], sev: ['Seville', 'ibe'], bar: ['Barcelona', 'ibe'],
    ber: ['Berlin', 'cen'], mun: ['Munich', 'cen'], war: ['Warsaw', 'cen'], pra: ['Prague', 'cen'], bud: ['Budapest', 'cen'],
    mil: ['Milan', 'ita'], rom: ['Rome', 'ita'], alp: ['The Alps', 'ita'],
    bel: ['Belgrade', 'bal'], ath: ['Athens', 'bal'], sof: ['Sofia', 'bal'], buc: ['Bucharest', 'bal'], ist: ['Istanbul', 'bal'], ana: ['Anatolia', 'bal'],
    lvi: ['Lviv', 'east'], kyi: ['Kyiv', 'east'], min: ['Minsk', 'east'], rig: ['The Baltics', 'east'], mos: ['Moscow', 'east']
  },
  LANES: [['isl', 'sco'], ['isl', 'nor'], ['sco', 'nor'], ['ire', 'lon'], ['lon', 'par'], ['lon', 'bnl'], ['den', 'swe'], ['den', 'nor'], ['swe', 'rig'], ['fin', 'rig'], ['rom', 'bel'], ['rom', 'ath'], ['lyo', 'rom'], ['ana', 'kyi'], ['ana', 'mos'], ['ist', 'buc']],
  REALM_OFF: {},
  BADGE: { yor: P(-1.3, 54.7), lon: P(-0.7, 51.7) },
  legend: [6, 410, .7],
  SEA_AT: { 'Atlantic Ocean': P(-15.5, 41.5) },
  SEA_HIDE: ['Baltic Sea'],
  demoRealm: 'ibe',
  relief: (mx, my) => [bump(MTN, mx, my), bump(SAND, mx, my)],
  events: { sand: ['ibe', 'bal'], snow: ['nord', 'east'] },
  missions: [
    { id: 'e-brit-ibe', k: 'realms', ic: 'anchor', title: 'Atlantic Coast', realms: ['brit', 'ibe'], plus: 1 },
    { id: 'e-fra-ita', k: 'realms', ic: 'crown', title: 'Old Empires', realms: ['fra', 'ita'] },
    { id: 'e-nord-east', k: 'realms', ic: 'snowflake', title: 'Winter Kingdoms', realms: ['nord', 'east'] },
    { id: 'e-cen-bal', k: 'realms', ic: 'flame', title: 'Down the Danube', realms: ['cen', 'bal'] },
    { id: 'e-ibe-ita', k: 'realms', ic: 'sun', title: 'Mediterranean Sun', realms: ['ibe', 'ita'], plus: 1 },
    { id: 'e-caps', k: 'set', ic: 'map-pin', title: 'Five Capitals', ids: ['lon', 'par', 'ber', 'mad', 'rom'] },
    { id: 'e-med', k: 'set', ic: 'globe', title: 'Mediterranean Ports', ids: ['bar', 'lyo', 'rom', 'ath', 'ist', 'sev'] },
    { id: 'e-baltic', k: 'set', ic: 'feather', title: 'Around the Baltic', ids: ['den', 'swe', 'fin', 'rig', 'war', 'ber'] }
  ]
};
