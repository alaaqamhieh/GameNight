// Power cards: whoever wins a twist changes the next game for everyone. This is what makes the twists hurt.
export const POWERS = {
  thief: { name: 'Thief', icon: 'coins', how: 'Take half of everything another team scores in the next game.', target: true, done: (a, b) => `${a} takes half of what ${b} scores` },
  double: { name: 'Double Up', icon: 'zap', how: 'Everything your team scores in the next game counts twice.', done: a => `${a} scores double` },
  ice: { name: 'Ice Age', icon: 'snowflake', how: 'Another team\'s phones freeze for 5 seconds at the start of every question.', target: true, done: (a, b) => `${b} is frozen for 5 seconds every question` },
  swap: { name: 'Player Swap', icon: 'repeat', how: 'Take another team\'s best player and give them your weakest. For good.', target: true, done: (a, b) => `${a} and ${b} trade players` },
  bench: { name: 'Benched', icon: 'user-x', how: 'Another team\'s best player is knocked out.', target: true, done: (a, b) => `${b} loses its best player` }
};
// what the game show host asks at the worst possible moment, said out loud and shown on the TV. Key: the twist and the step it belongs to
export const ASKS = {
  'cut:choose': 'Captain. Who has done the least for your team tonight? Say it to their face.',
  'split:choose': 'Look them in the eyes. Would you trust this face with your wallet?',
  'offer:offer': 'How much is your loyalty worth, habibi? Everybody has a price.',
  'vault:crack': 'Somebody is lying to you right now. Who is sweating?',
  'pact:choose': 'Who in this room has already lied to you tonight?',
  'fuse:champ': 'Who on your team never gives up? Are you sure? Are you really sure?',
  'faker:fvote': 'Who went quiet? Why did they go quiet?',
  'circle:choose': 'Are you brave, or are you just greedy?',
  'allin:choose': 'If you lose it all, what will you tell your team?'
};
export const FREEZE_S = 5;
