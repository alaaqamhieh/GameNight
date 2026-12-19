// Collects every line the narrator can say, so they can be recorded ahead of time with a natural voice.
// Run: node tools/voice/collect.mjs  -> tools/voice/lines.json (the recording workflow reads it)
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
const noop = () => {};
Object.assign(globalThis, { window: globalThis, matchMedia: () => ({ matches: false, addEventListener: noop }), addEventListener: noop, localStorage: { getItem: () => null, setItem: noop } });
const { HOW, GAME_HOW, MIDNIGHT_LINES } = await import('../../js/narrator.js');
const { ROUNDS, TEAM_NAMES } = await import('../../js/shared.js');
const { LINES: MAFIA } = await import('../../js/mafia-host.js');
const { VO, HOWTO, CRIES, SHOW } = await import('../../js/conquest-host.js');
const { TERR, REALMS } = await import('../../js/conquest-map.js');
const { EVENTS, eventText } = await import('../../js/conquest-rules.js');
const { SPELL, spellLine } = await import('../../js/content-spell.js');

export const voiceKey = t => createHash('sha1').update(t.trim()).digest('hex').slice(0, 12);
const out = [], seen = new Set();
const add = (text, file) => { text = text.trim(); if (!text || seen.has(text)) return; seen.add(text); out.push({ text, file: file || `audio/voice/${voiceKey(text)}.mp3` }); };

// Mafia keeps its own file names
for (const [k, list] of Object.entries(MAFIA)) list.forEach((t, i) => add(t, `audio/narrator/${k}-${i}.mp3`));
// game night
add('Hello! I will be your narrator tonight.'); add('Narrator is on. I will explain each game before it starts.');
Object.values(GAME_HOW).forEach(t => add(t));
MIDNIGHT_LINES.forEach(t => add(t));
SHOW.forEach(x => add(x.s));
SPELL.forEach(([w, d, sn]) => { add(spellLine(w)); add(d); add(sn); });
for (const t of Object.keys(ROUNDS)) add(`${ROUNDS[t].name}. ${HOW[t] || ''}`);
// conquest
Object.values(VO).forEach(t => add(t));
add('I will explain each step of every turn out loud.');
add(HOWTO.map((h, i) => `Step ${i + 1}. ${h.t}. ${h.d}`).join(' '));
add('All armies placed. Let the conquest begin!'); add('Time is up.');
Object.values(TERR).forEach(t => { add(`${t.name} falls!`); add(`${t.name}, a capital city, has fallen!`); });
Object.values(REALMS).forEach(r => add(`${r.name} conquered!`));
for (const n of TEAM_NAMES) { add(`${n}, it's your turn.`); add(`${n} is knocked out!`); add(`${n} wins Midnight Conquest!`); }
add(`Next up. It's your turn.`); add('A side is knocked out!'); add('We have a winner! Well played, everyone.');
add('A secret mission is complete!'); add('Allies to the end!'); add('They win together!'); add('A spy slips behind enemy lines.'); CRIES.forEach(t => add(t)); add('A truce has been broken!'); add('A truce is agreed. No attacks between them for two rounds.');
for (const [id, E] of Object.entries(EVENTS)) for (const realm of E.realms || [null]) add(eventText({ id, realm }));

writeFileSync(new URL('./lines.json', import.meta.url), JSON.stringify(out, null, 1) + '\n');
console.log(out.length, 'lines,', out.reduce((s, x) => s + x.text.length, 0), 'characters');
