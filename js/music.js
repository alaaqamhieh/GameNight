// Background music, made in the browser like every other sound here (no files, nothing to license).
// Grooves use the maqsum hand-drum rhythm and the hijaz scale. mood(name) crossfades; it ducks under the narrator.
import { fx } from './fx.js';
const KEY = 'mr-music';
let on = (() => { try { return localStorage.getItem(KEY) !== '0'; } catch { return true; } })();
let want = null, cur = null, timer = 0, hushed = () => false, hurry = () => false;
const HZ = 146.83; // D3
const HIJAZ = [0, 1, 4, 5, 7, 8, 10, 12, 13, 16, 17, 19], n = i => HZ * Math.pow(2, HIJAZ[i] / 12);
// 16 steps a bar. D = deep drum, T = rim, k = shaker; tune = scale steps (null rests), bass = semitones from D2
const MOODS = {
  party: { bpm: 104, vol: .5, drum: 'D-T---T-D---T---', hat: '--k---k---k---k-', bass: [0, , , 0, , , 7, , 5, , , 5, , , 1, ,], tunes: [[4, , 3, , 2, , 3, , 1, , 2, , 0, , , ,], [4, , 5, , 4, , 3, , 2, , 1, , 2, , , ,], [7, , 5, , 4, , 5, , 3, , 4, , 2, , , ,], [2, , 3, , 2, , 1, , 0, , 1, , 0, , , ,]], lead: .05 },
  // one for each kind of game, so every round has its own sound
  arena: { bpm: 146, vol: .42, drum: 'D-T-D-TTD-T-DDTT', hat: 'k-kkk-kkk-kkk-kk', bass: [0, , 0, 0, , 0, , 0, 1, , 1, 1, , 5, , 1], tunes: [[7, , , 7, , , 5, , 4, , 5, , 7, , , ,], [], [8, , , 8, , , 7, , 5, , 4, , 5, , , ,], [4, , 5, , 7, , 8, , 7, , 5, , 4, , , ,]], lead: .04 },
  quiz: { bpm: 100, vol: .36, drum: 'D---T-D-D---T---', hat: '--k---k---k---k-', bass: [0, , , , 5, , , , 3, , , , 1, , , ,], tunes: [[4, , , , , , 2, , , , , , 3, , , ,], [], [5, , , , , , 4, , , , , , 2, , , ,], []], lead: .03 },
  puzzle: { bpm: 112, vol: .62, drum: 'D-------T-------', hat: 'k---k-k-k---k-k-', bass: [0, , , , , , 3, , , , 4, , , , , ,], tunes: [[0, , 4, , 2, , 5, , 4, , 7, , 5, , , ,], [2, , 5, , 4, , 7, , 5, , 4, , 2, , , ,], [0, , 4, , 2, , 5, , 4, , 2, , 1, , 0, ,], []], lead: .028 },
  pop: { bpm: 118, vol: .4, drum: 'D---T---D-D-T---', hat: '--k---k---k---k-', bass: [0, , , 0, , , 0, , 3, , , 3, , , 4, ,], tunes: [[7, , , 5, , , 4, , , , 5, , , , , ,], [4, , , 3, , , 2, , , , 4, , , , , ,], [7, , , 5, , , 7, , , , 8, , , , , ,], []], lead: .034 },
  sneaky: { bpm: 88, vol: .6, drum: 'D-----T---D---T-', hat: '', bass: [0, , 1, , 0, , , , 3, , 1, , 0, , , ,], tunes: [[], [, , , , 4, , 3, , 2, , , , , , , ,], [], [, , , , 1, , 2, , 1, , 0, , , , , ,]], lead: .035 },
  dabke: { bpm: 126, vol: .56, drum: 'D-TTD-T-D-TTD-TT', hat: 'k-k-k-k-k-k-k-k-', bass: [0, , 0, , 5, , 5, , 3, , 3, , 0, , 0, ,], tunes: [[4, 4, , 5, 4, , 3, , 2, , 3, , 4, , , ,], [7, 7, , 5, 4, , 5, , 4, , 3, , 2, , , ,], [2, 2, , 3, 2, , 1, , 0, , 1, , 2, , , ,], [4, , 3, , 2, , 1, , 0, , 0, , 0, , , ,]], lead: .055 },
  quick: { bpm: 138, vol: .6, drum: 'D-TTD-T-D-TTD-T-', hat: 'k-k-k-k-k-k-k-kk', bass: [0, , 0, , 0, , 0, , 1, , 1, , 1, , 0, ,], tunes: [[0, , 2, , 4, , 2, , 5, , 4, , 2, , 1, ,], [7, , 5, , 4, , 5, , 4, , 2, , 1, , 0, ,]], lead: .045 },
  dark: { bpm: 84, vol: .62, drum: 'D-------D-----T-', hat: 'k---k---k---k---', bass: [0, , , , 0, , , , 0, , , , 1, , , ,], tunes: [[, , , , 4, , , , , , , , 3, , , ,], [, , , , 5, , 4, , , , , , 2, , , ,], [], [, , , , 1, , , , , , , , 0, , , ,]], lead: .035, drone: true },
  think: { bpm: 92, vol: .34, drum: 'D-----T-----D---', hat: 'k-k-k-k-k-k-k-k-', bass: [0, , , , , , 0, , 5, , , , , , , ,], tunes: [[0, , , 2, , , 4, , , , 3, , , , , ,], [], [4, , , 2, , , 1, , , , 0, , , , , ,], []], lead: .03 }
};
let nb = null;
function hitNoise(c, out, t, v, f, d) { if (!nb) { nb = c.createBuffer(1, c.sampleRate, c.sampleRate); const a = nb.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
  const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(); s.buffer = nb; fl.type = 'bandpass'; fl.frequency.value = f; fl.Q.value = 1.1; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(fl).connect(g).connect(out); s.start(t, Math.random() * .5); s.stop(t + d + .02); }
function note(c, out, t, f, d, v, type, cut) { const o = c.createOscillator(), fl = c.createBiquadFilter(), g = c.createGain(); o.type = type; o.frequency.value = f; fl.type = 'lowpass'; fl.frequency.setValueAtTime(cut, t); fl.frequency.exponentialRampToValueAtTime(cut * .4, t + d);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(fl).connect(g).connect(out); o.start(t); o.stop(t + d + .03); }
function deep(c, out, t, v) { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(52, t + .16); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + .3); o.connect(g).connect(out); o.start(t); o.stop(t + .32); }
function start(name) {
  const c = fx.audio(); if (!c) return null; const bus = c.createGain(); bus.gain.value = 0; bus.connect(fx.out());
  const p = { name, M: MOODS[name], c, bus, step: 0, next: c.currentTime + .15 };
  if (p.M.drone) p.dr = [73.4, 110.2].map(f => { const o = c.createOscillator(), fl = c.createBiquadFilter(), g = c.createGain(); o.type = 'sawtooth'; o.frequency.value = f; fl.type = 'lowpass'; fl.frequency.value = 240; g.gain.value = .05; o.connect(fl).connect(g).connect(bus); o.start(); return o; });
  return p;
}
function end(p) { const t = p.c.currentTime; p.bus.gain.setTargetAtTime(0, t, .18); p.dr?.forEach(o => o.stop(t + 1.5)); setTimeout(() => { try { p.bus.disconnect(); } catch {} }, 1700); }
function tick() {
  const go = on && want && !document.hidden ? want : null;
  if (cur && cur.name !== go) { end(cur); cur = null; }
  if (!cur && go) cur = start(go);
  if (!cur) return;
  // the last seconds of a question: the same tune, a quarter faster
  const { M, c, bus } = cur, rush = hurry(), len = 60 / (M.bpm * (rush ? 1.28 : 1)) / 4;
  if (!fx.audio()) { end(cur); cur = null; return; } // muted
  bus.gain.setTargetAtTime(M.vol * (rush ? 1.35 : 1) * (hushed() ? .22 : 1), c.currentTime, .25);
  if (cur.next < c.currentTime - .5) cur.next = c.currentTime + .05; // the tab slept
  while (cur.next < c.currentTime + .35) {
    const s = cur.step % 16, bar = Math.floor(cur.step / 16), t = cur.next, b = M.bass[s], l = M.tunes[bar % M.tunes.length][s];
    if (M.drum[s] === 'D') deep(c, bus, t, .3); if (M.drum[s] === 'T') hitNoise(c, bus, t, .16, 1900, .07); if (M.hat[s] === 'k') hitNoise(c, bus, t, .035, 7500, .04);
    if (b != null) note(c, bus, t, HZ / 2 * Math.pow(2, b / 12), len * 2.6, .13, 'triangle', 700);
    if (l != null && (bar % 8 < 6 || M.lead > .04)) note(c, bus, t, n(l) * 2, len * 3, M.lead, 'sawtooth', 1900);
    cur.step++; cur.next += len;
  }
}
export const music = {
  on: () => on,
  toggle() { on = !on; try { localStorage.setItem(KEY, on ? '1' : '0'); } catch {} tick(); return on; },
  mood(name) { want = MOODS[name] ? name : null; if (!timer) timer = setInterval(tick, 100); },
  duckWhen(fn) { hushed = fn; },
  hurryWhen(fn) { hurry = fn; },
  now: () => cur?.name || null,
  // a short win tune
  win() { const c = fx.audio(); if (!c || !on) return; const t = c.currentTime + .05; [0, 2, 4, 7].forEach((i, k) => { note(c, fx.out(), t + k * .13, n(i) * 2, k === 3 ? 1.1 : .22, .12, 'sawtooth', 3200); note(c, fx.out(), t + k * .13, n(i), k === 3 ? 1.1 : .22, .1, 'triangle', 1500); }); }
};
