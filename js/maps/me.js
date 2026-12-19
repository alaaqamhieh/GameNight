// Middle East map (the original board). Shapes in ../conquest-geo.js.
import { GEO } from '../conquest-geo.js';
export default {
  key: 'me', title: 'the Middle East', united: 'The Middle East is united', GEO,
  REALMS: {
    turkey: { name: 'Turkey & Cyprus', bonus: 2, tone: '#9fc4d8' },
    levant: { name: 'The Levant', bonus: 4, tone: '#8fd18a' },
    iraq: { name: 'Iraq & Kuwait', bonus: 3, tone: '#ffb26b' },
    arabia: { name: 'Saudi & Yemen', bonus: 4, tone: '#f2d675' },
    gulf: { name: 'Gulf States', bonus: 2, tone: '#7fe0d0' },
    nafrica: { name: 'North Africa', bonus: 4, tone: '#f0a0b8' },
    iran: { name: 'Iran', bonus: 4, tone: '#c3b0f2' }
  },
  T: {
    ist: ['Istanbul', 'turkey'], ank: ['Ankara', 'turkey'], erz: ['Gaziantep', 'turkey'], cyp: ['Cyprus', 'turkey'],
    alp: ['Aleppo', 'levant'], dam: ['Damascus', 'levant'], leb: ['Lebanon', 'levant'], pal: ['Palestine', 'levant'], jor: ['Jordan', 'levant'],
    mos: ['Mosul', 'iraq'], bag: ['Baghdad', 'iraq'], bas: ['Basra', 'iraq'], kuw: ['Kuwait', 'iraq'],
    hej: ['Jeddah', 'arabia'], njd: ['Riyadh', 'arabia'], asi: ['Abha', 'arabia'], san: ['Sanaa', 'arabia'], had: ['Aden', 'arabia'],
    ahs: ['Dammam', 'gulf'], qat: ['Qatar & Bahrain', 'gulf'], uae: ['UAE', 'gulf'], omn: ['Oman', 'gulf'],
    cai: ['Cairo', 'nafrica'], sin: ['Sinai', 'nafrica'], asw: ['Aswan', 'nafrica'], tri: ['Tripoli', 'nafrica'], ben: ['Benghazi', 'nafrica'], sud: ['Khartoum', 'nafrica'],
    teh: ['Tehran', 'iran'], msh: ['Mashhad', 'iran'], isf: ['Isfahan', 'iran'], ahv: ['Ahvaz', 'iran'], shi: ['Shiraz', 'iran'], ker: ['Bandar Abbas', 'iran']
  },
  // sea crossings (land borders come from the shapes)
  LANES: [['cyp', 'ank'], ['cyp', 'leb'], ['sin', 'hej'], ['asw', 'hej'], ['sud', 'hej'], ['shi', 'qat'], ['ker', 'uae'], ['ker', 'omn']],
  // badge spots moved into open sea where small places sit too close together
  AT_FIX: { cyp: [[386, 182], [417.7, 171.9]], leb: [[441, 203], [478, 186]], pal: [[417, 235], [456.1, 250.8]] },
  NAME_LEFT: ['cyp', 'leb', 'pal'],
  // each region is nudged a little apart from its neighbours, so a dark gap and a coloured rim show where regions meet
  REALM_OFF: { turkey: [0, -8], levant: [-7, 0], iraq: [5, -3], arabia: [0, 7], gulf: [9, 7], nafrica: [-7, 4], iran: [11, -2] },
  SEA_AT: { 'Mediterranean Sea': [238, 196] }, SEA_HIDE: ['The Gulf'],
  legend: [14, 478, 1],
  // mountains: Anatolia (north), the Zagros and the Iranian plateau (east); dunes over Arabia and the Sahara
  relief: (mx, my, cl) => [Math.max(cl(1 - my / 230) * cl((mx - 250) / 120), cl((mx - 660) / 120) * cl(1 - (my - 120) / 330)), cl((my - 260) / 120) * cl(1 - (mx - 700) / 80)],
  demoRealm: 'gulf',
  events: { sand: ['arabia', 'nafrica'], snow: ['turkey', 'iran'] },
  missions: [
    { id: 'r-iran-gulf', k: 'realms', ic: 'flame', title: 'Lord of the Gulf', realms: ['iran', 'gulf'] },
    { id: 'r-afr-lev', k: 'realms', ic: 'crown', title: 'Nile to Levant', realms: ['nafrica', 'levant'] },
    { id: 'r-ara-irq', k: 'realms', ic: 'sun', title: 'Desert Crown', realms: ['arabia', 'iraq'] },
    { id: 'r-iran-irq', k: 'realms', ic: 'gem', title: 'Two Rivers and the Plateau', realms: ['iran', 'iraq'] },
    { id: 'r-tur-lev', k: 'realms', ic: 'flag', title: 'Northern Arc', realms: ['turkey', 'levant'], plus: 1 },
    { id: 'cities', k: 'set', ic: 'map-pin', title: 'Five Capitals', ids: ['cai', 'bag', 'teh', 'njd', 'ank'] },
    { id: 'old', k: 'set', ic: 'feather', title: 'Old Cities', ids: ['pal', 'dam', 'bag', 'ist', 'cai', 'alp'] },
    { id: 'red', k: 'set', ic: 'globe', title: 'Shores of the Red Sea', ids: ['sin', 'asw', 'sud', 'hej', 'asi', 'san'] },
    { id: 'gulf', k: 'set', ic: 'anchor', title: 'Ring the Gulf', ids: ['kuw', 'bas', 'ahv', 'shi', 'ahs', 'qat', 'uae'] }
  ]
};
