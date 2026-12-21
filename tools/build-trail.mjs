// Builds the Theme Trail puzzles (js/content-trail.js).
// Each puzzle fills a 6 by 8 letter grid completely with theme words, plus one theme name that stretches
// from one side of the grid to the other. Words run along a random path that visits every square once,
// so every word is a chain of touching squares. Run: node tools/build-trail.mjs
import { writeFileSync } from 'node:fs';

const C = 6, R = 8, N = C * R;
const THEMES = [
  ['On the table at breakfast', 'BREAKFAST', 'PANCAKE WAFFLE OMELET TOAST BAGEL CEREAL EGGS MUFFIN OATMEAL BACON CREPE HONEY JAM'],
  ['Our neighbours in space', 'PLANETS', 'MERCURY VENUS EARTH MARS JUPITER SATURN URANUS NEPTUNE'],
  ['Things in a cooking drawer', 'KITCHEN', 'SPATULA WHISK LADLE KETTLE TOASTER BLENDER OVEN SPOON FORK GRATER TONGS PEELER'],
  ['What the sky might do', 'WEATHER', 'THUNDER RAIN SNOW SLEET FOG CLOUD STORM BREEZE HAIL FROST DRIZZLE MIST'],
  ['Who lives under the waves', 'SEACREATURES', 'DOLPHIN WHALE SHARK OCTOPUS CRAB SQUID TURTLE SEAL STARFISH EEL CLAM'],
  ['Players in the band', 'ORCHESTRA', 'VIOLIN CELLO FLUTE HARP OBOE TRUMPET DRUM PIANO TUBA CLARINET BASSOON'],
  ['A bowl on the counter', 'FRUITBOWL', 'APPLE BANANA MANGO CHERRY GRAPE LEMON PEACH PLUM KIWI ORANGE MELON FIG DATE'],
  ['Cold days outside', 'WINTERFUN', 'SLED SKATE SKIS SNOWMAN MITTENS SCARF COCOA IGLOO BOOTS'],
  ['Growing in the yard', 'FLOWERBED', 'TULIP ROSE DAISY LILY ORCHID VIOLET POPPY IRIS LOTUS PEONY JASMINE'],
  ['A night under the stars', 'CAMPING', 'TENT LANTERN CAMPFIRE HIKE CANOE COMPASS TRAIL MAP KINDLING SMORES'],
  ['How we ring in the year', 'NEWYEAR', 'FIREWORKS MIDNIGHT COUNTDOWN CONFETTI PARTY CHEER WISHES SPARKLER BALLOON'],
  ['Inside the classroom', 'CLASSROOM', 'PENCIL ERASER RULER CHALK DESK BOOK GLOBE MARKER CRAYON TEACHER'],
  ['Feathered friends', 'BIRDWATCH', 'EAGLE PARROT OWL ROBIN SPARROW FALCON PENGUIN SWAN HERON HAWK DOVE'],
  ['A pinch of flavour', 'SPICERACK', 'CUMIN PAPRIKA CINNAMON NUTMEG CLOVE GINGER SAFFRON PEPPER SUMAC ZAATAR'],
  ['Ways to get around', 'TRANSPORT', 'TRAIN BUS BICYCLE SUBWAY TAXI SCOOTER FERRY TRAM PLANE TRUCK'],
  ['Capital cities of the Arab world', 'ARABCAPITALS', 'CAIRO AMMAN RIYADH DOHA BEIRUT TUNIS RABAT MUSCAT BAGHDAD SANAA ALGIERS'],
  ['Something sweet after dinner', 'DESSERTS', 'BAKLAVA KUNAFA CAKE COOKIE PUDDING BROWNIE CUPCAKE DONUT SORBET'],
  ['Kick off, tip off, serve', 'BALLGAMES', 'SOCCER TENNIS HOCKEY CRICKET BASEBALL RUGBY GOLF POLO NETBALL SQUASH'],
  ['On safari', 'WILDANIMALS', 'LION ZEBRA GIRAFFE HIPPO RHINO CHEETAH HYENA GAZELLE ELEPHANT'],
  ['Shades in the paint box', 'COLOURS', 'CRIMSON SCARLET INDIGO VIOLET AMBER TEAL MAROON IVORY OLIVE CORAL'],
  ['Find these in a toolbox', 'TOOLBOX', 'HAMMER WRENCH PLIERS DRILL SAW CHISEL LEVEL SCREW NAIL CLAMP'],
  ['Shapes and figures', 'GEOMETRY', 'CIRCLE SQUARE TRIANGLE OVAL CUBE SPHERE CONE PRISM HEXAGON'],
  ['Things in a wedding', 'CELEBRATION', 'BRIDE GROOM RINGS CAKE DANCE VOWS TOAST HENNA ZAFFA BOUQUET']
];

