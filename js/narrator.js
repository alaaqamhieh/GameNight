// Narrator: the TV explains each game out loud (browser text-to-speech) when the host turns it on.
import { ASKS } from './powers.js';
export const HOW = {
  trail: "Just like Strands. Drag across the letters to find words. They all fit one theme.",
  stack: "Tap to drop the block. Line it up, or it gets cut off. Build the tallest tower.",
  dash: "Just like the Chrome dinosaur. Swipe up to jump, swipe down to duck. Go as far as you can.",
  mini: "A tiny crossword. Tap a square and type. The fastest to finish scores the most.",
  guard: "Guard your goal. Drag to move your paddle, tap Dash to jump across. Three lives. The last one left wins.",
  bumper: "Bumper cars! Drag to drive, tap Boost to ram. Push everyone off the island.",
  race: "Just like Mario Kart. Drag to drive, tap Boost to speed up. Stay off the grass.",
  rope: "Tug of war. Tap Pull as fast as you can. Best of three.",
  pong: "Just like Pong. Slide your finger to cover your side. Win, and you move on. Lose, and you're out.",
  trails: "Just like Snake. Drag to turn. Do not hit any line or the wall. The last one moving wins.",
  tiles: "Just like Piano Tiles. Tap the lowest tile first. Miss one, and your run ends.",
  flap: "Just like Flappy Bird. Tap to fly through the gaps.",
  reflex: 'Wait for the gold flash, then tap as fast as you can. Five flashes. The fastest average wins.',
  dodge: "Just like Subway Surfers. Switch lanes, dodge the rocks, grab the coins.",
  sudoku: "Classic Sudoku. No repeats in any row, column or box. Be quick, and careful.",
  target: 'Reach the target number by combining the numbers on your phone. Tap a number, tap a sign, then tap another number. Each number can be used once. Exact scores the most, and close still scores.',
  trivia: "Just like Kahoot. Read the question, tap your answer. Right and fast wins.",
  hilo: "Two things on the TV. Tap the one it asks for. Be quick!",
  ballpark: "Just like The Price Is Right. Type a number. The closest guess wins.",
  pin: "Read the clue, then drop your pin on the map. The closer, the better.",
  emoji: "Look at the emojis. Type what they mean. Be quick!",
  gibberish: "Just like Mad Gab. Say the silly words out loud, fast, and you will hear a real phrase. Type it.",
  lock: "Just like Wordle. Guess the five letter word in six tries. Green, right spot. Gold, wrong spot. Gray, not in the word.",
  groups: "Just like Connections. Find four words that go together. Do it four times. Four mistakes, and you are out.",
  spell: "Listen to the word, then spell it. Stuck? Tap Definition or Sentence for help.",
  wheel: "Make as many words as you can. Four letters or more, and always use the middle letter.",
  whos: "How well do you know each other? Guess who the clue is about. If it is you, keep a straight face.",
  buzz: "Read the prompt on the TV. The first person to hit the buzzer answers out loud.",
  song: "Listen to the clip and type the song. The earlier you guess, the more you score.",
  clues: "Clues appear one at a time. Guess what it is. The earlier, the better.",
  street: "Just like Geo Guesser. Look around the street, then drop your pin where you think you are. The closer, the better.",
  culture: "Hints appear one at a time. Guess the country and pin it on the map. The earlier, the better."
};
export const MIDNIGHT_LINES = ['One minute to midnight! Gather round for the countdown.', 'Happy New Year, everyone!'];
// Showdown and Quick Fire (js/showdown-host.js says these by key)
export const SHOWDOWN = {
  cintro: 'Before anything starts, we need captains. Vote on your phone. Who deserves to lead?',
  cintroh: 'Before anything starts, we need captains. No votes. No favourites. You will fight for it!',
  cvote0: 'Who is the best looking person here?',
  cgrun: 'Race to the finish! Tap as fast as you can. The first ones across become captains!',
  cglight: 'Green means run. Red means stop! Tap on red, and you go backwards. The first ones across become captains!',
  cgfeet: 'Left, right, left, right! Take turns, or you trip. The first ones across become captains!',
  cgnums: 'Tap the numbers in order, from one to twenty. The fastest fingers become captains!',
  ccaps: 'We have our captains!', draft: 'Captains, choose your teams.', cdone: 'The teams are set. Let the games begin!',
  bintro: 'Quick Fire! Nine tiny games, a few seconds each. Look at the TV, then play on your phone.',
  tap: 'Tap as fast as you can!', ink: 'Tap the colour, not the word.', still: 'Do not touch your phone.', count: 'How many are on the TV?', odd: 'Tap the odd one out.',
  five: 'Tap after exactly five seconds.', few: 'Pick the side fewer people pick.',
  cut: 'The Cut. Every captain must knock out one teammate.', cutn: 'The Cut. Every team must knock out one of its own.', cutres: 'And the player going out is...',
  floor: 'Crowded Floor. Pick a floor. The most crowded one falls.',
  freeze: 'The Clock Is Watching. Hold to run. Let go before the clock wakes up.',
  split: 'Share or Snatch. Share it, or snatch it all. Can you trust them?',
  offer: 'The Briefcase. One player gets a bribe that keeps growing. Will they betray you?',
  fuse: 'Last Nerve. Hold the button, and let go before the bomb blows. The last one to let go wins.',
  vault: 'Three Vaults. One of them has an alarm. Can you tell who is lying?',
  pact: 'Secret Handshake. Pick someone in secret, and hope they pick you too.',
  path: 'Knocked out, but not finished. How do they get back?', pathfight: 'Fight back! Win your way in, and return to your own team.', pathoffer: 'An offer is on the table. Will you switch sides?',
  rise: 'Plot twist! Everyone who was knocked out is back. As one team. The Fallen!',
  faker: 'The Faker. Everyone gets the same secret question, except one of you. Find the liar.',
  circle: 'The Circle. Step in for points. But if too many step in, everyone inside loses.', circlewin: 'The circle holds!', circlelose: 'Too many!',
  power: 'Power card! The next game is in your hands. Who do you want to hurt?', pwthief: 'Thief! Half of their points belong to you now.', pwdouble: 'Double Up! Every point counts twice.',
  pwice: 'Ice Age! Their phones are frozen.', pwswap: 'Player swap! Pack your bags, habibi. You have a new team.', pwbench: 'Benched! Their best player goes out.',
  ...Object.fromEntries(Object.entries(ASKS).map(([k, v]) => ['ask:' + k, v])),
  allin: 'One round left. Captains, how much do you dare to bet?', allinn: 'One round left. How much do you dare to bet?', betrayal: 'Betrayal!', loyal: 'Loyal to the end!', winner: 'And the winner is...'
};
// Abu Shanab in the lobby and at the opening
export const STAGE = {
  open: 'Ladies and gentlemen! Habibi, habibti! Many of you came tonight. Only one name will be remembered. Welcome to the show!',
  in3: 'The first players are here. Choose your character. Make it scary.',
  in8: 'The room is filling up. I can smell the fear.',
  in14: 'So many players. So many future losers.',
  in20: 'Twenty players! Now this, my friends, is a show.'
};
export const GAME_HOW = {
  night: 'Welcome to game night! Everything is on your phone. I will explain every game. Good luck. You will need it.',
  mafia: 'Welcome to Mafia. Your secret role is on your phone. At night, the Mafia takes someone out. By day, everyone talks and votes. Find all the Mafia to win.',
  conquest: 'Welcome to Midnight Conquest. Just like Risk. On your turn, place your armies, attack your neighbours, then move your troops. Hold a whole region for extra armies. The most stars at the end wins.',
  feud: 'Welcome to Khalto Says! Just like Family Feud. I ask a question, and you guess the most popular answers. Buzz first, and never trust the other team.'
};

