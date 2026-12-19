// Narrator: the TV explains each game out loud (browser text-to-speech) when the host turns it on.
export const HOW = {
  trivia: 'Four answers appear on the TV and on your phone. Tap the right one. You get more points for answering faster, and harder questions are worth more.',
  hilo: 'Two things appear. Pick the one that is bigger, or smaller if the question says so. Faster correct answers score more.',
  ballpark: 'Type your best number guess. Nobody needs to be exact: the closest guess gets the most points, the next closest gets a bit less, and so on.',
  pin: 'Read the clue, then drop a pin on the map on your phone. Pinch to zoom in and drag to move around. The closer your pin, the more points you get.',
  emoji: 'The emojis spell out something. Work out what it is and type your answer. Faster correct answers score more.',
  gibberish: 'The words look like nonsense, but say them out loud, fast, and they sound like a real phrase. Type the real phrase as soon as you hear it.',
  lock: 'Guess the secret five letter word in six tries. Green means the right letter in the right spot, yellow means the letter is in the word but somewhere else, and gray means it is not in the word at all.',
  groups: 'Sixteen words hide four groups of four. Pick four words that belong together and submit. You can make four mistakes before you are out.',
  wheel: 'Make as many words as you can from the letters. Every word needs at least four letters and must use the middle letter. Using all seven letters earns a big bonus.',
  whos: 'A fun fact appears on the screen. Guess which player wrote it. If it is your fact, keep a straight face: you score for everyone you fool.',
  buzz: 'Read the prompt on the TV. The first person to hit the buzzer answers out loud, and the host decides if it is right.',
  song: 'A short clip of a song plays, then a longer one, then longer again. Type the song title as soon as you know it. The earlier you get it, the more points you score. Arabic spelling counts too.',
  clues: 'Clues appear one at a time. Guess what it is as early as you can. You can guess as often as you like, and the fewer clues you need, the more points you get.',
  street: 'You are dropped somewhere in the world. Look around and walk along the street on your phone, then tap Guess and drop a pin where you think you are. Closer pins score more.',
  culture: 'Hints about a country appear one by one. Drop a pin on that country as early as you can. Early, accurate pins score the most.'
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
const clips = new Map(); // voiceId|text -> Promise<objectURL>
let token = 0;
const setStatus = s => { status = s; try { onStatus(s); } catch {} };
export const voiceStatus = () => status;
export function watchVoice(fn) { onStatus = fn || (() => {}); }
export function setVoice(v) {
  if (!VOICES.some(x => x[0] === v) || v === voiceId) return;
  voiceId = v; clips.clear();
  jobs.length = 0; // drop clips queued for the old voice
}

// One audio element, reused for every clip. Safari and iOS only let a page play sound
// from an element that was started inside a tap, so we start it (silently) on the first tap
// and keep reusing it. A fresh `new Audio()` after a slow generation gets blocked.
const SILENT = 'data:audio/wav;base64,UklGRrQBAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YZABAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA';
const player = typeof Audio !== 'undefined' ? new Audio() : null;
let unlocked = false;
function unlock() {
  if (unlocked || !player) return;
  unlocked = true;
  try { player.src = SILENT; const p = player.play(); p?.catch?.(e => { if (e?.name === 'NotAllowedError') unlocked = false; }); } catch { unlocked = false; }
  try { window.speechSynthesis?.speak(new SpeechSynthesisUtterance('')); } catch {}
}
if (typeof window !== 'undefined') ['pointerdown', 'keydown', 'touchend'].forEach(e => window.addEventListener(e, unlock, { capture: true, passive: true }));

export function loadRealVoice() {
  if (tts) return Promise.resolve(tts);
  if (ttsFailed) return Promise.resolve(null);
  return ttsLoad ||= (async () => {
    try {
      setStatus('Loading the realistic voice…');
      const { KokoroTTS } = await import('../vendor/kokoro.web.js');
      const seen = {};
      const progress_callback = p => {
        if (p.status === 'progress' && p.total > 1e6) { seen[p.file] = [p.loaded, p.total]; const [l, t] = Object.values(seen).reduce((a, [x, y]) => [a[0] + x, a[1] + y], [0, 0]); setStatus(`Downloading the realistic voice… ${Math.round(l / t * 100)}% (first time only)`); }
      };
      // The 8-bit model on the CPU sounds right on every browser. The GPU path garbles audio on some machines.
      tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'q8', device: 'wasm', progress_callback });
      setStatus('Realistic voice ready');
      return tts;
    } catch (e) {
      console.warn('Realistic voice did not load, using the browser voice', e);
      ttsFailed = true; setStatus('Realistic voice did not load, using the browser voice'); return null;
    }
  })();
}

