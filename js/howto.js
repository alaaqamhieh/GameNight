// Illustrated how-to cards shown before each round, on the TV and on phones:
// three steps to play, then how points work. Icons only, no emoji.
import { ic } from './icons.js';

const RANK = ['trophy', '1st place gets 500 points, and each place below gets a bit less. Everyone who plays scores.'];
const BEST = ["trophy", "Play again and again until time runs out. Your best run counts, and 1st place gets 500 points."];
export const HOWTO = {
  trivia: { steps: [["tv", "Read the question on the TV"], ["smartphone", "Tap your answer, fast"]], score: [["zap", "Right: 500 points. Fast: up to 1,000. Hard questions count double"]] },
  hilo: { steps: [["tv", "Look at the two things on the TV"], ["arrow-up-down", "Tap the one it asks for, fast"]], score: [["zap", "Right: 500 points. Fast: up to 1,000"]] },
  ballpark: { steps: [["circle-help", "Read the question"], ["keyboard", "Type your best guess"]], score: [["trophy", "Closest guess: 1,000 points, then 750, 600 and down"]] },
  pin: { steps: [["circle-help", "Read the clue"], ["map-pin", "Tap the map to drop your pin"], ["check", "Lock it in"]], score: [["target", "Closer is better, up to 1,000 points"]] },
  emoji: { steps: [["smile", "Look at the emojis"], ["keyboard", "Type what they mean"]], score: [["zap", "Right: 500 points. Fast: up to 1,000"]] },
  gibberish: { steps: [["message-circle", "Say the silly words out loud, fast"], ["keyboard", "Type the real phrase you hear"]], score: [["zap", "Right: 500 points. Fast: up to 1,000"]] },
  lock: { steps: [["keyboard", "Guess the 5-letter word in 6 tries"], ["palette", "Green: right spot. Gold: wrong spot. Gray: not in the word"]], score: [["check", "Fewer tries and faster scores more"]] },
  groups: { steps: [["layout-grid", "Find 4 words that go together"], ["repeat", "Do it 4 times"], ["heart", "4 mistakes and you're out"]], score: [["check", "150 points for each group, plus a bonus for all four"]] },
  wheel: { steps: [["hexagon", "Make words of 4 letters or more"], ["circle-dot", "Always use the middle letter"]], score: [["plus", "Longer words score more. Use all 7 letters for a big bonus"]] },
  spell: { steps: [["volume-2", "Listen to the word"], ["keyboard", "Spell it and press Check"], ["info", "Stuck? Tap Definition or Sentence"]], score: [["zap", "Up to 700 points. Harder and faster scores more, hints cost a little"]] },
  whos: { steps: [["users-round", "Read the clue about someone here"], ["smartphone", "Tap who you think it is"], ["smile", "Is it you? Keep a straight face"]], score: [["check", "Right guess: 500 or more. Fool someone: 100 each"]] },
  song: { steps: [["music", "Listen to the clip"], ["keyboard", "Type the song name"], ["repeat", "Not sure? The next clip is longer"]], score: [["zap", "First clip: 1,000 points. Each longer clip is worth less"]] },
  clues: { steps: [["list-ordered", "Read the clues as they appear"], ["keyboard", "Guess as often as you like"]], score: [["zap", "First clue: 1,000 points. Each extra clue is worth less"]] },
  street: { steps: [["eye", "Look around the street on your phone"], ["map-pin", "Drop your pin where you think it is"], ["check", "Lock it in"]], score: [["target", "Closer is better. The closest three get a bonus"]] },
  culture: { steps: [["list-ordered", "Read the hints as they appear"], ["map-pin", "Pin the country on the map"]], score: [["target", "Early and close scores more, up to 1,000"]] },
  trail: { steps: [["waypoints", "Drag across letters that touch to make a word"], ["grid-3x3", "All the words fit one theme"], ["star", "One long gold word names the theme"]], score: [["check", "80 points a word, plus bonuses. Hints cost 50"]] },
  mini: { steps: [["grid-2x2", "Tap a square and type"], ["arrow-left-right", "Tap it again to switch across and down"]], score: [["trophy", "Solve it: 500 points, plus speed. Each Check costs 50"]] },
  sudoku: { steps: [["grid-3x3", "Tap an empty square, then a number"], ["check", "No repeats in any row, column or box"]], score: [["trophy", "Solve it: 500 points, plus speed. A wrong number costs 25"]] },
  stack: { steps: [["mouse-pointer-click", "Tap to drop the block"], ["layers", "Line it up. What hangs over gets cut off"]], score: [BEST] },
  dash: { steps: [["arrow-up", "Swipe up to jump"], ["arrow-down", "Swipe down to duck"]], score: [BEST] },
  tiles: { steps: [["piano", "Tap the lowest tile first"], ["x", "Miss one and your run ends"]], score: [BEST] },
  flap: { steps: [["bird", "Tap to fly up"], ["waypoints", "Go through the gaps"]], score: [BEST] },
  reflex: { steps: [['clock', 'Wait while the screen is dark'], ['zap', 'Tap the moment it flashes gold'], ['repeat', 'Five flashes, then your average']], score: [['repeat', 'Replay as often as you like. Your fastest average counts.'], ['x', 'Tapping too early adds 600 milliseconds'], RANK] },
  dodge: { steps: [["arrow-left-right", "Tap left or right to switch lanes"], ["coins", "Dodge the rocks, grab the coins"]], score: [BEST] },
  guard: { steps: [["gamepad-2", "Drag to move your paddle"], ["shield", "Keep the ball out of your goal"], ["zap", "Tap Dash to jump across"]], score: [["trophy", "3 lives each. Last one left wins"]] },
  bumper: { steps: [["gamepad-2", "Drag to drive"], ["zap", "Tap Boost to ram people"], ["circle-dot", "Stay on the island"]], score: [["trophy", "Win a round: 200 points. Knock someone off: 60"]] },
  race: { steps: [["gamepad-2", "Drag to drive"], ["zap", "Tap Boost to speed up"], ["flag", "Stay on the road. Grass is slow"]], score: [["trophy", "Finish higher, score more"]] },
  rope: { steps: [["hand", "Tap Pull as fast as you can"], ["flag", "Drag the rope to your side"]], score: [["trophy", "Winning side: 400 points each, plus up to 150 for hard pulling"]] },
  pong: { steps: [["gamepad-2", "Slide your finger on the phone to move"], ["shield-half", "Stop the ball on your side of the table"], ["repeat", "Win and you move on. Lose and you're out"]], score: [["trophy", "Win the final to be champion"]] },
  soccer: { steps: [['users', 'Two teams, one ball'], ['gamepad-2', 'Move with the joystick'], ['goal', 'Tap Kick near the ball to shoot']], score: [['trophy', 'Winning team: 400 each. A draw: 250 each'], ['plus', 'Every goal you score: 80 more']] },
  trails: { steps: [["gamepad-2", "Drag to turn your line"], ["x", "Hit a line or the wall and you're out"]], score: [["trophy", "Last one moving wins the round"]] }
};
// what changes with Tough scoring, the default. The cards above hold the Friendly rules.
const RUNS = [['trophy', 'Play again and again until time runs out. Your best run counts, and 1st place gets 500 points'], ['x', 'The bottom half of the room gets 0']];
const TOUGH = {
  ballpark: [['trophy', 'The three closest get 1,000, 600 and 300 points'], ['x', 'Everyone else gets 0']],
  pin: [['target', 'Right continent, right country and distance add up. The closer pin always gets more'], ['star', 'Within 25 km: 500 point jackpot'], ['x', 'Wrong continent and far away: 0']],
  street: [['target', 'Continent, country, city and distance add up. The closer pin always gets more'], ['star', 'Within 1 km: 500 point jackpot'], ['x', 'Wrong continent and far away: 0']],
  culture: [['target', 'Right country: up to 1,000 points. Early scores more'], ['x', 'Wrong continent and far away: 0']],
  groups: [['check', '150 points for each group, plus a bonus for all four'], ['x', 'Fewer than 2 groups: 0']],
  wheel: [['plus', 'Longer words score more. Use all 7 letters for a big bonus'], ['x', 'Fewer than 5 words: 0']],
  trail: [['check', '80 points a word, plus bonuses. Hints cost 50'], ['x', 'Less than half the words: 0']],
  mini: [['trophy', 'Solve it: 500 points, plus speed. Each Check costs 50'], ['x', 'Less than half done: 0']],
  sudoku: [['trophy', 'Solve it: 500 points, plus speed. A wrong number costs 25'], ['x', 'Less than half done: 0']],
  stack: RUNS, dash: RUNS, tiles: RUNS, flap: RUNS, dodge: RUNS,
  reflex: [HOWTO.reflex.score[0], HOWTO.reflex.score[1], ['x', 'The bottom half of the room gets 0']],
  guard: [['trophy', '3 lives each. Last one left wins'], ['x', 'The bottom half gets 0']],
  bumper: [['trophy', 'Win a round: 200 points. Knock someone off: 60'], ['x', 'Do neither and you get 0']],
  race: [['trophy', '4 laps. Finish higher, score more'], ['x', 'The bottom half gets 0']],
  rope: [['trophy', 'Winning side: 400 points each, plus up to 150 for hard pulling'], ['x', 'Losing side: 0']],
  pong: [['trophy', 'Win the final to be champion'], ['x', 'Lose your first match: 0']],
  soccer: [['trophy', 'Winning team: 400 each. A draw: 250 each'], ['plus', 'Every goal you score: 80 more'], ['x', 'Losing team: 0']],
  trails: [['trophy', 'Last one moving wins the round'], ['x', 'The bottom half gets 0']]
};
export const howIcons = () => [...new Set(Object.values(HOWTO).flatMap(h => [...h.steps, ...h.score].map(x => x[0])).concat('x'))];

export function howHTML(type, small = false, soft = false) {
  const h = HOWTO[type]; if (!h) return '';
  return `<div class="howto2 ${small ? 'sm' : ''}">
    <div class="hsteps">${h.steps.map(([i, t], k) => `<div class="hstep" style="--d:${k * 120}ms"><span class="hnum">${k + 1}</span><span class="hic">${ic(i)}</span><p>${t}</p></div>`).join('')}</div>
    <div class="hscore"><b>${ic('award')}How points work</b>${(!soft && TOUGH[type] || h.score).map(([i, t]) => `<span>${ic(i)}${t}</span>`).join('')}</div></div>`;
}
