// Guess the Song on the phone: as you type part of a title or an artist, matching songs drop down to tap.
// The list mixes the round's songs with many other well-known ones, so it never gives the answer away.
import { $, esc } from './shared.js';

let cat = null, loading = null;
const fold = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9\u0600-\u06ff]+/g, ' ').trim();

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

// own songs added by the host for this game night ride along with the question
export function songPick(input, box, own, onPick) {
  let list = [];
  load().then(c => { list = c.slice(); (own || []).forEach(([t, a]) => { const names = String(t).split(/\s+\/\s+/); if (!list.some(x => fold(x.title) === fold(names[0]))) list.push({ title: names[0], artist: a || '', key: fold([t, a].join(' ')) }); }); });
  const show = () => {
    const q = fold(input.value), toks = q.split(' ').filter(Boolean);
    if (q.length < 2 || !list.length) { box.innerHTML = ''; box.hidden = true; return; }
    const hits = list.filter(s => toks.every(t => s.key.split(' ').some(w => w.startsWith(t)) || s.key.includes(t)))
      .sort((a, b) => (fold(b.title).startsWith(q) - fold(a.title).startsWith(q)) || a.title.localeCompare(b.title)).slice(0, 7);
    box.hidden = !hits.length;
    box.innerHTML = hits.map(s => `<button type="button" class="sgopt" data-song="${esc(s.title)}"><b>${esc(s.title)}</b><small>${esc(s.artist)}</small></button>`).join('');
    box.querySelectorAll('[data-song]').forEach(b => b.onpointerdown = e => { e.preventDefault(); box.hidden = true; box.innerHTML = ''; onPick(b.dataset.song); });
  };
  input.addEventListener('input', show);
  input.addEventListener('focus', show);
  return { clear: () => { box.innerHTML = ''; box.hidden = true; } };
}
