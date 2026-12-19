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

let voice = null;
function pickVoice() {
  const vs = window.speechSynthesis?.getVoices?.() || [];
  const en = vs.filter(v => /^en/i.test(v.lang));
  return en.find(v => /natural|neural|premium|enhanced/i.test(v.name)) || en.find(v => /google (uk|us) english|samantha|daniel|aria|jenny|guy/i.test(v.name)) || en.find(v => v.default) || en[0] || vs[0] || null;
}
if (window.speechSynthesis) { voice = pickVoice(); speechSynthesis.onvoiceschanged = () => { voice = pickVoice(); }; }

export const canSpeak = () => !!window.speechSynthesis;
export function speak(text, { onend } = {}) {
  if (!window.speechSynthesis || !text) { onend?.(); return; }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  if (voice) u.voice = voice;
  u.rate = 0.98; u.pitch = 1; u.volume = 1;
  u.onend = () => onend?.(); u.onerror = () => onend?.();
  // Chrome can drop the first utterance right after cancel(); a short delay avoids that.
  setTimeout(() => speechSynthesis.speak(u), 60);
}
export function hush() { try { window.speechSynthesis?.cancel(); } catch {} }
