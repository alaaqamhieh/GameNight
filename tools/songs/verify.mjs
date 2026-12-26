// Checks every built-in Guess the Song entry against Apple's catalogue and records the exact track to play.
// A track counts only when its title is the song's title and its artist matches, and it is not a karaoke or cover version.
// Writes js/song-ids.js (title|artist -> trackId) and tools/songs/report.md (what matched, what did not).
import fs from 'fs';
const { SONGS, SONG_ALT } = await import('../../js/content.js');
const { songCat } = await import('../../js/song-cats.js');
const fold = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/\s*[([].*?[)\]]/g, '').replace(/\s+-\s+.*$/, '').replace(/\b(feat|ft)\b.*$/, '').replace(/[^a-z0-9\u0600-\u06ff]+/g, ' ').trim();
const artistWords = a => fold(String(a).replace(/\(.*?\)/g, ' ').replace(/\b(ft|feat)\b.*$/i, '').replace(/\bcast\b/gi, '')).split(' ').filter(w => w.length > 2 || /^[a-z0-9]{2}$/.test(w));
const BAD = /karaoke|tribute|instrumental|lullab|made famous|in the style of|cover|piano version|music box|8-bit|workout/i;
const match = (t, q) => {
  if (!t?.previewUrl || BAD.test(`${t.trackName} ${t.collectionName} ${t.artistName}`)) return false;
  const titles = [...q.names, ...(SONG_ALT[q.title] || [])].map(fold).filter(Boolean);
  if (!titles.includes(fold(t.trackName))) return false;
  const aw = artistWords(q.artist), hay = fold(`${t.artistName} ${t.collectionName}`).split(' ');
  return !aw.length || aw.some(w => hay.includes(w));
};
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function search(term) {
  for (let i = 0; i < 5; i++) {
    const r = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(term)}&entity=song&limit=25&country=us`).catch(() => null);
    if (r?.ok) return (await r.json()).results || [];
    await sleep(15000 * (i + 1));
  }
  return [];
}
const ids = {}, ok = [], miss = [];
for (const [t0, artist] of SONGS) {
  const names = String(t0).split(/\s+\/\s+/).filter(Boolean), q = { title: names[0], names, artist };
  const terms = [`${q.title} ${artistWords(artist).slice(0, 2).join(' ')}`, ...(SONG_ALT[q.title] || []).filter(a => /[a-z]/i.test(a)).slice(0, 2).map(a => `${a} ${artistWords(artist)[0] || ''}`)];
  let hit = null;
  for (const term of terms) { const rs = await search(term); hit = rs.find(t => match(t, q)); await sleep(3200); if (hit) break; }
  if (hit) { ids[`${q.title}|${artist}`] = hit.trackId; ok.push(`| ${q.title} | ${artist} | ${songCat(q.title)} | ${hit.trackName} | ${hit.artistName} | ${hit.collectionName} |`); }
  else miss.push(`- ${q.title} (${artist}), ${songCat(q.title)}`);
  console.log(hit ? 'ok  ' : 'MISS', q.title, '|', artist, hit ? `-> ${hit.trackName} / ${hit.artistName}` : '');
}
fs.writeFileSync('js/song-ids.js', `// Filled in by tools/songs/verify.mjs (GitHub Action): the exact Apple Music track for each song.\nexport const SONG_IDS = ${JSON.stringify(ids, null, 0).replace(/,"/g, ',\n  "')};\n`);
fs.writeFileSync('tools/songs/report.md', `# Song check\n\n${ok.length} matched, ${miss.length} with no exact match (these are skipped in games).\n\n## No exact match\n${miss.join('\n') || 'none'}\n\n## Matched\n| Song | Artist | Kind | Apple title | Apple artist | Album |\n|---|---|---|---|---|---|\n${ok.join('\n')}\n`);