// ---------- voices ----------
// Realistic voice: Kokoro-82M (Apache-2.0), the same open model as the Mafia narrator, running in the host's browser
// through kokoro-js. The model downloads once (about 90 MB) and the browser caches it. Until it's ready, or if it
// can't load, the browser's built-in voice is the fallback.
export const VOICES = [['af_heart', 'Heart (US)'], ['af_bella', 'Bella (US)'], ['am_michael', 'Michael (US)'], ['bf_emma', 'Emma (UK)'], ['bm_george', 'George (UK)'], ['am_fenrir', 'Fenrir (US, deep)']];
let voiceId = 'af_heart', tts = null, ttsLoad = null, ttsFailed = false, status = '', onStatus = () => {};
const clips = new Map(); // text -> Promise<objectURL>
let queue = Promise.resolve(), player = null, token = 0;
const setStatus = s => { status = s; try { onStatus(s); } catch {} };
export const voiceStatus = () => status;
export function watchVoice(fn) { onStatus = fn || (() => {}); }
export function setVoice(v) { if (!VOICES.some(x => x[0] === v) || v === voiceId) return; voiceId = v; clips.clear(); }

// Phones and tablets run out of memory loading the 90 MB model (on iPhone the page reloads), so there the narrator
// uses the recorded lines and the device's own voice only.
const UA = navigator.userAgent || '';
export const lightDevice = /iPhone|iPad|iPod|Android|Mobile/i.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1) ||
  (navigator.deviceMemory && navigator.deviceMemory <= 4) || matchMedia('(pointer: coarse)').matches;
