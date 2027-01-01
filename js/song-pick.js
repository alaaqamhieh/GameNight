// Guess the Song on the phone: the whole list of songs is on the screen, and typing narrows it down.
// The list mixes the round's songs with many other well-known ones, so it never gives the answer away.
import { $, esc, normAr } from './shared.js';

let cat = null, loading = null;
const fold = s => normAr(String(s || '').toLowerCase()).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/['’]/g, '').replace(/[^a-z0-9\u0600-\u06ff]+/g, ' ').trim();

function load() {
  if (cat) return Promise.resolve(cat);
  return loading ||= import('./content.js').then(m => {
    const seen = new Set(), out = [];
    const add = (title, artist, alts = []) => { const k = fold(title) + '|' + fold(artist); if (!title || seen.has(k)) return; seen.add(k); out.push({ title, artist, key: fold([title, artist, ...alts].join(' ')) }); };
    m.SONGS.forEach(([t, a]) => { const names = String(t).split(/\s+\/\s+/); add(names[0], a, [...names.slice(1), ...(m.SONG_ALT[names[0]] || [])]); });
    (m.SONG_DECOYS || []).forEach(([t, a]) => add(t, a));
    return (cat = out);
  });
}

// own: songs added by the host for this game night, they ride along with the question
export function songPick(box, own, text, onPick) {
  let list = [];
  const show = () => {
    if (!list.length) return;
    const q = fold(text()), toks = q.split(' ').filter(Boolean);
    const hits = list.filter(s => toks.every(t => s.key.includes(t)));
    if (q) hits.sort((a, b) => fold(b.title).startsWith(q) - fold(a.title).startsWith(q)); // the list is already A to Z
    box.innerHTML = hits.map(s => `<button type="button" class="sgopt" data-song="${esc(s.title)}"><b>${esc(s.title)}</b><small>${esc(s.artist)}</small></button>`).join('') || '<p class="sgnone">No song in the list matches. You can still press Guess.</p>';
    box.scrollTop = 0;
    const n = $('#sgcount'); if (n) n.textContent = q ? `${hits.length} ${hits.length === 1 ? 'song' : 'songs'}, tap yours` : `Type or scroll: ${list.length} songs`;
  };
  load().then(c => {
    list = c.slice();
    (own || []).forEach(([t, a]) => { const names = String(t).split(/\s+\/\s+/); if (!list.some(x => fold(x.title) === fold(names[0]))) list.push({ title: names[0], artist: a || '', key: fold([t, a].join(' ')) }); });
    list.sort((a, b) => fold(a.title).localeCompare(fold(b.title))); show();
  });
  box.addEventListener('click', e => { const b = e.target.closest('[data-song]'); if (b) onPick(b.dataset.song); });
  return { show };
}
