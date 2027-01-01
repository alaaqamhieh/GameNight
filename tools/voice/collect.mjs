// Collects every line the narrator can say, so they can be recorded ahead of time with a natural voice.
// Run: node tools/voice/collect.mjs  -> tools/voice/lines.json (the recording workflow reads it)
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
const noop = () => {};
Object.assign(globalThis, { window: globalThis, matchMedia: () => ({ matches: false, addEventListener: noop }), addEventListener: noop, localStorage: { getItem: () => null, setItem: noop } });
const { HOW, GAME_HOW, MIDNIGHT_LINES, SHOWDOWN, STAGE } = await import('../../js/narrator.js');
const { ROUNDS, TEAM_NAMES } = await import('../../js/shared.js');
const { allThemeLines } = await import('../../js/mafia-themes.js');
const { VO, HOWTO, CRIES, SHOW } = await import('../../js/conquest-host.js');
const { TERR, REALMS, loadMap, MAPS } = await import('../../js/conquest-map.js');
const { EVENTS, eventText } = await import('../../js/conquest-rules.js');
const { feudLines } = await import('../../js/content-feud.js');
const { SPELL, spellLine } = await import('../../js/content-spell.js');

export const voiceKey = t => createHash('sha1').update(t.trim()).digest('hex').slice(0, 12);
const out = [], seen = new Set();
const add = (text, file) => { text = text.trim(); if (!text || seen.has(text)) return; seen.add(text); out.push({ text, file: file || `audio/voice/${voiceKey(text)}.mp3` }); };

// Mafia: every theme's story lines
allThemeLines().forEach(t => add(t));
// game night
add('Hello! I will be your narrator tonight.'); add('Narrator is on. I will explain each game before it starts.');
Object.values(GAME_HOW).forEach(t => add(t));
feudLines().forEach(t => add(t));
[...Object.values(STAGE), ...Object.values(SHOWDOWN)].forEach(t => add(t)); // near the front, so a fresh run records them first
MIDNIGHT_LINES.forEach(t => add(t));
SHOW.forEach(x => add(x.s));
SPELL.forEach(([w, d, sn]) => { add(spellLine(w)); add(d); add(sn); });
for (const t of Object.keys(ROUNDS)) add(`${ROUNDS[t].name}. ${HOW[t] || ''}`);
// conquest
Object.values(VO).forEach(t => add(t));
add('I will explain each step of every turn out loud.');
add(HOWTO.map((h, i) => `Step ${i + 1}. ${h.t}. ${h.d}`).join(' '));
add('All armies placed. Let the conquest begin!'); add('Time is up.');
// every map's place names, regions and events
const mapEvents = [];
for (const k of Object.keys(MAPS)) {
  await loadMap(k);
  Object.values(TERR).forEach(t => { add(`${t.name} falls!`); add(`${t.name}, a capital city, has fallen!`); });
  Object.values(REALMS).forEach(r => add(`${r.name} conquered!`));
  for (const [id, E] of Object.entries(EVENTS)) for (const realm of E.realms || [null]) mapEvents.push(eventText({ id, realm }));
}
await loadMap('me');
for (const n of TEAM_NAMES) { add(`${n}, it's your turn.`); add(`${n} is knocked out!`); add(`${n} wins Midnight Conquest!`); }
add(`Next up. It's your turn.`); add('A side is knocked out!'); add('We have a winner! Well played, everyone.');
add('A secret mission is complete!'); add('Allies to the end!'); add('They win together!'); add('A spy slips behind enemy lines.'); CRIES.forEach(t => add(t)); add('A truce has been broken!'); add('A truce is agreed. No attacks between them for two rounds.');
mapEvents.forEach(t => add(t));

writeFileSync(new URL('./lines.json', import.meta.url), JSON.stringify(out, null, 1) + '\n');
console.log(out.length, 'lines,', out.reduce((s, x) => s + x.text.length, 0), 'characters');
