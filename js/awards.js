// The night's awards: small counts kept while everyone plays, turned into a handful of titles at the end.
// S.aw is { playerId: { count: number } }. One award per person, so more people get a moment.
export const AWARDS = [
  ['liar', 'Best liar', 'drama', n => 'Fooled the whole room as the Faker'],
  ['traitor', 'Biggest traitor', 'coins', n => n > 1 ? `Betrayed people ${n} times` : 'Sold everyone out for points'],
  ['zero', 'Most zeros', 'circle-dot', n => `Scored a perfect 0, ${n} times`],
  ['first', 'Fastest fingers', 'zap', n => `First with the right answer ${n} time${n > 1 ? 's' : ''}`],
  ['streak', 'On fire', 'flame', n => `${n} right answers in a row`],
  ['alive', 'The survivor', 'heart', n => `Lived through ${n} elimination${n > 1 ? 's' : ''}`],
  ['out', 'Always the first to go', 'scissors', n => n > 1 ? `Knocked out ${n} times` : 'Got knocked out, came back for more'],
  ['wrong', 'Bravest guesser', 'circle-help', n => `${n} wrong answers, zero regrets`],
  ['cheer', 'Loudest in the room', 'party-popper', n => `${n} reactions thrown at the TV`]
];
const MIN = { streak: 3, zero: 3, wrong: 3, cheer: 3, first: 2 };
export const count = (S, id, k, n = 1) => { if (!S.players[id]) return; const a = (S.aw ||= {})[id] ||= {}; a[k] = (a[k] || 0) + n; };
export function countAnswers(S, res) {
  let first = null;
  for (const [id, r] of Object.entries(res)) {
    if (!S.players[id] || !S.ans[id]) continue;
    if (!r.ok) { count(S, id, 'wrong'); continue; }
    const ms = S.ans[id].ms; if (Number.isFinite(ms) && (!first || ms < first[1])) first = [id, ms];
    const a = (S.aw ||= {})[id] ||= {}; a.streak = Math.max(a.streak || 0, S.streak?.[id] || 0);
  }
  if (first) count(S, first[0], 'first');
}
// [playerId, title, icon, line], the biggest one last
export function pickAwards(S, max = 6) {
  const ps = Object.values(S.players), won = new Set(), list = [], best = [...ps].sort((a, b) => b.score - a.score)[0];
  if (best?.score > 0) won.add(best.id);
  for (const [k, title, icon, line] of AWARDS) {
    if (list.length >= max - 1) break;
    const w = ps.filter(p => !won.has(p.id) && (S.aw?.[p.id]?.[k] || 0) >= (MIN[k] || 1)).sort((a, b) => S.aw[b.id][k] - S.aw[a.id][k] || b.score - a.score)[0];
    if (w) { won.add(w.id); list.push([w.id, title, icon, line(S.aw[w.id][k])]); }
  }
  if (best?.score > 0) list.push([best.id, 'Player of the night', 'crown', `${best.score.toLocaleString('en')} points, more than anyone else`]);
  return list;
}
