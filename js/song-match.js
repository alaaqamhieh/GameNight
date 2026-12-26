// Guess the Song: does an Apple track really match one of our songs? Used by the game and by tools/songs/verify.mjs.
// The title must be the song's title, every word of the artist's name must appear, and karaoke, cover,
// "inspired by", reprise, remix and similar versions never count. A live version counts only if nothing better is found.
export const songFold = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/\s*[([].*?[)\]]/g, '').replace(/\s+-\s+.*$/, '').replace(/\b(feat|ft)\b.*$/, '').replace(/[^a-z0-9\u0600-\u06ff]+/g, ' ').trim();
const plain = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9\u0600-\u06ff]+/g, ' ').trim();
export const songArtistWords = a => songFold(String(a).replace(/\(.*?\)/g, ' ').replace(/\b(ft|feat)\b.*$/i, '').replace(/\bcast\b/gi, '')).split(' ').filter(w => (w.length > 2 || /^[a-z0-9]{2}$/.test(w)) && !['the', 'and'].includes(w));
const BAD = /karaoke|tribute|instrumental|lullab|made famous|in the style of|\bcover(s|ed)?\b|piano version|on piano|music box|8-bit|workout|inspired by|reprise|remix|sped up|slowed|acoustic|a cappella|medley|\bdemo\b|originally performed|\bkids\b|kidz bop/i;
const MEH = /\blive\b|\bedit\b|\bversion\b|\bmix\b/i;
// score a track for a song: -1 means no match, higher is better
export function songScore(t, q, alts = []) {
  if (!t?.previewUrl) return -1;
  const all = `${t.trackName} ${t.collectionName} ${t.artistName}`;
  if (BAD.test(all)) return -1;
  const titles = [...q.names, ...alts].map(songFold).filter(Boolean);
  if (!titles.includes(songFold(t.trackName))) return -1;
  const aw = songArtistWords(q.artist), hay = ` ${plain(`${t.artistName} ${t.collectionName}`)} `;
  if (aw.length && !aw.every(w => hay.includes(` ${w} `))) return -1;
  // our artist only featured on someone else's track ("Song (feat. Fairuz)" by another artist) is not the original
  const inArtist = ` ${plain(t.artistName)} `;
  if (aw.length && !aw.every(w => inArtist.includes(` ${w} `)) && aw.some(w => ` ${plain(t.trackName)} `.includes(` ${w} `))) return -1;
  return 10 - (MEH.test(t.trackName) ? 3 : 0) - (MEH.test(t.collectionName) ? 2 : 0) - (/soundtrack|motion picture/i.test(t.collectionName) ? 0 : 0);
}
export const bestTrack = (results, q, alts = []) => (results || []).map(t => [songScore(t, q, alts), t]).filter(([s]) => s >= 0).sort((a, b) => b[0] - a[0])[0]?.[1] || null;
