// The cast: ready-made characters, each with its own shape, face and attitude. Everyone taps one; a team shows as the
// coloured outline and one coloured thing they wear. Each entry: name, what they say, signature move (css), art(T, mood).
const K = '#16130d', W = '#fffaf0', G = '#f2b632';
const p = (d, f = 'none', x = '') => `<path d="${d}" fill="${f}" ${x}/>`;
const c = (x, y, r, f = W, e = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`;
const el = (x, y, a, b, f, e = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${e}/>`;
const r = (x, y, w, h, q, f, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${f}" ${e}/>`;
const NS = 'stroke="none"';
// an arm or leg: a dark line with the colour on top
const limb = (d, f, w = 6) => `<path d="${d}" fill="none" stroke-width="${w + 6}"/><path d="${d}" fill="none" stroke="${f}" stroke-width="${w}"/>`;
const legs = (a, b, y, f = K) => `<path d="M${a} ${y}V106h-6M${b} ${y}V106h6" fill="none" stroke="${K}" stroke-width="6"/>${f === K ? '' : `<path d="M${a} ${y}V105h-5M${b} ${y}V105h5" fill="none" stroke="${f}" stroke-width="2.5"/>`}`;
// arms go up when happy, hang when sad
const arms = (m, a, b, y, f, w = 6) => m === 'happy' ? limb(`M${a} ${y}L${a - 13} ${y - 22}M${b} ${y}L${b + 13} ${y - 22}`, f, w) : m === 'sad' ? limb(`M${a} ${y}l-6 22M${b} ${y}l6 22`, f, w) : limb(`M${a} ${y}q-12 4-10 16M${b} ${y}q12 4 10 16`, f, w);
const x2 = (x, y, s) => p(`M${x - s} ${y - s}l${2 * s} ${2 * s}m0 ${-2 * s}l${-2 * s} ${2 * s}`);
// eyes: kind is the attitude. a, b = centres, s = size
function eyes(m, kind, a, b, y, s = 7, lid = '#0003') {
  if (kind === 'shades') return p(`M${a - s - 5} ${y - s * .7 + (m === 'sad' ? 6 : 0)}H${b + s + 5}`) + [a, b].map(x => p(`M${x - s - 3} ${y - s * .7 + (m === 'sad' ? 6 : 0)}h${2 * s + 6}v${s * .6}q0 ${s * 1.1}-${s + 3} ${s * 1.1}t-${s + 3}-${s * 1.1}z`, K) + p(`M${x - s + 1} ${y - s * .2 + (m === 'sad' ? 6 : 0)}l4 5`, 'none', 'stroke="#fff" stroke-width="2.4"')).join('');
  if (m === 'sad') return x2(a, y, s * .6) + x2(b, y, s * .6);
  if (kind === 'sleepy') return m === 'happy' ? c(a, y, s) + c(b, y, s) + c(a, y, s * .5, K, NS) + c(b, y, s * .5, K, NS) : p(`M${a - s} ${y}q${s} ${s} ${2 * s} 0M${b - s} ${y}q${s} ${s} ${2 * s} 0`);
  if (kind === 'dot') return `<g class="bd-eyes">${c(a, y, s * .55, K, NS)}${c(b, y, s * .55, K, NS)}${c(a + 1.4, y - 1.6, s * .2, W, NS)}${c(b + 1.4, y - 1.6, s * .2, W, NS)}</g>`;
  const pu = kind === 'side' ? [s * .45, 0] : kind === 'mad' ? [0, s * .2] : kind === 'crazy' ? [-s * .3, -s * .3] : [0, 0];
  const base = [a, b].map((x, i) => c(x, y, kind === 'crazy' ? (i ? s * .8 : s * 1.2) : s) + c(x + (kind === 'crazy' && i ? -pu[0] : pu[0]), y + pu[1], s * (kind === 'crazy' ? .32 : .48), K, NS)).join('');
  const brow = kind === 'mad' ? p(`M${a - s - 2} ${y - s - 3}L${a + s} ${y - s * .4}M${b + s + 2} ${y - s - 3}L${b - s} ${y - s * .4}`, 'none', 'stroke-width="5.5"')
    : kind === 'bored' || kind === 'side' ? [a, b].map(x => p(`M${x - s} ${y - 1}a${s} ${s} 0 0 1 ${2 * s} 0z`, lid)).join('')
    : kind === 'diva' ? p(`M${a - s} ${y - 3}l-5-5m8 1-3-6M${b + s} ${y - 3}l5-5m-8 1 3-6`, 'none', 'stroke-width="3.4"') + [a, b].map(x => p(`M${x - s} ${y - 1}a${s} ${s} 0 0 1 ${2 * s} 0z`, lid)).join('') : '';
  return `<g class="bd-eyes">${base}${brow}</g>`;
}
function mouth(m, kind, x, y, w = 9) {
  if (m === 'sad') return p(`M${x - w} ${y + 4}q${w} -9 ${2 * w} 0`);
  if (m === 'happy') return p(`M${x - w} ${y - 2}h${2 * w}c0 ${w * 1.5}-${2 * w} ${w * 1.5}-${2 * w} 0z`, '#7a1f2b') + p(`M${x - w * .45} ${y + w * .62}q${w * .45}-${w * .5} ${w * .9} 0`, '#ff8a8a', NS);
  return kind === 'grump' ? p(`M${x - w} ${y + 3}q${w}-7 ${2 * w} 0`) : kind === 'smirk' ? p(`M${x - w * .8} ${y}q${w} 5 ${w * 1.8}-3`) : kind === 'o' ? el(x, y + 1, w * .5, w * .6, '#7a1f2b') : kind === 'flat' ? p(`M${x - w * .8} ${y}h${w * 1.6}`)
    : kind === 'teeth' ? p(`M${x - w} ${y - 3}h${2 * w}c0 ${w * 1.4}-${2 * w} ${w * 1.4}-${2 * w} 0z`, W) + p(`M${x - w * .8} ${y + 2}h${1.6 * w}M${x} ${y - 3}v9`, 'none', 'stroke-width="2.2"') : p(`M${x - w} ${y - 1}q${w} 8 ${2 * w} 0`);
}
// art returns [silhouette (also used for the team outline), face and details]
export const CAST = [
  ['Chill Camel', 'Too cool to run.', 'sway', (T, m) => [
    limb('M42 84V104M56 86V104M72 86V104M84 82V104', '#c98d48', 5) + p('M36 90V66c0-9 7-10 12-14 6-21 24-20 29 0 11 3 15 11 15 21v17z', '#d9a05b') + p('M18 34c0 28 4 48 24 54l12-18c-12-4-12-16-12-34z', '#d9a05b') + p('M40 16l6-11 4 13z', '#d9a05b') + p('M5 33c0-11 11-20 25-20 12 0 18 7 16 17-2 11-12 17-24 17S5 43 5 33z', '#e8b673'),
    p('M22 57c8 6 15 6 22 3l3 11c-9 5-16 5-24 1z', T) + eyes(m, 'shades', 20, 36, 25, 6) + mouth(m, 'smirk', 17, 38, 7) + c(8, 31, 1.6, K, NS)]],
  ['Hockey Moose', 'Sorry. Not sorry.', 'stomp', (T, m) => [
    p('M36 24C20 26 8 20 4 4c6 4 8 5 12 5-1-4 0-7 1-10 4 6 6 8 11 9 0-3 1-5 3-7 2 9 6 12 10 15zM64 24c16 2 28-4 32-20-6 4-8 5-12 5 1-4 0-7-1-10-4 6-6 8-11 9 0-3-1-5-3-7-2 9-6 12-10 15z', '#e7c58c') + legs(38, 62, 96) + arms(m, 24, 76, 74, T) + p('M26 98V74c0-12 10-16 24-16s24 4 24 16v24z', T) + p('M32 34c0-11 7-17 18-17s18 6 18 17l5 19c2 10-9 16-23 16s-25-6-23-16z', '#8a5a35'),
    p('M29 50c6-5 36-5 42 0 4 10-7 17-21 17s-25-7-21-17z', '#b98655') + c(42, 53, 2.4, K, NS) + c(58, 53, 2.4, K, NS) + eyes(m, 'side', 42, 58, 35, 6.5, '#6d4426') + mouth(m, 'teeth', 50, 60, 6) + p('M28 84h44', 'none', `stroke="${W}" stroke-width="5"`) + p('M46 90h8v6h-8z', W, NS)]],
  ['Angry Shawarma', 'Extra garlic. Zero mercy.', 'shake', (T, m) => [
    legs(42, 58, 98) + arms(m, 28, 72, 62, '#e6bd7e') + p('M32 14c-6-10 6-14 9-7 2-9 13-9 13 0 6-7 17-1 11 8z', '#7cb342') + p('M30 16c8-6 32-6 40 0l3 70c1 10-9 14-23 14s-24-4-23-14z', '#eec98d'),
    c(40, 15, 5, '#e2574a') + c(59, 14, 5, '#9a5a2e') + p('M27 66l46-8 1 30c-1 9-10 12-24 12s-24-3-24-12z', T) + p('M29 76l42-8', 'none', `stroke="${W}" stroke-width="4"`) + eyes(m, 'mad', 40, 60, 37, 7.5) + mouth(m, 'grump', 50, 50, 8)]],
  ['Teta', 'Come here, habibi.', 'slap', (T, m) => [
    (m === 'sad' ? limb('M78 70l8 18', T) + p('M80 88h12l2 14h-12z', '#d96aa0') : limb('M76 70L88 44', T) + p('M80 14c8-4 16 0 16 8l-3 20c-1 5-11 4-11-1z', '#d96aa0')) + limb('M24 70l-8 16', T) + legs(40, 60, 98, '#eab892') + p('M22 98c0-26 8-38 28-38s28 12 28 38z', T) + c(50, 6, 11, '#d5d3dc') + p('M22 40c0-22 12-32 28-32s28 10 28 32c0 8-4 12-8 14H30c-4-2-8-6-8-14z', '#d5d3dc') + p('M29 40c0-14 8-20 21-20s21 6 21 20-8 26-21 26-21-12-21-26z', '#f0c39d'),
    p('M85 20l6 2', 'none') + c(40, 40, 9, '#ffffffaa') + c(60, 40, 9, '#ffffffaa') + p('M49 40h2') + (m === 'sad' ? x2(40, 40, 3.5) + x2(60, 40, 3.5) : c(41, 41, 3, K, NS) + c(59, 41, 3, K, NS)) + p('M31 28l14 4M69 28l-14 4', 'none', 'stroke-width="4"') + mouth(m, 'smirk', 50, 56, 7) + [30, 42, 54, 66].map((x, i) => c(x + 2, 84 + i % 2 * 5, 3, W, NS)).join('')]],
  ['Agent Falcon', 'I saw that.', 'spin', (T, m) => [
    p('M40 98v8h-8M60 98v8h8', 'none', `stroke="${G}" stroke-width="6"`) + (m === 'happy' ? p('M28 62L2 34c0 26 8 40 28 50zM72 62l26-28c0 26-8 40-28 50z', '#5b4636') : p('M28 58C14 66 12 86 18 98l14-8zM72 58c14 8 16 28 10 40l-14-8z', '#5b4636')) + p('M24 98c0-28 6-40 26-40s26 12 26 40z', '#23263a') + p('M24 36C24 14 36 6 50 6s26 8 26 30-10 30-26 30-26-8-26-30z', '#7b5b41'),
    p('M50 98L38 64c8 4 16 4 24 0z', W) + p('M50 66l6 6-6 22-6-22z', T) + p('M28 44c6 0 10-6 13-12 5-4 13-4 18 0 3 6 7 12 13 12-2 14-10 20-22 20S30 58 28 44z', '#f6ead2') + eyes(m, 'mad', 39, 61, 33, 7.5) + p('M42 42c2-6 14-6 16 0l-5 5c0 5-1 8-4 11-1-5-2-9-3-11z', G)]],
  ['Sleepy Cat', 'Wake me when I win.', 'melt', (T, m) => [
    p('M78 90c18 4 20-14 12-24', 'none', 'stroke-width="15"') + p('M78 90c18 4 20-14 12-24', 'none', 'stroke="#f0934a" stroke-width="8"') + p('M14 102c-6-22 10-40 36-40s42 18 36 40z', '#f0934a') + p('M20 24l4-24 18 14h16L76 0l4 24c6 26-8 40-30 40S14 50 20 24z', '#f0934a'),
    p('M27 14l2-6 7 6zM73 14l-2-6-7 6z', '#ffc7a0', NS) + p('M50 14v9M41 15v6M59 15v6', 'none', 'stroke="#b85f1e"') + eyes(m, 'sleepy', 36, 64, 38, 8) + p('M46 45h8l-4 5z', '#7a1f2b') + mouth(m, 'smile', 50, 53, 6) + p('M10 42l12 2M10 52l12-2M90 42l-12 2M90 52l-12-2', 'none', 'stroke-width="2.6"') + p('M22 66c18 8 38 8 56 0l2 9c-20 8-40 8-60 0z', T) + c(50, 78, 5, G) + p('M30 102v-8M70 102v-8')]],
  ['The Goat', 'Greatest. Obviously.', 'hop', (T, m) => [
    p('M36 22C30 2 12 0 6 16c8-4 14 0 16 14zM64 22C70 2 88 0 94 16c-8-4-14 0-16 14z', '#c9b48a') + p('M28 34L8 40c4 10 14 10 22 6zM72 34l20 6c-4 10-14 10-22 6z', '#f4efe6') + legs(38, 62, 98) + arms(m, 25, 75, 78, '#f4efe6') + p('M26 100V80c0-12 10-16 24-16s24 4 24 16v20z', '#f4efe6') + p('M44 62l6 22 6-22z', '#d9cdb8') + p('M30 34c0-12 8-18 20-18s20 6 20 18l-4 22c-1 8-8 12-16 12s-15-4-16-12z', '#f4efe6'),
    eyes(m, 'bored', 40, 60, 37, 7.5, '#d9cdb8') + c(46, 52, 1.8, K, NS) + c(54, 52, 1.8, K, NS) + mouth(m, 'smirk', 50, 59, 7) + p('M42 17c0-8 4-10 8-6 4-4 8-2 8 6', '#d9cdb8') + p('M29 76q21 22 42 0', 'none', `stroke="${K}" stroke-width="9"`) + p('M29 76q21 22 42 0', 'none', `stroke="${G}" stroke-width="4.5"`) + p('M50 82l8 7-8 8-8-8z', T)]],
  ['Loan Shark', 'You owe me points.', 'chomp', (T, m) => [
    legs(40, 60, 98) + p('M50-3l16 22-28 2z', '#5f86a8') + (m === 'happy' ? p('M22 60L0 42l6 32zM78 60l22-18-6 32z', '#5f86a8') : p('M22 60L2 78l22 4zM78 60l20 18-22 4z', '#5f86a8')) + p('M18 58C18 26 30 10 50 10s32 16 32 48c0 28-10 42-32 42S18 86 18 58z', '#6f9cc2'),
    p('M28 70c2-10 42-10 44 0 0 20-6 28-22 28S28 90 28 70z', '#e9f1f6', NS) + eyes(m, 'mad', 35, 65, 36, 7) + (m === 'sad' ? p('M30 66q20-14 40 0') : p('M24 52h52c0 26-52 26-52 0z', '#7a1f2b') + p('M26 53l5 9 6-9 6 10 7-10 7 10 6-10 6 9 5-9zM35 68l5-6 5 9 5-8 5 8 5-9 5 6', W, 'stroke-width="2"')) + p('M44 78l6 4 6-4v11l-6-4-6 4z', T)]],
  ['Honk', 'HONK.', 'shake', (T, m) => [
    p('M40 98v8h-9M58 98v8h9', 'none', `stroke="#f0934a" stroke-width="6"`) + p('M16 78C10 72 6 66 4 58c16 0 26 4 34 6 8-4 26-6 36 2 18 14 6 34-22 34-20 0-30-8-36-22z', '#8d7a66') + p('M58 80c-6-20 2-30 0-48-2-16 6-26 17-26 12 0 17 9 16 18-1 10-10 12-10 22 2 18-2 30-11 38z', '#26262b') + (m === 'sad' ? p('M88 20l12 8-13 3z', '#f0934a') : p('M88 12l13-3-7 9 7 9-14-2z', '#f0934a')),
    p('M68 26c4 8 12 8 18 4-1 4-4 6-5 8-8 0-13-4-13-12z', W, NS) + p('M28 74c10 14 26 12 32 0-10-4-22-6-32 0z', '#6d5d4d') + (m === 'sad' ? x2(78, 17, 4) : c(78, 17, 5.5) + c(80, 18, 2.6, K, NS) + p('M70 8l14 6', 'none', 'stroke-width="5"')) + p('M57 52c8 5 16 5 23 1l1 10c-8 4-16 4-24 0z', T)]],
  ['Mansaf Chicken', 'I am NOT dinner.', 'flap', (T, m) => [
    p('M42 92v14h-8M58 92v14h8', 'none', `stroke="${G}" stroke-width="6"`) + p('M36 16C30 4 40 0 43 7c1-10 13-10 14 0 5-6 14-1 7 9z', '#e23b3b') + (m === 'happy' ? p('M24 58L0 36c-2 20 6 36 26 40zM76 58l24-22c2 20-6 36-26 40z', '#efe2c4') : p('M22 56C8 62 6 78 14 88l16-8zM78 56c14 6 16 22 8 32l-16-8z', '#efe2c4')) + p('M30 34c0-14 8-20 20-20s20 6 20 20c0 12 12 20 12 38 0 16-12 24-32 24S18 88 18 72c0-18 12-26 12-38z', '#fff6e2'),
    eyes(m, 'crazy', 40, 61, 31, 7.5) + (m === 'happy' || m === '' ? p('M42 41h18l-9-5zM43 45h16l-8 11z', G) : p('M42 41h18l-9 9z', G)) + p('M46 56c-4 10 10 10 6 0z', '#e23b3b') + p('M24 66c16 10 36 10 52 0l4 12c-20 11-40 11-60 0z', T) + p('M34 90l4-4 4 4 4-4 4 4 4-4 4 4 4-4 4 4', 'none', 'stroke-width="2.6"')]],
  ['Panic Octopus', 'Which button? WHICH BUTTON?', 'shake', (T, m) => [
    limb('M28 72C10 74 12 92 2 90M36 78C30 92 26 100 14 104M46 80c0 14-2 20-6 26M56 80c0 14 2 20 6 26M64 78c6 14 10 22 22 26M72 72c18 2 16 20 26 18', '#b06ad8', 8) + p('M16 44C16 14 30 2 50 2s34 12 34 42c0 16-4 24-8 34H24c-4-10-8-18-8-34z', '#b06ad8'),
    p('M18 28C24 8 36 2 50 2s26 6 32 26c-20-8-44-8-64 0z', T) + eyes(m, 'crazy', 37, 64, 45, 10) + mouth(m, 'o', 50, 66, 8) + c(26, 58, 3, '#8d49b5', NS) + c(75, 60, 3, '#8d49b5', NS) + p('M84 26c5 6 5 10 1 11s-5-4-1-11z', '#8fd3ff')]],
  ['Bandit Raccoon', 'Were you using that?', 'spin', (T, m) => [
    limb('M74 90c22 2 24-20 16-30', '#8b8f98', 13) + p('M85 84l9 6M88 72l10 0', 'none', 'stroke-width="6"') + legs(40, 60, 98) + arms(m, 26, 74, 74, '#6d717b') + p('M26 100V78c0-12 10-16 24-16s24 4 24 16v22z', '#8b8f98') + c(24, 16, 10, '#8b8f98') + c(76, 16, 10, '#8b8f98') + p('M12 44C16 22 30 12 50 12s34 10 38 32c-6 14-20 24-38 24S18 58 12 44z', '#a9adb6'),
    p('M14 42c8-14 26-12 36-4 10-8 28-10 36 4-8 12-26 14-36 4-10 10-28 8-36-4z', '#2b2c33', NS) + eyes(m, 'side', 35, 65, 42, 7, '#2b2c33') + c(50, 53, 4, K, NS) + mouth(m, 'smirk', 50, 60, 6) + p('M26 72h48v8H26zM26 88h48v8H26z', T, 'stroke-width="3"')]],
  ['Free Hugs Cactus', 'Hug me. I dare you.', 'sway', (T, m) => [
    (m === 'happy' ? limb('M32 62H14V30M68 62h18V30', '#4fa860', 12) : m === 'sad' ? limb('M32 56H14v24M68 56h18v24', '#4fa860', 12) : limb('M32 66H14V46M68 58h18V36', '#4fa860', 12)) + p('M30 88V32c0-14 8-22 20-22s20 8 20 22v56z', '#5fbf72') + p('M24 80h52l-6 26H30z', T) + p('M50 11c-12 2-16-8-8-10 0-8 14-8 15 0 8 0 6 12-7 10z', '#f08fb0'),
    p('M24 80h52v8H24z', T) + eyes(m, 'dot', 41, 59, 40, 8) + mouth(m, 'smile', 50, 52, 9) + c(35, 49, 3, '#f9a8a8', NS) + c(65, 49, 3, '#f9a8a8', NS) + p('M38 22v5M60 20v5M37 66v5M62 66v5M50 70v4', 'none', 'stroke-width="2.6"')]],
  ['Glitch', 'Error 404: mercy not found.', 'glitch', (T, m) => [
    p('M50 12V0') + c(50, -1, 4.5, '#ff5a5a') + legs(36, 64, 94) + p(m === 'happy' ? 'M20 72H6V48M80 72h14V48' : 'M20 70H7v20M80 70h13v20', 'none', 'stroke="#8f9bb0" stroke-width="7"') + r(26, 64, 48, 34, 5, '#b9c4d6') + r(12, 12, 76, 50, 8, '#d5deea') + r(4, 28, 9, 18, 3, T) + r(87, 28, 9, 18, 3, T),
    r(20, 19, 60, 36, 5, '#17263a') + (m === 'sad' ? p('M32 28l10 10m0-10L32 38M58 28l10 10m0-10L58 38M38 49h24', 'none', 'stroke="#ff6b6b" stroke-width="4"') : m === 'happy' ? p('M30 36l7-7 7 7M56 36l7-7 7 7M36 44c6 8 22 8 28 0', 'none', 'stroke="#5dffb0" stroke-width="4.5"') : `<g class="bd-eyes">${r(32, 28, 9, 11, 1, '#5dffb0', NS)}${r(59, 28, 9, 11, 1, '#5dffb0', NS)}</g>` + p('M38 47h6v-3h6v5h6v-3h6', 'none', 'stroke="#5dffb0" stroke-width="3"')) + r(34, 72, 32, 16, 3, T) + p('M40 80h6l3-5 4 9 3-4h5', 'none', `stroke="${W}" stroke-width="2.4"`)]],
  ['Coffee Uncle', 'Sit. One more cup.', 'pour', (T, m) => [
    p('M72 46c26-6 26 36-2 38', 'none', 'stroke-width="13"') + p('M72 46c26-6 26 36-2 38', 'none', `stroke="${G}" stroke-width="6"`) + p('M34 40C20 38 14 28 2 26c-1 8 10 34 28 38z', G) + p('M50 4V-2') + p('M36 22C36 10 42 4 50 4s14 6 14 18z', G) + p('M30 100c-2-6 6-10 6-14-12-12-10-32 0-44l-4-20h36l-4 20c10 12 12 32 0 44 0 4 8 8 6 14z', '#eec04a'),
    p('M34 26h32l-2 10H36z', T) + eyes(m, 'bored', 42, 59, 51, 6.5, '#b8862a') + p('M50 62c-5-5-14-3-19 5 8 1 14 1 19-3 5 4 11 4 19 3-5-8-14-10-19-5z', '#33261a') + mouth(m, 'flat', 50, 73, 6) + p('M36 90h28', 'none', 'stroke-width="3"')]],
  ['Tiny Arms Rex', 'High five? ...Anyone?', 'stomp', (T, m) => [
    p('M70 88c14 6 24 0 28-14-12 4-18-4-26-12z', '#6cc04a') + legs(42, 62, 96, '#6cc04a') + p('M34 58h40c8 12 8 40-6 42H40c-10-2-10-24-6-42z', '#7fd35b') + (m === 'happy' ? limb('M38 70L24 60M44 72L32 56', '#6cc04a', 4) : limb('M38 70l-12 2M42 76l-12 4', '#6cc04a', 4)) + p('M4 34C4 14 22 2 50 2c22 0 34 12 34 32S70 66 48 66H20C8 66 4 54 4 34z', '#7fd35b') + p('M74 8l12-2-4 12 12 2-8 10 10 6-12 8', '#f0934a'),
    p('M44 80c0 12 2 18 6 20h14c4-4 6-12 6-20z', '#d8f2b4', NS) + eyes(m, 'crazy', 44, 63, 23, 7.5) + c(11, 27, 2, K, NS) + (m === 'sad' ? p('M8 50q18-10 38 0') : p('M6 42h42c0 24-40 24-42 0z', '#7a1f2b') + p('M8 43l5 8 5-8 5 8 5-8 5 8 5-8 5 6 3-6z', W, 'stroke-width="2"')) + p('M36 62h38v9H36z', T)]],
  ['Diva Flamingo', 'My good side is all of them.', 'spin', (T, m) => [
    p('M52 84V106h9M58 80L70 88 58 94', 'none', 'stroke="#c94f7c" stroke-width="5"') + p('M22 68c4-16 22-20 38-16 16-2 28 2 36-6 2 22-10 42-38 42-22 0-38-8-36-20z', '#ff8fb5') + limb('M32 66C10 52 48 40 34 18', '#ff8fb5', 10) + c(32, 14, 14, '#ff8fb5') + p('M20 10C8 12 2 20 6 32c8-2 14-6 17-14z', W),
    p('M6 32c-2-6-1-10 1-13l7 7c-2 3-4 5-8 6z', K) + (m === 'sad' ? x2(32, 13, 4) : c(31, 13, 6) + c(29, 14, 2.8, K, NS) + p('M25 12a6 6 0 0 1 12 0zM37 8l6-4M39 12l7-1', '#c94f7c', 'stroke-width="3"')) + p('M44 64c14 12 32 8 42-6-14-2-30-2-42 6z', '#f46a99') + p('M26 46c-10-2-16 6-16 12 8 0 14-2 18-8 0 8 4 12 10 14 2-8-4-16-12-18z', T)]],
  ['Melting Snowman', 'Is it hot in here?', 'melt', (T, m) => [
    p('M4 104c2-10 12-10 18-10h58c10 0 16 4 16 10z', '#bfe4f5') + p(m === 'happy' ? 'M24 72L6 50l-4 2m4-2V42M76 72l18-22 4 2m-4-2v-8' : 'M24 72L6 80l-4-4m4 4l-2 6M76 72l18 8 4-4m-4 4l2 6', 'none', 'stroke="#7a5233" stroke-width="5"') + c(50, 78, 26, '#eef8fd') + c(50, 38, 22, '#f8fdff') + p('M22 20h54M32 20l-2-22 34-3 4 24z', '#2d2f3a'),
    p('M31 12l35-2 1 8H31z', T) + eyes(m, 'dot', 41, 58, 35, 8) + p('M50 40l22 5-22 4z', '#f0863a') + mouth(m, 'o', 48, 54, 5) + p('M32 56c12 8 24 8 36 0l2 8c-14 8-26 8-40 0zM60 62l8 20-10 3-5-20z', T) + p('M74 30c4 5 4 9 0 9s-4-4 0-9z', '#8fd3ff') + c(46, 84, 2.6, K, NS) + c(47, 94, 2.6, K, NS)]],
  ['Watermelon Fighter', 'One slice. All heart.', 'hop', (T, m) => [
    legs(40, 60, 90) + (m === 'sad' ? limb('M16 62l-8 20M84 62l8 20', '#3f9b4f', 6) : limb('M18 60L6 38M84 62l8 18', '#3f9b4f', 6) + c(6, 34, 7, '#3f9b4f')) + p('M50 2L4 74c22 28 70 28 92 0z', '#3f9b4f'),
    p('M50 10L12 70c20 20 56 20 76 0z', '#f6f3dc', NS) + p('M50 16L18 66c18 16 46 16 64 0z', '#f04f57', NS) + p('M31 33h38l8 11H24z', T, 'stroke-width="3.4"') + eyes(m, 'mad', 41, 59, 52, 6.5) + mouth(m, 'teeth', 50, 65, 8) + [[50, 24], [29, 62], [71, 62]].map(([x, y]) => el(x, y, 1.8, 3, K, NS)).join('')]],
  ['Crabby', 'Back off my points.', 'snap', (T, m) => [
    p('M24 82L8 92v10M32 88l-8 16M68 88l8 16M76 82l16 10v10', 'none', 'stroke-width="6"') + limb('M22 62L10 42M78 62l12-20', '#d8432f', 6) + (m === 'sad' ? p('M12 44C-2 40-4 22 8 14l2 14 10-8c6 12 2 22-8 24zM88 44c14-4 16-22 4-30l-2 14-10-8c-6 12-2 22 8 24z', '#e8543c') : p('M12 44C-6 36-4 14 12 6l0 18 14-12c6 16 0 30-14 32zM88 44c18-8 16-30 0-38l0 18L74 12c-6 16 0 30 14 32z', '#e8543c')) + p('M40 54V34M60 54V34', 'none', 'stroke-width="6"') + el(50, 72, 34, 23, '#e8543c'),
    p('M40 34') + eyes(m, 'mad', 40, 60, 33, 8.5) + mouth(m, 'grump', 50, 70, 10) + p('M22 80c18 14 38 14 56 0-8 20-48 20-56 0z', T)]],
  ['Prince Frog', 'Kiss the ring.', 'hop', (T, m) => [
    p('M10 100c-6-20 6-30 20-28M90 100c6-20-6-30-20-28', '#4f9e3a') + p('M34 106h-16M66 106h16', 'none', 'stroke-width="8"') + p('M32 14L28-4l12 8L50-4l10 8 12-8-4 18z', G) + p('M22 104C18 70 30 62 50 62s32 8 28 42z', '#6dbd4e') + c(26, 24, 14, '#6dbd4e') + c(74, 24, 14, '#6dbd4e') + p('M6 48c0-20 18-30 44-30s44 10 44 30c0 16-18 24-44 24S6 64 6 48z', '#6dbd4e'),
    eyes(m, 'bored', 26, 74, 24, 9, '#4f9e3a') + (m === 'sad' ? p('M20 58q30-16 60 0') : m === 'happy' ? p('M16 46h68c-4 28-64 28-68 0z', '#7a1f2b') + p('M38 62q12-8 24 0-12 6-24 0z', '#ff8a8a', NS) : p('M16 48c16 16 52 16 68 0')) + p('M24 74c16 8 36 8 52 0l3 30h-14L50 80 35 104H21z', T)]],
  ['Disco Dave', 'The floor is mine.', 'spin', (T, m) => [
    p('M50 6V-4') + p('M42 94l-6 12h-8M58 94l6 12h8', 'none', 'stroke-width="6"') + (m === 'sad' ? limb('M12 58L4 80M88 58l8 22', T, 6) : limb('M12 54L2 74M86 44L97 14', T, 6)) + c(50, 52, 42, '#b9c7e4'),
    c(50, 52, 42, 'none') + p('M12 38h76M9 54h82M14 72h72M30 15c-10 24-10 52 0 74M70 15c10 24 10 52 0 74M50 10v84', 'none', 'stroke="#7f8fb8" stroke-width="2.4"') + p('M30 38l1-18 18-4v22z', '#fff', 'stroke="none" opacity=".75"') + p('M72 72l14 0c-3 8-8 13-14 17z', '#ff9ed0', NS) + p('M12 72h15l3 16c-9-4-15-9-18-16z', '#8ff0e0', NS) + eyes(m, 'shades', 35, 65, 48, 11) + mouth(m, 'teeth', 50, 70, 9) + p('M22 20c6-22 50-22 56 0-14-10-42-10-56 0z', T)]],
  ['Snack Alien', 'Take me to your hummus.', 'float', (T, m) => [
    p('M36 14L28-2M64 14L72-2') + c(27, -2, 4.5, '#ffe066') + c(73, -2, 4.5, '#ffe066') + arms(m, 38, 62, 78, '#8be3c9', 4) + legs(43, 57, 98) + p('M38 100c-4-20 0-34 12-34s16 14 12 34z', T) + p('M50 72C28 72 8 50 8 32S26 6 50 6s42 8 42 26-20 40-42 40z', '#a4f0d8'),
    (m === 'sad' ? x2(30, 36, 7) + x2(70, 36, 7) : `<g class="bd-eyes">${el(30, 36, 9, 14, K, 'stroke="none" transform="rotate(-28 30 36)"')}${el(70, 36, 9, 14, K, 'stroke="none" transform="rotate(28 70 36)"')}${c(27, 30, 3.4, W, NS)}${c(67, 30, 3.4, W, NS)}</g>`) + mouth(m, 'o', 50, 59, 6)]],
  ['Lumber Beaver', 'I built this team.', 'chomp', (T, m) => [
    p('M74 78c18-8 26 2 24 14s-18 12-28 4z', '#5d3c22') + legs(38, 62, 98) + arms(m, 24, 76, 76, T) + p('M24 100V78c0-14 10-18 26-18s26 4 26 18v22z', T) + c(26, 26, 8, '#8a5a35') + c(74, 26, 8, '#8a5a35') + p('M20 44c0-20 12-28 30-28s30 8 30 28-12 26-30 26-30-6-30-26z', '#9c6840') + p('M22 24C22 2 78 2 78 24z', '#c8372d') + c(50, 2, 6, W),
    p('M20 24h60', 'none', 'stroke-width="9"') + p('M21 24h58', 'none', 'stroke="#fff" stroke-width="4"') + p('M32 72v28M50 74v26M68 72v28M25 84h50M25 94h50', 'none', 'stroke="#0005" stroke-width="3"') + eyes(m, 'dot', 38, 62, 39, 9) + el(50, 47, 6, 4, K) + p('M34 54q16 8 32 0', '#c99565') + (m === 'sad' ? '' : p('M43 57h14v13H43zM50 57v13', W, 'stroke-width="3"'))]]
];
export const CAST_N = CAST.length;

export const castNo = v => { const m = /^c(\d{1,2})$/.exec(v || ''); return m && +m[1] < CAST_N ? +m[1] : -1; };
// the drawing: a coloured outline (every line of the silhouette, 11 wider), then the character on top
export function castArt(n, tint, mood = '') {
  const [s, f] = CAST[n][3](tint, mood), out = s.replace(/ stroke="[^"]*"/g, '').replace(/ stroke-width="([\d.]+)"/g, (_, w) => ` stroke-width="${+w + 11}"`);
  return `<g stroke="${K}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><g class="bd-b"><g class="bd-o" stroke="${tint}" stroke-width="15">${out}</g>${s}${f}</g></g>`;
}
export const CAST_BOX = '-7 -11 114 126';