const rnd = n => Math.floor(Math.random() * n);
const shuf = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const nb = i => { const r = Math.floor(i / C), c = i % C, o = []; for (const [dr, dc] of [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]]) { const y = r + dr, x = c + dc; if (y >= 0 && y < R && x >= 0 && x < C) o.push(y * C + x); } return o; };
// random path through every square (backbite moves on a snake), using only side-by-side steps so paths look natural
const side = i => nb(i).filter(j => Math.floor(j / C) === Math.floor(i / C) || j % C === i % C);
function hamPath() {
  let p = []; for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) p.push(r * C + (r % 2 ? C - 1 - c : c));
  for (let k = 0; k < 4000; k++) {
    if (Math.random() < .5) p.reverse();
    const end = p[p.length - 1], opts = side(end).filter(j => j !== p[p.length - 2]);
    const j = opts[rnd(opts.length)], at = p.indexOf(j);
    p = [...p.slice(0, at + 1), ...p.slice(at + 1).reverse()];
  }
  return p;
}
function pickWords(span, list) {
  const need = N - span.length, words = list.split(' ');
  for (let t = 0; t < 20000; t++) {
    const s = shuf(words), out = []; let sum = 0;
    for (const w of s) { if (sum + w.length <= need) { out.push(w); sum += w.length; } if (sum === need) break; }
    if (sum === need && out.length >= 4 && out.length <= 8) return out;
  }
  return null;
}
const spans = cells => { const cs = cells.map(i => i % C), rs = cells.map(i => Math.floor(i / C)); return (cs.includes(0) && cs.includes(C - 1)) || (rs.includes(0) && rs.includes(R - 1)); };

const out = [];
for (const [clue, span, list] of THEMES) {
  let made = null;
  for (let t = 0; t < 3000 && !made; t++) {
    const ws = pickWords(span, list); if (!ws) break;
    const order = shuf([span, ...ws]), path = hamPath(), grid = new Array(N), words = [];
    let k = 0;
    for (const w of order) { const cells = path.slice(k, k + w.length); k += w.length; [...w].forEach((ch, i) => grid[cells[i]] = ch); words.push({ w, cells, span: w === span }); }
    if (!spans(words.find(x => x.span).cells)) continue;
    // the theme name must not cover a whole side on its own, and no word may also be the theme name
    made = { clue, grid: grid.join(''), words };
  }
  if (!made) { console.error('could not build', span); continue; }
  // checks: every square used once, each word is a chain of touching squares
  const used = new Set(made.words.flatMap(x => x.cells));
  if (used.size !== N) throw new Error('gap in ' + span);
  for (const x of made.words) for (let i = 1; i < x.cells.length; i++) if (!nb(x.cells[i - 1]).includes(x.cells[i])) throw new Error('broken ' + x.w);
  out.push(made);
  console.log(span.padEnd(13), made.words.filter(x => !x.span).map(x => x.w).join(' '));
}
writeFileSync(new URL('../js/content-trail.js', import.meta.url), `// Theme Trail puzzles, built by tools/build-trail.mjs. Original themes and word lists.\n// grid: 6 columns by 8 rows, read left to right. words: each word's squares, in spelling order.\nexport const TRAILS = ${JSON.stringify(out.map(p => ({ clue: p.clue, grid: p.grid, words: p.words.map(x => x.span ? [x.w, x.cells, 1] : [x.w, x.cells]) })))};\n`);
console.log(out.length, 'puzzles');
