// Prints every picture the Higher or Lower decks need: slug, Wikipedia article, and whether it shows a person.
import { DECKS, picOf } from '../../js/hilo-decks.js';
const out = {};
for (const d of Object.values(DECKS)) for (const it of d.items) out[picOf(it)] = { title: (it[2] || it[0]).replace(/ /g, '_'), face: !!(out[picOf(it)]?.face || d.people) };
console.log(JSON.stringify(out));
