// The Faker: secret questions answered with your hands. Each one is [what to do, the question].
// The Faker's phone only shows what to do, so every question must fit its gesture.
// Nobody has to know anybody: every question is about yourself, or about what you can see in the room right now.
const HAND = 'Raise your hand, or keep it down', POINT = 'Point at one person', FING = 'Hold up 0 to 10 fingers', THUMB = 'Thumbs up or thumbs down', FACE = 'Make the face';
export const FAKES = [
  [HAND, 'Have you ever pretended to be on the phone to avoid someone?'], [HAND, 'Have you ever regifted a present?'], [HAND, 'Have you ever cried at a kids\' movie?'],
  [HAND, 'Have you ever said "I\'m five minutes away" while still at home?'], [HAND, 'Have you ever blamed someone else for something you broke?'], [HAND, 'Have you ever practised an argument in the shower?'],
  [HAND, 'Have you ever waved back at someone who wasn\'t waving at you?'], [HAND, 'Have you ever eaten food that was saved for guests?'], [HAND, 'Have you ever laughed at a joke you didn\'t get?'], [HAND, 'Have you ever stalked someone online and liked an old photo by accident?'],
  [HAND, 'Have you forgotten the name of someone in this room tonight?'], [HAND, 'Have you ever clogged a toilet at someone else\'s house?'], [HAND, 'Did you check your phone in the bathroom today?'], [HAND, 'Would you fake being sick to skip work tomorrow?'],
  [POINT, 'Who is wearing the best outfit tonight?'], [POINT, 'Who has the best hair in the room?'], [POINT, 'Who looks like a secret millionaire?'], [POINT, 'Who looks like they would win a dance battle?'], [POINT, 'Who looks like the villain in a movie?'],
  [POINT, 'Who looks the most ready to go to sleep?'], [POINT, 'Who would you hide behind in a zombie attack?'], [POINT, 'Who looks like they take this game too seriously?'], [POINT, 'Who has been the loudest tonight?'], [POINT, 'Who would you trust to hold your phone, unlocked?'],
  [FING, 'How many cups of tea or coffee do you have in a day?'], [FING, 'How many times do you hit snooze?'], [FING, 'How good a driver are you, out of 10?'], [FING, 'How many hours did you sleep last night?'], [FING, 'How many plates of food will you eat tonight?'],
  [FING, 'How many countries have you been to? Ten means ten or more'], [FING, 'How well do you cook, out of 10?'], [FING, 'How scared are you of cockroaches, out of 10?'], [FING, 'How many slices of pizza can you eat?'], [FING, 'How dramatic are you, out of 10?'], [FING, 'How good looking are you, out of 10? Be honest'],
  [THUMB, 'Pineapple on pizza?'], [THUMB, 'Is it OK to recline your seat on a plane?'], [THUMB, 'Would you eat a cockroach for 1,000 dollars?'], [THUMB, 'Is it OK to double dip in the hummus?'], [THUMB, 'Would you give up your phone for a month for 5,000 dollars?'],
  [THUMB, 'Socks with sandals?'], [THUMB, 'Would you let the person on your left cut your hair?'], [THUMB, 'Is cold pizza a real breakfast?'], [THUMB, 'Would you go to space tomorrow?'],
  [FACE, 'Your face when the restaurant bill comes'], [FACE, 'Your face when someone eats your leftovers'], [FACE, 'Your face when the baby on the plane starts crying'], [FACE, 'Your face when you get a present you hate'],
  [FACE, 'Your face when your phone is at 1 percent'], [FACE, 'Your face when your boss calls on a Friday night'], [FACE, 'Your face when the food finally arrives'], [FACE, 'Your face when someone says "we need to talk"']
];
// two questions for one game, answered in two different ways
export function pickFakes(shuffle) { const l = shuffle(FAKES), a = l[0]; return [a, l.find(x => x[0] !== a[0])]; }
// The Clock Is Watching: seconds of running it takes to cross (the TV and the phones both use it)
export const CROSS = 10;
// a short code, so the phones can each check "is it me?" without the name being sent to everyone
export const tag = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h.toString(36); };
