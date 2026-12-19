// Arab world map: 39 territories in 9 regions. Shapes in ./arab-geo.js (Natural Earth, public domain).
import { GEO } from './arab-geo.js';
// map units: x = (lon + 22) * 12 * cos 20°, y = (40.5 - lat) * 12
const CX = 12 * Math.cos(20 * Math.PI / 180), P = (lon, lat) => [(lon + 22) * CX, (40.5 - lat) * 12];
const bump = (list, mx, my) => list.reduce((m, [x, y, r]) => Math.max(m, Math.exp(-((mx - x) ** 2 + (my - y) ** 2) / (r * r))), 0);
const MTN = [[...P(-6, 32), 55], [...P(5, 36), 40], [...P(5, 24), 45], [...P(17, 21), 35], [...P(43, 37), 45], [...P(36, 33.5), 22], [...P(42, 18), 45], [...P(44, 15), 40], [...P(57, 23), 30], [...P(45, 10), 30], [...P(24, 13), 30]];
const SAND = [[...P(3, 26), 160], [...P(25, 26), 110], [...P(48, 22), 90], [...P(-12, 20), 70]];
export default {
  key: 'arab', title: 'the Arab world', united: 'The Arab world is united', GEO,
  REALMS: {
    maghreb: { name: 'The Maghreb', bonus: 5, tone: '#9fc4d8' },
    libya: { name: 'Libya', bonus: 2, tone: '#c3b0f2' },
    nile: { name: 'The Nile', bonus: 4, tone: '#f0a0b8' },
    horn: { name: 'The Horn', bonus: 2, tone: '#a8d8b0' },
    levant: { name: 'The Levant', bonus: 3, tone: '#8fd18a' },
    iraq: { name: 'Iraq & Kuwait', bonus: 3, tone: '#ffb26b' },
    arabia: { name: 'Saudi Arabia', bonus: 4, tone: '#f2d675' },
    gulf: { name: 'Gulf & Oman', bonus: 3, tone: '#7fe0d0' },
    yemen: { name: 'Yemen', bonus: 2, tone: '#e8b48a' }
  },
  T: {
    rab: ['Rabat', 'maghreb'], wsa: ['Western Sahara', 'maghreb'], nkc: ['Nouakchott', 'maghreb'], alg: ['Algiers', 'maghreb'], tam: ['Tamanrasset', 'maghreb'], tun: ['Tunis', 'maghreb'],
    tri: ['Tripoli', 'libya'], sab: ['Sabha', 'libya'], ben: ['Benghazi', 'libya'],
    cai: ['Cairo', 'nile'], sin: ['Sinai', 'nile'], asw: ['Aswan', 'nile'], khr: ['Khartoum', 'nile'], fas: ['El Fasher', 'nile'],
    dji: ['Djibouti', 'horn'], har: ['Hargeisa', 'horn'], bos: ['Bosaso', 'horn'], mog: ['Mogadishu', 'horn'],
    alp: ['Aleppo', 'levant'], dam: ['Damascus', 'levant'], leb: ['Lebanon', 'levant'], pal: ['Palestine', 'levant'], amm: ['Amman', 'levant'],
    mos: ['Mosul', 'iraq'], bag: ['Baghdad', 'iraq'], bas: ['Basra', 'iraq'], kuw: ['Kuwait', 'iraq'],
    tab: ['Tabuk', 'arabia'], jed: ['Jeddah', 'arabia'], riy: ['Riyadh', 'arabia'], dmm: ['Dammam', 'arabia'], abh: ['Abha', 'arabia'],
    qat: ['Qatar & Bahrain', 'gulf'], uae: ['UAE', 'gulf'], mus: ['Muscat', 'gulf'], sal: ['Salalah', 'gulf'],
    san: ['Sanaa', 'yemen'], adn: ['Aden', 'yemen'], mkl: ['Mukalla', 'yemen']
  },
  LANES: [['sin', 'tab'], ['asw', 'jed'], ['khr', 'jed'], ['dji', 'san'], ['har', 'adn'], ['bos', 'mkl'], ['qat', 'uae']],
  NAME_LEFT: ['leb', 'pal'],
  // army numbers moved apart where small places crowd together
  BADGE: { leb: P(33.4, 34.8), pal: P(32.4, 32.4), alp: P(37.5, 37.7), mos: P(43.2, 37.4), dji: P(40.4, 11.2), adn: P(47, 12.9), qat: P(51.7, 27.1), kuw: P(49.9, 29.7) },
  REALM_OFF: { maghreb: [-5, -3], libya: [0, -4], nile: [-3, 3], horn: [3, 7], levant: [-4, -5], iraq: [4, -5], arabia: [0, 4], gulf: [6, 4], yemen: [2, 8] },
  legend: [4, 316, .8],
  relief: (mx, my) => [bump(MTN, mx, my), bump(SAND, mx, my)],
  demoRealm: 'gulf',
  events: { sand: ['arabia', 'libya'], snow: ['maghreb', 'levant'] },
  missions: [
    { id: 'a-mag-nile', k: 'realms', ic: 'sun', title: 'Atlas to the Nile', realms: ['maghreb', 'nile'] },
    { id: 'a-lev-irq', k: 'realms', ic: 'gem', title: 'The Fertile Crescent', realms: ['levant', 'iraq'], plus: 1 },
    { id: 'a-ara-yem', k: 'realms', ic: 'crown', title: 'The Peninsula', realms: ['arabia', 'yemen'] },
    { id: 'a-gulf-horn', k: 'realms', ic: 'anchor', title: 'Ports and Straits', realms: ['gulf', 'horn'], plus: 1 },
    { id: 'a-libya-nile', k: 'realms', ic: 'flame', title: 'Desert Road', realms: ['libya', 'nile'] },
    { id: 'a-caps', k: 'set', ic: 'map-pin', title: 'Five Capitals', ids: ['cai', 'riy', 'bag', 'rab', 'dam'] },
    { id: 'a-red', k: 'set', ic: 'globe', title: 'Shores of the Red Sea', ids: ['sin', 'asw', 'khr', 'jed', 'abh', 'san'] },
    { id: 'a-med', k: 'set', ic: 'feather', title: 'Mediterranean Ports', ids: ['tun', 'tri', 'ben', 'cai', 'leb', 'alg'] }
  ]
};
