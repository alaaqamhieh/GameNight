// Illustrated how-to cards shown before each round, on the TV and on phones:
// three steps to play, then how points work. Icons only, no emoji.
import { ic } from './icons.js';

const RANK = ['trophy', '1st place gets 500 points, and each place below gets a bit less. Everyone who plays scores.'];
const BEST = ['repeat', 'Replay as often as you like until the clock runs out. Only your best run counts.'];
export const HOWTO = {
  trivia: { steps: [['tv', 'Read the question on the TV'], ['smartphone', 'Tap your answer on your phone'], ['timer', 'Answer before the clock runs out']], score: [['check', 'Right answer: 500 points'], ['zap', 'Up to 500 more for answering fast'], ['trending-up', 'Medium questions count 1.5 times, hard ones double']] },
  hilo: { steps: [['tv', 'Two things appear on the TV'], ['arrow-up-down', 'Pick the bigger one, or the smaller if asked'], ['timer', 'Quick, the clock is short']], score: [['check', 'Right pick: 500 points'], ['zap', 'Up to 500 more for answering fast']] },
  ballpark: { steps: [['circle-help', 'Read the question'], ['keyboard', 'Type your best number guess'], ['target', 'Nobody needs to be exact']], score: [['trophy', 'Closest guess: 1,000 points'], ['list-ordered', 'Next closest 750, then 600, and on down']] },
  pin: { steps: [['circle-help', 'Read the clue'], ['map-pin', 'Drop a pin on the map on your phone'], ['check', 'Lock it in']], score: [['target', 'Right on the spot: 1,000 points'], ['trending-down', 'Fewer points the further away you are']] },
  emoji: { steps: [['smile', 'Look at the emojis on the TV'], ['keyboard', 'Type what they spell out'], ['timer', 'Before the clock runs out']], score: [['check', 'Right answer: 500 points'], ['zap', 'Up to 500 more for answering fast']] },
  gibberish: { steps: [['message-circle', 'Read the nonsense words out loud'], ['ear', 'Listen for the real phrase'], ['keyboard', 'Type it on your phone']], score: [['check', 'Right answer: 500 points'], ['zap', 'Up to 500 more for answering fast']] },
  lock: { steps: [['keyboard', 'Guess a five-letter word'], ['palette', 'Green: right spot. Gold: in the word. Gray: not in it'], ['lock', 'Crack it in six tries']], score: [['check', 'Fewer tries, more points: up to 900'], ['zap', 'Up to 200 more for finishing fast']] },
  groups: { steps: [['layout-grid', 'Sixteen words hide four groups'], ['mouse-pointer-click', 'Pick four that belong together'], ['heart', 'You can make four mistakes']], score: [['check', '150 points for each group'], ['trophy', 'All four: 200 bonus, plus 50 for each mistake you had left']] },
  wheel: { steps: [['hexagon', 'Make words from the letters'], ['circle-dot', 'Every word uses the middle letter'], ['ruler', 'Four letters or longer']], score: [['plus', 'Longer words score more'], ['star', 'A word using all seven letters is a big bonus']] },
  spell: { steps: [['volume-2', 'Listen to the word'], ['info', 'Tap Definition or Sentence for a hint'], ['keyboard', 'Spell it and press Check']], score: [['check', 'Right spelling: 400 to 700, harder words score more'], ['zap', 'Faster scores more'], ['trending-down', 'Each hint or extra try takes a little off']] },
  whos: { steps: [['smartphone', 'Before the game, answer a few quick taps about yourself'], ['users-round', 'Guess who each clue is about, or spot the lie'], ['smile', 'If it is about you, keep a straight face']], score: [['check', 'Right guess: 500 points, more if fast'], ['venetian-mask', 'You get 100 for each person you fool']] },
  song: { steps: [['music', 'A short clip plays'], ['repeat', 'Each clip is longer than the last'], ['keyboard', 'Type the song as soon as you know it']], score: [['zap', 'First clip: 1,000 points'], ['trending-down', 'Each longer clip is worth less']] },
  clues: { steps: [['list-ordered', 'Clues appear one at a time'], ['keyboard', 'Guess as often as you like'], ['timer', 'Guess early']], score: [['zap', 'Right on the first clue: 1,000 points'], ['trending-down', 'Each extra clue is worth less']] },
  street: { steps: [['eye', 'Look around the street on your phone'], ['map', 'Open the map and drop your pin'], ['check', 'Lock it in before time is up']], score: [['target', 'Right on the spot: 1,000 points'], ['trending-down', 'Fewer points the further away you are']] },
  culture: { steps: [['list-ordered', 'Hints about a country appear one at a time'], ['map-pin', 'Pin the country on the map'], ['timer', 'Answer early for more']], score: [['target', 'Closer pins score more, up to 1,000'], ['trending-down', 'Each extra hint takes some off']] },
  trail: { steps: [['grid-3x3', 'Every letter belongs to one theme word'], ['waypoints', 'Drag across touching letters to spell a word'], ['star', 'One longer gold word names the theme']], score: [['check', '80 points for each word'], ['star', 'Theme word: 150 bonus. All words: 200 more, plus speed'], ['lightbulb', 'Each hint costs 50']] },
  mini: { steps: [['grid-2x2', 'Tap a square, then type with the letter keys'], ['arrow-left-right', 'Tap the same square again to switch across and down'], ['list-ordered', 'The clue for your word shows above the keys']], score: [['trophy', 'Solved: 500 points plus a speed bonus'], ['check', 'Each tap of Check costs 50 points']] },
  sudoku: { steps: [['grid-3x3', 'Tap an empty square'], ['hash', 'Tap a number for it'], ['check', 'Each number once in every row, column and box']], score: [['trophy', 'Solved: 500 points plus a speed bonus'], ['x', 'Each wrong number costs 25'], ['percent', 'Not finished: points for the squares you filled']] },
  stack: { steps: [['layers', 'A block slides across the top of your tower'], ['mouse-pointer-click', 'Tap to drop it'], ['scissors', 'Anything hanging over the edge is cut off']], score: [BEST, RANK] },
  dash: { steps: [['footprints', 'Your runner keeps running'], ['arrow-up', 'Swipe up to jump over crates'], ['arrow-down', 'Swipe down to duck under bats']], score: [BEST, RANK] },
  tiles: { steps: [['piano', 'Tiles fall down four lanes'], ['mouse-pointer-click', 'Tap the lowest tile first'], ['x', 'Miss one or tap an empty lane and the run ends']], score: [BEST, RANK] },
  flap: { steps: [['bird', 'Tap to fly up'], ['arrow-down', 'Let go to fall'], ['waypoints', 'Slip through the gaps between the posts']], score: [BEST, RANK] },
  reflex: { steps: [['clock', 'Wait while the screen is dark'], ['zap', 'Tap the moment it flashes gold'], ['repeat', 'Five flashes, then your average']], score: [['repeat', 'Replay as often as you like. Your fastest average counts.'], ['x', 'Tapping too early adds 600 milliseconds'], RANK] },
  dodge: { steps: [['arrow-left-right', 'Tap left or right to change lanes'], ['shield', 'Dodge the falling rocks'], ['coins', 'Grab the coins']], score: [['plus', '5 points a coin, 1 point a second'], BEST, RANK] },
  guard: { steps: [['circle-dot', 'Your goal is your part of the ring on the TV'], ['arrow-left-right', 'Hold the left or right button to move your paddle'], ['heart', 'You have 3 lives. A ball in your goal costs one']], score: [['trophy', 'Last one with lives left wins'], ['list-ordered', 'Out later scores more, plus 10 for every ball you block']] },
  bumper: { steps: [['gamepad-2', 'Put your right thumb anywhere on the pad and drag to drive'], ['gauge', 'Push it further to go faster'], ['zap', 'Tap Boost with your left thumb for a burst of speed'], ['circle-dot', 'Push others off the edge and stay on']], score: [['trophy', '200 points for each round you win'], ['swords', '60 for each car you knock off']] },
  soccer: { steps: [['users', 'Two teams, one ball'], ['gamepad-2', 'Move with the joystick'], ['goal', 'Tap Kick near the ball to shoot']], score: [['trophy', 'Winning team: 400 each. A draw: 250 each'], ['plus', 'Every goal you score: 80 more']] },
  trails: { steps: [['spline', 'Your light line keeps growing'], ['arrow-left-right', 'Hold left or right to turn'], ['x', 'Hit any line or the wall and you are out']], score: [['trophy', 'Last one moving wins the round'], ['repeat', '5 rounds. Lines leave small gaps you can slip through'], ['zap', 'Grab a bolt to speed up, a ghost to pass through lines']] }
};
export const howIcons = () => [...new Set(Object.values(HOWTO).flatMap(h => [...h.steps, ...h.score].map(x => x[0])))];

export function howHTML(type, small = false) {
  const h = HOWTO[type]; if (!h) return '';
  return `<div class="howto2 ${small ? 'sm' : ''}">
    <div class="hsteps">${h.steps.map(([i, t], k) => `<div class="hstep" style="--d:${k * 120}ms"><span class="hnum">${k + 1}</span><span class="hic">${ic(i)}</span><p>${t}</p></div>`).join('')}</div>
    <div class="hscore"><b>${ic('award')}How points work</b>${h.score.map(([i, t]) => `<span>${ic(i)}${t}</span>`).join('')}</div></div>`;
}
