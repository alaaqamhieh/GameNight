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
    if (q.length < 2 || !list.length) { box.innerHTML = ''; box.hidden = true; if (bar) bar.hidden = true; return; }
    const hits = list.filter(s => toks.every(t => s.key.split(' ').some(w => w.startsWith(t)) || s.key.includes(t)))
      .sort((a, b) => (fold(b.title).startsWith(q) - fold(a.title).startsWith(q)) || a.title.localeCompare(b.title)).slice(0, 12);
    box.hidden = !hits.length; if (bar) bar.hidden = box.hidden;
    box.innerHTML = hits.map(s => `<button type="button" class="sgopt" data-song="${esc(s.title)}"><b>${esc(s.title)}</b><small>${esc(s.artist)}</small></button>`).join('');
    fit();
  };
  // the list sits right under the box you type in, and is only as tall as the space above the keyboard,
  // so you can scroll it with the keyboard still open
  const fit = () => {
    if (box.hidden) return;
    const vv = window.visualViewport, bottom = vv ? vv.offsetTop + vv.height : innerHeight, top = box.getBoundingClientRect().top;
    box.style.maxHeight = Math.max(120, bottom - top - 12) + 'px';
  };
  // a tap picks a song; a drag only scrolls the list, and touching the list never closes the keyboard
  let start = null;
  const bar = document.getElementById('sgbar');
  const hideKeys = () => { input.blur(); setTimeout(fit, 350); };
  bar?.querySelector('#sghide')?.addEventListener('pointerdown', e => { e.preventDefault(); hideKeys(); });
  // starting to scroll the list puts the keyboard away, so the whole list has room
  box.addEventListener('touchmove', () => { if (document.activeElement === input) hideKeys(); }, { passive: true });
  box.addEventListener('pointerdown', e => { start = { x: e.clientX, y: e.clientY, t: e.target.closest('[data-song]') }; if (e.pointerType === 'mouse') e.preventDefault(); });
  box.addEventListener('pointerup', e => { const s = start; start = null; if (!s?.t || Math.hypot(e.clientX - s.x, e.clientY - s.y) > 10) return; e.preventDefault(); box.hidden = true; box.innerHTML = ''; onPick(s.t.dataset.song); });
  box.addEventListener('pointercancel', () => { start = null; });
  box.addEventListener('scroll', () => { start = null; }, { passive: true });
  box.addEventListener('click', e => e.preventDefault());
  // while typing, the song screen tucks its other bits away and brings the box to the top, above the keyboard
  const screen = input.closest('.pbody');
  const up = () => { screen?.classList.add('sgtyping'); setTimeout(() => { input.scrollIntoView({ block: 'start', behavior: 'smooth' }); fit(); }, 280); };
  input.addEventListener('focus', () => { up(); show(); });
  input.addEventListener('input', show);
  // when the keyboard goes away the list stays open; tap the box again to type more
  input.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== input && box.hidden) screen?.classList.remove('sgtyping'); fit(); }, 350));
  window.visualViewport?.addEventListener('resize', fit);
  return { clear: () => { box.innerHTML = ''; box.hidden = true; if (bar) bar.hidden = true; } };
}