ttsFailed = true; // the older in-browser voice sounded robotic, so only recorded lines are spoken now
if (lightDevice) { status = ''; }
export function loadRealVoice() {
  if (tts) return Promise.resolve(tts);
  if (ttsFailed) return Promise.resolve(null);
  return ttsLoad ||= (async () => {
    try {
      setStatus('Loading the realistic voice…');
      const { KokoroTTS } = await import('../vendor/kokoro.web.js');
      const gpu = !!navigator.gpu && !!(await navigator.gpu.requestAdapter().catch(() => null));
      const seen = {};
      const progress_callback = p => {
        if (p.status === 'progress' && p.total > 1e6) { seen[p.file] = [p.loaded, p.total]; const [l, t] = Object.values(seen).reduce((a, [x, y]) => [a[0] + x, a[1] + y], [0, 0]); setStatus(`Downloading the realistic voice… ${Math.round(l / t * 100)}%`); }
      };
      tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: gpu ? 'fp32' : 'q8', device: gpu ? 'webgpu' : 'wasm', progress_callback });
      setStatus('Realistic voice ready');
      return tts;
    } catch (e) {
      console.warn('Realistic voice did not load, using the browser voice', e);
      ttsFailed = true; setStatus('Realistic voice did not load, using the browser voice'); return null;
    }
  })();
}
function clip(text) {
  const key = voiceId + '|' + text;
  if (!clips.has(key)) {
    // one generation at a time keeps the TV responsive
    const p = queue.then(async () => { const t = await loadRealVoice(); if (!t) return null; const a = await t.generate(text, { voice: voiceId, speed: 1 }); return URL.createObjectURL(a.toBlob()); });
    queue = p.catch(() => {});
    p.catch(() => clips.delete(key));
    clips.set(key, p);
  }
  return clips.get(key);
}
// Make clips ahead of time so the narrator speaks right away.
export function pregen(texts) {
  recReady.then(() => {
    texts.filter(Boolean).forEach(t => { const f = recFile(t); if (f) { const a = new Audio(); a.preload = 'auto'; a.src = f; } });
    const rest = texts.filter(t => t && !recFile(t)); if (rest.length) pregenLive(rest);
  });
}
function pregenLive(texts) { loadRealVoice().then(t => { if (t) texts.filter(Boolean).forEach(x => clip(x)); }); }

let fallback = null;
function pickFallback() {
  const vs = window.speechSynthesis?.getVoices?.() || [];
  const en = vs.filter(v => /^en/i.test(v.lang));
  return en.find(v => /natural|neural|premium|enhanced/i.test(v.name)) || en.find(v => /google (uk|us) english|samantha|daniel|aria|jenny|guy/i.test(v.name)) || en.find(v => v.default) || en[0] || vs[0] || null;
}
if (window.speechSynthesis) { fallback = pickFallback(); speechSynthesis.onvoiceschanged = () => { fallback = pickFallback(); }; }
function browserSay(text, done) {
  if (!window.speechSynthesis) return done();
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  if (fallback) u.voice = fallback;
  // Chrome sometimes never fires onend, so finish anyway after the expected length.
  let fin = false; const end = () => { if (!fin) { fin = true; clearTimeout(t); done(); } };
  const t = setTimeout(end, 2500 + text.split(/\s+/).length * 450);
  u.rate = 0.98; u.onend = end; u.onerror = end;
  setTimeout(() => speechSynthesis.speak(u), 60);
}

