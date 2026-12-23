// Abu Shanab, the storyteller host: short recorded jokes at game moments.
// Voice made with ElevenLabs on the free plan (fine for family game night, not for selling the game).
// Each moment has a few clips; abuLine() picks one the room hasn't heard lately and returns its file,
// which the narrator plays like any recorded line.
const F = n => `audio/abu/${n}.mp3`;
export const ABU = {
  hello: ['16-welcome', '01-gather-round', '07-arab-time'],
  waiting: ['17-waiting-cousin'],
  start: ['18-everyone-here', '01-gather-round'],
  first: ['19-round-one'],
  round: ['20-new-round', '14-cookie-tin'],
  trivia: ['21-trivia'],
  spell: ['29-spelling'],
  puzzle: ['31-puzzle'],
  quick: ['32-quick-hands'],
  mafia: ['22-mafia-eyes'],
  night: ['23-night-falls'],
  morning: ['24-morning'],
  conquest: ['25-conquest'],
  sketch: ['26-sketch'],
  charades: ['27-charades'],
  hum: ['28-hum-it'],
  imposter: ['30-imposter'],
  tease: ['02-and-the-answer'],
  right: ['06-correct-cousin', '33-correct-knafeh', '34-correct-teta', '35-correct-humble', '36-bravo-secret', '03-wallah'],
  wrong: ['05-wrong-cousin', '37-wrong-confidence', '38-wrong-cookie-tin', '39-wrong-mother', '04-chose-poorly'],
  close: ['40-close-cousin'],
  allRight: ['12-louder'],
  hurry: ['41-ten-seconds', '42-yalla-tea'],
  slow: ['08-uncle-gps'],
  timesUp: ['11-phones-down', '43-times-up-excuses'],
  scores: ['44-scores'],
  leader: ['45-new-leader'],
  comeback: ['47-comeback'],
  tie: ['09-tie-bill', '48-close-buffet'],
  last: ['46-last-place', '10-not-losing'],
  lastQ: ['50-last-question'],
  winner: ['51-winner-dishes', '52-champion-eid'],
  second: ['53-second-place'],
  bye: ['15-goodbyes'],
  calm: ['13-just-talking'],
  countdown: ['55-countdown'],
  newyear: ['54-happy-new-year']
};
// 49 ("Final round! Double points!") is left out: the game has no double points.
// how his face and hands play each moment on the TV
const MOOD = { hello: 'happy', waiting: 'sassy', start: 'cheer', first: 'sassy', round: 'happy', trivia: 'sassy', spell: 'happy', puzzle: 'think', quick: 'cheer',
  mafia: 'sassy', night: 'think', morning: 'shocked', conquest: 'sassy', sketch: 'happy', charades: 'sassy', hum: 'happy', imposter: 'sassy', tease: 'think',
  right: 'cheer', wrong: 'shocked', close: 'think', allRight: 'cheer', hurry: 'shocked', slow: 'sassy', timesUp: 'shocked', scores: 'happy', leader: 'cheer',
  comeback: 'cheer', tie: 'shocked', last: 'sad', lastQ: 'sassy', winner: 'cheer', second: 'happy', bye: 'happy', calm: 'think', countdown: 'cheer', newyear: 'cheer' };
const moodByFile = {};
for (const [k, list] of Object.entries(ABU)) for (const n of list) moodByFile[n] ||= MOOD[k];
export const moodOf = src => { const m = String(src).match(/abu\/([^/]+)\.mp3/); return m ? moodByFile[m[1]] || 'happy' : ''; };
const ALL = [...new Set(Object.values(ABU).flat())];

let on = true, preloaded = false;
export const abuOn = () => on;
export function setAbu(v) {
  on = !!v;
  if (on && !preloaded) { preloaded = true; ALL.forEach(n => { const a = new Audio(); a.preload = 'auto'; a.src = F(n); }); }
}
// One clip for this moment, or '' when Abu is off. chance (0 to 1) lets busy moments speak only some of the time.
export function abuLine(moment, chance = 1) {
  if (!on || Math.random() > chance) return '';
  const list = ABU[moment]; if (!list?.length) return '';
  // a line plays once per game night; when a moment's lines are used up he stays quiet instead of repeating
  const left = list.filter(x => !used.has(x)); if (!left.length) return '';
  const n = left[Math.floor(Math.random() * left.length)];
  used.add(n);
  return F(n);
}
let used = new Set();
// a new game night starts with every line fresh
export function resetAbu() { used = new Set(); }
let anyHeard = [];
// Any clip at all, for the lobby's "Hear Abu Shanab" button.
export function abuAny() {
  if (anyHeard.length >= ALL.length) anyHeard = [];
  const left = ALL.filter(x => !anyHeard.includes(x)), n = left[Math.floor(Math.random() * left.length)];
  anyHeard.push(n);
  return F(n);
}
