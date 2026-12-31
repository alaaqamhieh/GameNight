// Narrator: the TV explains each game out loud (browser text-to-speech) when the host turns it on.
export const HOW = {
  trail: 'Every letter in the grid belongs to one theme word. Trace touching letters on your phone to spell them, up, down, sideways or corner to corner. One longer word names the theme and stretches across the grid.',
  stack: 'Tap to drop the sliding block on the tower. Anything hanging over the edge is cut off. Your best tower counts.',
  dash: 'Swipe up to jump over crates. Swipe down to duck under bats. Your longest run counts.',
  mini: 'A small crossword. Tap a square and type with the letter keys. Tap the same square again to switch between across and down. Solve it fast for the most points.',
  guard: 'Your goal is your part of the ring on the TV. Drag on the pad to move your paddle and keep the ball out. Tap Dash to jump across fast. You have three lives. The last one with lives left wins.',
  bumper: 'Put your right thumb anywhere on the pad and drag to drive your bumper car. Tap Boost with your other thumb to ram. Push everyone off the island. Five rounds.',
  race: 'Put your right thumb anywhere on the pad and drag to drive. Tap Boost with your other thumb for a burst of speed. The grass slows you down. Four laps. First to finish wins.',
  rope: 'Tug of war. Tap Pull on your phone as fast as you can to drag the rope over to your side. Best of three.',
  pong: 'Table tennis, one on one. Drag left or right to move your paddle, and tap Smash to hit harder. The winner stays on, and the next player steps up.',
  trails: 'Your light line keeps growing. Drag on the pad and it turns that way. Do not hit any line or the wall. Lines leave small gaps you can slip through. Five rounds.',
  tiles: 'Tap each falling tile, lowest one first. Miss one and the run ends. Your best run counts.',
  flap: 'Tap to fly up and slip through the gaps. Your best run counts.',
  reflex: 'Wait for the gold flash, then tap as fast as you can. Five flashes. The fastest average wins.',
  dodge: 'Tap left or right to change lanes. Dodge the rocks and grab the coins. Your best run counts.',
  sudoku: 'Fill every empty square so each number appears once in every row, every column and every box. Tap a square, then tap a number. A wrong number counts as a slip. Finish fast with few slips for the most points.',
  target: 'Reach the target number by combining the numbers on your phone. Tap a number, tap a sign, then tap another number. Each number can be used once. Exact scores the most, and close still scores.',
  trivia: 'Four answers appear on the TV and on your phone. Tap the right one. You get more points for answering faster, and harder questions are worth more.',
  hilo: 'Two things appear. Pick the one that is bigger, or smaller if the question says so. Faster correct answers score more.',
  ballpark: 'Type your best number guess. Nobody needs to be exact: the closest guess gets the most points, the next closest gets a bit less, and so on.',
  pin: 'Read the clue, then drop a pin on the map on your phone. Pinch to zoom in and drag to move around. The closer your pin, the more points you get.',
  emoji: 'The emojis spell out something. Work out what it is and type your answer. Faster correct answers score more.',
  gibberish: 'The words look like nonsense, but say them out loud, fast, and they sound like a real phrase. Type the real phrase as soon as you hear it.',
  lock: 'Guess the secret five letter word in six tries. Green means the right letter in the right spot, yellow means the letter is in the word but somewhere else, and gray means it is not in the word at all.',
  groups: 'Sixteen words hide four groups of four. Pick four words that belong together and submit. You can make four mistakes before you are out.',
  spell: 'Listen to the word, then spell it on your phone. Tap Definition or Sentence for a hint, but each hint costs a few points. Wrong? Keep trying until time runs out. The words get harder each time.',
  wheel: 'Make as many words as you can from the letters. Every word needs at least four letters and must use the middle letter. Using all seven letters earns a big bonus.',
  whos: 'Clues about the people in this room appear on the screen. Guess who each one is about, or spot the lie in two truths and a lie. If it is about you, keep a straight face: you score for everyone you fool.',
  buzz: 'Read the prompt on the TV. The first person to hit the buzzer answers out loud, and the host decides if it is right.',
  song: 'A short clip of a song plays, then a longer one, then longer again. Type the song title as soon as you know it. The earlier you get it, the more points you score. Arabic spelling counts too.',
  clues: 'Clues appear one at a time. Guess what it is as early as you can. You can guess as often as you like, and the fewer clues you need, the more points you get.',
  street: 'You are dropped somewhere in the world. Look around and walk along the street on your phone, then tap Guess and drop a pin where you think you are. The closer your pin, the more points, so try for the street, not just the city. The closest three get a bonus.',
  culture: 'Hints about a country appear one by one. Drop a pin on that country as early as you can. Early, accurate pins score the most.'
};
export const MIDNIGHT_LINES = ['One minute to midnight! Gather round for the countdown.', 'Happy New Year, everyone!'];
// Showdown and Quick Fire (js/showdown-host.js says these by key)
export const SHOWDOWN = {
  cintro: 'Before anything starts, we need captains. Vote on your phone. Who deserves to lead?',
  cvote0: 'Who is the best looking person here?',
  cnoms: 'Contenders, a rope will drag you to the pit. Tap fast to stay out. Everyone else, pull them in!',
  ccaps: 'We have our captains!', draft: 'Captains, choose your teams.', cdone: 'The teams are set. Let the games begin!',
  bintro: 'Quick Fire! Nine tiny games, a few seconds each. Look at the TV, then play on your phone.',
  tap: 'Tap as fast as you can!', ink: 'Tap the colour, not the word.', still: 'Do not touch your phone.', count: 'How many are on the TV?', odd: 'Tap the odd one out.',
  five: 'Tap after exactly five seconds.', few: 'Pick the side fewer people pick.',
  cut: 'The Cut. Every captain must knock out one teammate.', cutres: 'And the player going out is...',
  floor: 'Crowded Floor. Pick a floor. The most crowded one falls.',
  freeze: 'The Clock Is Watching. Hold to run. Let go before the clock wakes up.',
  split: 'Share or Snatch. Share it, or snatch it all. Can you trust them?',
  offer: 'The Briefcase. One player gets a bribe that keeps growing. Will they betray you?',
  fuse: 'Last Nerve. Hold the button, and let go before the bomb blows. The last one to let go wins.',
  vault: 'Three Vaults. One of them has an alarm. Can you tell who is lying?',
  pact: 'Secret Handshake. Pick someone in secret, and hope they pick you too.',
  faker: 'The Faker. Everyone gets the same secret question, except one of you. Find the liar.',
  circle: 'The Circle. Step in for points. But if too many step in, everyone inside loses.', circlewin: 'The circle holds!', circlelose: 'Too many!',
  allin: 'One round left. Captains, how much do you dare to bet?', betrayal: 'Betrayal!', loyal: 'Loyal to the end!', winner: 'And the winner is...'
};
export const GAME_HOW = {
  night: 'Welcome to game night! Everyone plays on their phone, and the scores add up on this screen. Before each round, I will explain how it works. Good luck!',
  mafia: 'Welcome to Mafia. Each of you gets a secret role on your phone. At night the Mafia picks someone to take out, and during the day everyone talks and votes on who they think the Mafia is. The town wins by finding all the Mafia. The Mafia wins by outnumbering the town.',
  conquest: 'Welcome to Midnight Conquest. Each side starts with territories on the map. On your turn, place your new armies, attack neighbouring territories to take them over, then move your armies to strengthen your borders. Holding a whole realm earns bonus armies every turn, and taking a territory earns a card you can trade in for more. When the rounds run out, the side with the most stars wins.'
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
  const my = ++token; hush(true);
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
  if (my === token) onend?.();
}
export const speaking = () => !!(player && !player.paused && !player.ended);
export function hush(keepToken) { if (!keepToken) token++; try { player?.pause(); } catch {} player = null; try { window.speechSynthesis?.cancel(); } catch {} }
