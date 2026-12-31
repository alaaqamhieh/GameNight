// Abu Shanab, the storyteller host: short recorded jokes at game moments.
// Voice made with ElevenLabs on the free plan (fine for family game night, not for selling the game).
// Each moment has a few clips; abuLine() picks one the room hasn't heard lately and returns its file,
// which the narrator plays like any recorded line.
let DIR = 'audio/abu';
const F = n => `${DIR}/${n}.mp3`;
export const setAbuDir = d => { if (d) { DIR = d; if (preloaded) { preloaded = false; setAbu(on); } } }; // his jokes, re-voiced by a new speaker
export const ABU = {
  hello: ['16-welcome', '01-gather-round'],
  waiting: ['17-waiting-cousin'],
  start: ['18-everyone-here', '01-gather-round'],
  first: ['56-first-round'],
  round: ['14-cookie-tin', '57-fresh-start', '58-wake-cousin'],
  trivia: ['59-trivia'],
  spell: ['60-spelling'],
  puzzle: ['61-puzzle'],
  quick: ['32b-quick-uncle'],
  mafia: ['22-mafia-eyes'],
  night: ['23b-night-bamia'],
  morning: ['62-morning'],
  conquest: ['63-conquest'],
  sketch: ['64-sketch'],
  charades: ['27-charades'],
  hum: ['65-hum'],
  imposter: ['66-imposter'],
  tease: ['02-and-the-answer'],
  right: ['06-correct-cousin', '33-correct-knafeh', '67-surgeon', '68-screenshot', '69-aunties', '70-group-chat', '71-clap', '72-listen'],
  wrong: ['38-wrong-cookie-tin', '74-whole-chest', '75-photos-2009', '76-head-was', '77-dont-look', '78-a-choice', '79-question-fault'],
  close: ['40-close-cousin'],
  allRight: ['12-louder', '73-suspicious'],
  hurry: ['42-yalla-tea', '80-ten-guess', '81-ten-order'],
  slow: ['82-we-wait'],
  timesUp: ['83-times-up'],
  scores: ['44-scores', '87-look-away'],
  leader: ['84-humble', '85-family-dinner'],
  comeback: ['86-climbed'],
  tie: ['09-tie-bill', '48-close-buffet'],
  last: ['46-last-place', '88-long-night'],
  lastQ: ['50-last-question'],
  winner: ['89-bragging', '90-compared'],
  second: ['91-so-close'],
  bye: ['92-leaving'],
  calm: [],
  countdown: ['93-count-down'],
  newyear: ['54-happy-new-year']
};
// Alaa's picks (Dec 23) plus 40 new lines in the style they chose (Dec 24). 23 and 32 were re-recorded with their edits; 43 was replaced by 83.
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
