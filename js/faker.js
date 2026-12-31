// The Faker: secret questions answered with your hands. Each one is [what to do, the question].
// The Faker's phone only shows what to do, so every question must fit its gesture.
const HAND = 'Raise your hand, or keep it down', POINT = 'Point at one person', FING = 'Hold up 0 to 10 fingers';
export const FAKES = [
  [HAND, 'Have you ever pretended to be on the phone to avoid someone?'], [HAND, 'Have you ever regifted a present?'], [HAND, 'Have you ever cried at a kids\' movie?'],
  [HAND, 'Have you ever said "I\'m five minutes away" while still at home?'], [HAND, 'Have you ever blamed someone else for something you broke?'], [HAND, 'Have you ever practised an argument in the shower?'],
  [HAND, 'Have you ever waved back at someone who wasn\'t waving at you?'], [HAND, 'Have you ever eaten food you were told to save for guests?'], [HAND, 'Would you eat the last piece without asking?'], [HAND, 'Have you ever laughed at a joke you didn\'t get?'],
  [POINT, 'Who would get lost with the GPS on?'], [POINT, 'Who takes the longest to get ready?'], [POINT, 'Who would survive a zombie attack?'], [POINT, 'Who would forget their own birthday?'],
  [POINT, 'Who sends the longest voice notes?'], [POINT, 'Who would talk their way out of a speeding ticket?'], [POINT, 'Who would be the worst spy?'], [POINT, 'Who would win a hot sauce contest?'], [POINT, 'Who is most likely to become famous?'], [POINT, 'Who would you call at 3 AM?'],
  [FING, 'How many cups of tea or coffee do you have in a day?'], [FING, 'How many times do you hit snooze?'], [FING, 'How good a driver are you, out of 10?'], [FING, 'How many hours did you sleep last night?'],
  [FING, 'How many countries have you been to? Ten means ten or more'], [FING, 'How well do you cook, out of 10?'], [FING, 'How many pairs of shoes do you wear regularly?'], [FING, 'How scared are you of cockroaches, out of 10?'], [FING, 'How many slices of pizza can you eat?'], [FING, 'How dramatic are you, out of 10?']
];
// a short code, so the phones can each check "is it me?" without the name being sent to everyone
export const tag = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h.toString(36); };