// Recorded lines: every fixed line can be recorded ahead of time with a natural voice (tools/voice).
// audio/voice/index.json lists what has been recorded; those lines play from the file, instantly and on any device.
let recorded = {}, pickedId = '', jokesDir = '';
export const abuJokes = () => jokesDir;
// true once every line exists in Abu Shanab's own voice: then he is the only speaker, narration included
export const abuNarrates = () => pickedId === 'abu';
// audio/voice/picked.json holds the same lines in the voice the host picked; they win, and deleting that file brings the old voice back.
const lineList = u => fetch(u, { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).then(j => { if (/picked/.test(u)) { pickedId = j?.id || ''; jokesDir = j?.jokes || ''; } return j?.lines || {}; }).catch(() => ({}));
const recReady = Promise.all([lineList('audio/voice/index.json'), lineList('audio/voice/picked.json')]).then(([a, b]) => { recorded = { ...a, ...b }; });
// a part that is already a file path (Abu Shanab's clips) plays as it is
const recFile = text => /\.mp3$/.test(String(text)) ? String(text) : recorded[String(text).trim()] || null;
export const hasRecording = text => !!recFile(text);
export const voiceReady = () => recReady;
export const lineFile = text => recFile(text);
// play one recorded line on its own (the Spelling Bee word on a phone), apart from the narrator
let lineAudio = null;
export function playLine(text) { const f = /\.mp3$/.test(text) ? text : recFile(text); if (!f) return false; try { lineAudio?.pause(); lineAudio = new Audio(f); lineAudio.play().catch(() => {}); } catch {} return true; }

export const canSpeak = () => true;
// Speak one or more parts in order. Uses the realistic voice when it's ready (waiting a little for a clip),
// otherwise the browser voice.
// late: for live commentary, skip a line whose realistic clip isn't ready within this many ms (instead of waiting).
// lets Abu Shanab's figure move his mouth with whatever recorded clip is playing
let audioWatch = () => {};
export function onSpeakAudio(fn) { audioWatch = fn || (() => {}); }
export async function speak(parts, { onend, late } = {}) {
  const list = (Array.isArray(parts) ? parts : [parts]).filter(Boolean);
  const my = ++token; active = my; hush(true);
  await Promise.race([recReady, new Promise(r => setTimeout(r, 1500))]);
  if (my !== token) return;
  const useReal = !ttsFailed && list.some(t => !recFile(t));
  if (useReal) loadRealVoice();
  for (const text of list) {
    if (my !== token) return;
    const rec = recFile(text);
    if (rec) { await new Promise(done => { player = new Audio(rec); const me = player; player.onended = done; player.onerror = done; audioWatch(me); player.play().catch(done); }); continue; }
    continue; // not recorded yet: stay quiet rather than use a robotic voice
    let url = null;
    if (useReal && !ttsFailed) url = await Promise.race([clip(text), new Promise(r => setTimeout(() => r(null), late || (tts ? 25000 : 8000)))]).catch(() => null);
    if (my !== token) return;
    if (late && !url && tts) continue; // realistic voice is on but this clip is too slow to still be news: skip it
    await new Promise(done => {
      if (url) { player = new Audio(url); player.onended = done; player.onerror = () => browserSay(text, done); player.play().catch(() => browserSay(text, done)); }
      else browserSay(text, done);
    });
  }
  if (my === token) { active = 0; onend?.(); }
}
let active = 0;
// true from the first word to the last, gaps between parts included
export const talkingNow = () => !!active && active === token;
export const speaking = () => !!(player && !player.paused && !player.ended);
export function hush(keepToken) { if (!keepToken) token++; try { player?.pause(); } catch {} player = null; try { window.speechSynthesis?.cancel(); } catch {} }
