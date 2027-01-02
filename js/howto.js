// Illustrated how-to cards shown before each round, on the TV and on phones:
// three steps to play, then how points work. Icons only, no emoji.
import { ic } from './icons.js';
import { roundMost, mostTxt } from './most.js';

const RANK = ['trophy', '1st place gets 500 points, and each place below gets a bit less. Everyone who plays scores.'];
const BEST = ["trophy", "Play again and again until time runs out. Your best run counts, and 1st place gets 500 points."];
export const HOWTO = {
  trivia: { steps: [["tv", "Read the question on the TV"], ["smartphone", "Tap your answer, fast"]], score: [['check', 'Right answer: 500 points'], ['zap', 'Speed: up to 500 more'], ['star', 'Medium questions are worth one and a half times as much, hard ones double']] },
  hilo: { steps: [["tv", "Look at the two things on the TV"], ["arrow-up-down", "Tap the one it asks for, fast"]], score: [['check', 'Right answer: 500 points'], ['zap', 'Speed: up to 500 more']] },
  ballpark: { steps: [["circle-help", "Read the question"], ["keyboard", "Type your best guess"]], score: [['trophy', 'Closest guess: 1,000 points, then 750, 600 and down'], ['star', 'Exactly right: 1,200']] },
  pin: { steps: [["circle-help", "Read the clue"], ["map-pin", "Tap the map to drop your pin"], ["check", "Lock it in"]], score: [["target", "Closer is better, up to 1,000 points"]] },
  emoji: { steps: [["smile", "Look at the emojis"], ["keyboard", "Type what they mean"]], score: [['check', 'Right answer: 500 points'], ['zap', 'Speed: up to 500 more']] },
  gibberish: { steps: [["message-circle", "Say the silly words out loud, fast"], ["keyboard", "Type the real phrase you hear"]], score: [['check', 'Right answer: 500 points'], ['zap', 'Speed: up to 500 more']] },
  lock: { steps: [["keyboard", "Guess the 5-letter word in 6 tries"], ["palette", "Green: right spot. Gold: wrong spot. Gray: not in the word"]], score: [['check', 'Solved on the 1st try: 900 points. Each extra try: 100 less'], ['zap', 'Speed: up to 200 more']] },
  groups: { steps: [["layout-grid", "Find 4 words that go together"], ["repeat", "Do it 4 times"], ["heart", "4 mistakes and you're out"]], score: [['check', 'Each group: 150 points'], ['star', 'All four: 200 more, plus 50 for each mistake you have left']] },
  wheel: { steps: [["hexagon", "Make words of 4 letters or more"], ["circle-dot", "Always use the middle letter"]], score: [['check', '4 letters: 25 points. Longer words: 25 for every letter'], ['star', 'A word with all 7 letters: 175 more']] },
  spell: { steps: [["volume-2", "Listen to the word"], ["keyboard", "Spell it and press Check"], ["info", "Stuck? Tap Definition or Sentence"]], score: [['check', 'Right word: 400 to 700 points, harder words give more'], ['zap', 'Speed: up to 300 more'], ['info', 'Each hint or extra try takes some points off']] },
  whos: { steps: [["users-round", "Read the clue about someone here"], ["smartphone", "Tap who you think it is"], ["smile", "Is it you? Keep a straight face"]], score: [['check', 'Right guess: 500 points. Speed: up to 500 more'], ['smile', 'The clue is about you: 100 for everyone you fool']] },
  song: { steps: [["music", "Listen to the clip"], ["keyboard", "Type the song name"], ["repeat", "Not sure? The next clip is longer"]], score: [['zap', '1st clip: 1,000 points. Then 800, 600, 450 and down']] },
  clues: { steps: [["list-ordered", "Read the clues as they appear"], ["keyboard", "Guess as often as you like"]], score: [['zap', '1st clue: 1,000 points. Then 800, 600, 450 and down']] },
  street: { steps: [["eye", "Look around the street on your phone"], ["map-pin", "Drop your pin where you think it is"], ["check", "Lock it in"]], score: [['target', 'On the spot: 1,000 points. Less the farther you are'], ['trophy', 'The closest three get 300, 200 and 100 more']] },
  culture: { steps: [["list-ordered", "Read the hints as they appear"], ["map-pin", "Pin the country on the map"]], score: [['target', 'Closer is better: up to 1,000 points'], ['zap', 'Each extra hint you wait for takes 10 to 15 percent off']] },
  trail: { steps: [["waypoints", "Drag across letters that touch to make a word"], ["grid-3x3", "All the words fit one theme"], ["star", "One long gold word names the theme"]], score: [['check', 'Each word: 80 points. The gold theme word: 150 more'], ['star', 'All words: 200 more, and up to 200 for speed'], ['info', 'Each hint: 50 less']] },
  mini: { steps: [["grid-2x2", "Tap a square and type"], ["arrow-left-right", "Tap it again to switch across and down"]], score: [['check', 'Solved: 500 points. Speed: up to 250 more'], ['info', 'Each Check: 50 less']] },
  sudoku: { steps: [["grid-3x3", "Tap an empty square, then a number"], ["check", "No repeats in any row, column or box"]], score: [['check', 'Solved: 500 points. Speed: up to 250 more'], ['info', 'Each wrong number: 25 less']] },
  stack: { steps: [["mouse-pointer-click", "Tap to drop the block"], ["layers", "Line it up. What hangs over gets cut off"]], score: [BEST] },
  dash: { steps: [["arrow-up", "Swipe up to jump"], ["arrow-down", "Swipe down to duck"]], score: [BEST] },
  tiles: { steps: [["piano", "Tap the lowest tile first"], ["x", "Miss one and your run ends"]], score: [BEST] },
  flap: { steps: [["bird", "Tap to fly up"], ["waypoints", "Go through the gaps"]], score: [BEST] },
  reflex: { steps: [['clock', 'Wait while the screen is dark'], ['zap', 'Tap the moment it flashes gold'], ['repeat', 'Five flashes, then your average']], score: [['repeat', 'Replay as often as you like. Your fastest average counts.'], ['x', 'Tapping too early adds 600 milliseconds'], RANK] },
  dodge: { steps: [["arrow-left-right", "Tap left or right to switch lanes"], ["coins", "Dodge the rocks, grab the coins"]], score: [BEST] },
  guard: { steps: [["gamepad-2", "Drag to move your paddle"], ["shield", "Keep the ball out of your goal"], ["zap", "Tap Dash to jump across"]], score: [['trophy', '3 lives each. Last one left gets 500 points, and each place below gets less'], ['shield', 'Each ball you block: 10 more']] },
  bumper: { steps: [["gamepad-2", "Drag to drive"], ["zap", "Tap Boost to ram people"], ["circle-dot", "Stay on the island"]], score: [["trophy", "Win a round: 200 points. Knock someone off: 60"]] },
  race: { steps: [["gamepad-2", "Drag to drive"], ["zap", "Tap Boost to speed up"], ["flag", "Stay on the road. Grass is slow"]], score: [['trophy', '1st place: 500 points, and each place below gets less'], ['flag', 'Cross the finish line: 100 more']] },
  rope: { steps: [["hand", "Tap Pull as fast as you can"], ["flag", "Drag the rope to your side"]], score: [["trophy", "Winning side: 400 points each, plus up to 150 for hard pulling"]] },
  pong: { steps: [["gamepad-2", "Slide your finger on the phone to move"], ["shield-half", "Stop the ball on your side of the table"], ["repeat", "Win and you move on. Lose and you're out"]], score: [['trophy', 'Champion: 500 points, and each place below gets less'], ['plus', 'Each match you win: 60 more']] },
  soccer: { steps: [['users', 'Two teams, one ball'], ['gamepad-2', 'Move with the joystick'], ['goal', 'Tap Kick near the ball to shoot']], score: [['trophy', 'Winning team: 400 each. A draw: 250 each'], ['plus', 'Every goal you score: 80 more']] },
  trails: { steps: [["gamepad-2", "Drag to turn your line"], ["x", "Hit a line or the wall and you're out"]], score: [['trophy', 'Last one moving wins the round. Best overall: 500 points']] }
};
// what changes with Tough scoring, the default. The cards above hold the Friendly rules.
const RUNS = [['trophy', 'Play again and again until time runs out. Your best run counts, and 1st place gets 500 points'], ['x', 'The bottom half of the room gets 0']];
const TOUGH = {
  ballpark: [['trophy', 'The three closest get 1,000, 600 and 300 points'], ['star', 'Exactly right: 1,200'], ['x', 'Everyone else: 0']],
  pin: [['globe', 'Right continent: 50. Right country: 150 more. Within 50 km: 200 more'], ['target', 'Distance: up to 600 more'], ['star', 'Jackpot within 25 km: 500 more'], ['x', 'Wrong continent and far away: 0']],
  street: [['globe', 'Right continent: 50. Right country: 150 more. Right city: 200 more'], ['target', 'Distance: up to 600 more'], ['star', 'Jackpot within 1 km: 500 more'], ['trophy', 'The closest three get 300, 200 and 100 more'], ['x', 'Wrong continent and far away: 0']],
  culture: [['check', 'Right country: 1,000 points. Close but outside it: up to 650'], ['zap', 'Each extra hint you wait for takes 10 to 15 percent off'], ['x', 'Wrong continent and far away: 0']],
  groups: [...HOWTO.groups.score, ['x', 'Fewer than 2 groups: 0']],
  wheel: [...HOWTO.wheel.score, ['x', 'Fewer than 5 words: 0']],
  trail: [...HOWTO.trail.score, ['x', 'Less than half the words: 0']],
  mini: [...HOWTO.mini.score, ['x', 'Less than half done: 0']],
  sudoku: [...HOWTO.sudoku.score, ['x', 'Less than half done: 0']],
  stack: RUNS, dash: RUNS, tiles: RUNS, flap: RUNS, dodge: RUNS,
  reflex: [HOWTO.reflex.score[0], HOWTO.reflex.score[1], ['x', 'The bottom half of the room gets 0']],
  guard: [...HOWTO.guard.score, ['x', 'The bottom half: 0']],
  bumper: [['trophy', 'Win a round: 200 points. Knock someone off: 60'], ['x', 'Do neither and you get 0']],
  race: [['trophy', '4 laps. 1st place: 500 points, and each place below gets less'], ['x', 'The bottom half: 0']],
  rope: [['trophy', 'Winning side: 400 points each, plus up to 150 for hard pulling'], ['x', 'Losing side: 0']],
  pong: [...HOWTO.pong.score, ['x', 'Lose your first match: 0']],
  soccer: [['trophy', 'Winning team: 400 each. A draw: 250 each'], ['plus', 'Every goal you score: 80 more'], ['x', 'Losing team: 0']],
  trails: [...HOWTO.trails.score, ['x', 'The bottom half: 0']]
};
export const howIcons = () => [...new Set(Object.values(HOWTO).flatMap(h => [...h.steps, ...h.score].map(x => x[0])).concat('x'))];

export function howHTML(type, small = false, soft = false, most = roundMost(type, null, { soft })) {
  const h = HOWTO[type]; if (!h) return '';
  return `<div class="howto2 ${small ? 'sm' : ''}">
    <div class="hsteps">${h.steps.map(([i, t], k) => `<div class="hstep" style="--d:${k * 120}ms"><span class="hnum">${k + 1}</span><span class="hic">${ic(i)}</span><p>${t}</p></div>`).join('')}</div>
    <div class="hscore"><b>${ic('award')}How points work</b>${(!soft && TOUGH[type] || h.score).map(([i, t]) => `<span>${ic(i)}${t}</span>`).join('')}<span class="hmost">${ic('trophy')}<span>${mostTxt(type, most)}</span></span></div></div>`;
}
