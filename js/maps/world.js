// World map: 39 territories in 7 regions. Shapes in ./world-geo.js (Natural Earth, public domain).
import { GEO } from './world-geo.js';
// map units: x = (lon + 169) * 5, y = (84 - lat) * 5
const P = (lon, lat) => [(lon + 169) * 5, (84 - lat) * 5];
const bump = (list, mx, my) => list.reduce((m, [x, y, r]) => Math.max(m, Math.exp(-((mx - x) ** 2 + (my - y) ** 2) / (r * r))), 0);
const MTN = [[...P(-115, 45), 70], [...P(-120, 58), 60], [...P(-70, -20), 55], [...P(-72, -38), 50], [...P(-78, 2), 40], [...P(10, 46), 30], [...P(85, 32), 80], [...P(75, 40), 50], [...P(44, 40), 35], [...P(52, 33), 40], [...P(38, 9), 35], [...P(-6, 32), 25], [...P(100, 50), 40], [...P(140, 63), 45], [...P(146, -30), 30]];
const SAND = [[...P(10, 24), 110], [...P(45, 23), 70], [...P(132, -25), 70], [...P(105, 42), 55], [...P(22, -22), 35]];
export default {
  key: 'world', title: 'the world', united: 'The world is united', GEO, wrap: true,
  REALMS: {
    na: { name: 'North America', bonus: 5, tone: '#9fc4d8' },
    sa: { name: 'South America', bonus: 2, tone: '#8fd18a' },
    eu: { name: 'Europe', bonus: 5, tone: '#c3b0f2' },
    af: { name: 'Africa', bonus: 3, tone: '#f2d675' },
    me: { name: 'Middle East', bonus: 2, tone: '#ffb26b' },
    as: { name: 'Asia', bonus: 7, tone: '#f0a0b8' },
    oc: { name: 'Oceania', bonus: 2, tone: '#7fe0d0' }
  },
  T: {
    aka: ['Alaska', 'na'], wca: ['Western Canada', 'na'], eca: ['Eastern Canada', 'na'], grl: ['Greenland', 'na'], wus: ['Western US', 'na'], eus: ['Eastern US', 'na'], mex: ['Mexico & Caribbean', 'na'],
    ven: ['Colombia & Venezuela', 'sa'], bra: ['Brazil', 'sa'], per: ['Peru & Bolivia', 'sa'], arg: ['Argentina & Chile', 'sa'],
    bri: ['Britain & Ireland', 'eu'], sca: ['Scandinavia', 'eu'], weu: ['Western Europe', 'eu'], ceu: ['Central Europe', 'eu'], seu: ['Southern Europe', 'eu'], eeu: ['Eastern Europe', 'eu'], rus: ['Moscow', 'eu'],
    naf: ['North Africa', 'af'], egy: ['Egypt & Sudan', 'af'], waf: ['West Africa', 'af'], caf: ['Central Africa', 'af'], eaf: ['East Africa', 'af'], saf: ['Southern Africa', 'af'],
    lev: ['Turkey & Levant', 'me'], ara: ['Arabia & Iraq', 'me'], irn: ['Iran & Afghanistan', 'me'],
    cas: ['Central Asia', 'as'], ind: ['India', 'as'], chn: ['China', 'as'], mng: ['Mongolia', 'as'], sib: ['Siberia', 'as'], fea: ['Far East', 'as'], jpn: ['Japan & Korea', 'as'], sea: ['Southeast Asia', 'as'],
    idn: ['Indonesia', 'oc'], aus: ['Western Australia', 'oc'], eau: ['Eastern Australia', 'oc'], nzl: ['New Zealand', 'oc']
  },
  LANES: [['grl', 'eca'], ['grl', 'sca'], ['grl', 'bri'], ['bri', 'weu'], ['bri', 'sca'], ['naf', 'weu'], ['naf', 'seu'], ['bra', 'waf'], ['aka', 'fea'], ['jpn', 'fea'], ['idn', 'aus'], ['idn', 'eau'], ['eau', 'nzl'], ['eaf', 'ara'], ['egy', 'ara'], ['ind', 'ara'], ['jpn', 'idn']],
  // army numbers moved into open sea where European lands crowd together
  BADGE: { bri: P(-15, 57), weu: P(-13, 44.5), seu: P(17, 36) },
  seaSize: 22,
  legend: [30, 440, 1],
  relief: (mx, my) => [bump(MTN, mx, my), bump(SAND, mx, my)],
  demoRealm: 'oc',
  events: { sand: ['af', 'me'], snow: ['na', 'eu'] },
  missions: [
    { id: 'w-na-af', k: 'realms', ic: 'flame', title: 'Two Continents', realms: ['na', 'af'] },
    { id: 'w-as-sa', k: 'realms', ic: 'crown', title: 'East and South', realms: ['as', 'sa'] },
    { id: 'w-eu-sa', k: 'realms', ic: 'flag', title: 'Old World, New World', realms: ['eu', 'sa'], plus: 1 },
    { id: 'w-as-oc', k: 'realms', ic: 'sun', title: 'Rim of the Pacific', realms: ['as', 'oc'] },
    { id: 'w-eu-oc', k: 'realms', ic: 'anchor', title: 'Far Shores', realms: ['eu', 'oc'], plus: 1 },
    { id: 'w-cities', k: 'set', ic: 'map-pin', title: 'World Cities', ids: ['eus', 'bri', 'jpn', 'egy', 'bra', 'ind'] },
    { id: 'w-silk', k: 'set', ic: 'feather', title: 'The Silk Road', ids: ['chn', 'cas', 'irn', 'lev', 'seu'] }
  ]
};