// Clips are made one at a time. Lines the narrator needs right now jump ahead of ones made in advance.
const jobs = []; let working = false;
async function work() {
  if (working) return; working = true;
  while (jobs.length) {
    const j = jobs.shift();
    try {
      const t = await loadRealVoice(); if (!t) { j.res(null); continue; }
      const a = await t.generate(j.text, { voice: j.voice, speed: 1 });
      j.res(URL.createObjectURL(a.toBlob()));
    } catch (e) { console.warn('Voice clip failed', e); j.rej(e); }
  }
  working = false;
}
function clip(text, urgent) {
  const key = voiceId + '|' + text;
  if (clips.has(key)) {
    if (urgent) { const i = jobs.findIndex(j => j.key === key); if (i > 0) jobs.unshift(...jobs.splice(i, 1)); }
    return clips.get(key);
  }
  const p = new Promise((res, rej) => { const j = { key, text, voice: voiceId, res, rej }; urgent ? jobs.unshift(j) : jobs.push(j); });
  p.catch(() => clips.delete(key));
  clips.set(key, p); work();
  return p;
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
let recorded = {};
const recReady = fetch('audio/voice/index.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).then(j => { recorded = j?.lines || {}; }).catch(() => {});
const recFile = text => recorded[String(text).trim()] || null;
export const hasRecording = text => !!recFile(text);

export const canSpeak = () => true;
const wait = (p, ms) => Promise.race([p, new Promise(r => setTimeout(() => r(null), ms))]).catch(() => null);
let stopCur = null;
function playUrl(url) {
  return new Promise(done => {
    if (!player) return done(false);
    let fin = false; const end = ok => { if (!fin) { fin = true; player.onended = player.onerror = null; stopCur = null; done(ok); } };
    stopCur = () => end(true);
    player.onended = () => end(true); player.onerror = () => end(false);
    player.src = url;
    const p = player.play(); p?.catch?.(() => end(false));
  });
}
// Speak one or more parts in order with the realistic voice, falling back to the browser voice.
// test: true (the "Hear it" button) waits for the download instead of falling back, so you hear the real voice.
// late: for live commentary, skip a line whose realistic clip isn't ready within this many ms (instead of waiting).
export async function speak(parts, { onend, test, late } = {}) {
  const list = (Array.isArray(parts) ? parts : [parts]).filter(Boolean);
  const my = ++token; hush(true);
  await Promise.race([recReady, new Promise(r => setTimeout(r, 1500))]);
  if (my !== token) return;
  if (!ttsFailed && list.some(t => !recFile(t))) {
    const loading = !tts;
    const t = await (test ? loadRealVoice() : wait(loadRealVoice(), late || 15000));
    if (my !== token) return;
    if (t && loading) setStatus('Realistic voice ready');
  }
  for (const text of list) {
    if (my !== token) return;
    const rec = recFile(text);
    if (rec) { if (!(await playUrl(rec)) && my === token) await new Promise(done => browserSay(text, done)); continue; }
    let url = null;
    if (tts) {
      const c = clip(text, true);
      if (test) setStatus('Getting the voice ready…');
      url = await wait(c, test ? 60000 : late || 25000);
      if (test && my === token) setStatus('Realistic voice ready');
    }
    if (my !== token) return;
    if (late && !url && tts) continue; // realistic voice is on but this clip is too slow to still be news: skip it
    const ok = url && await playUrl(url);
    if (my !== token) return;
    if (!ok) {
      if (url) console.warn('The browser blocked the voice clip; tap the screen once and try again');
      await new Promise(done => browserSay(text, done));
    }
  }
  if (my === token) onend?.();
}
export function hush(keepToken) { if (!keepToken) token++; try { player?.pause(); } catch {} stopCur?.(); try { window.speechSynthesis?.cancel(); } catch {} }
