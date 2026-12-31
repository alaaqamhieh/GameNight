// "Your character" on the phone: tap one of the cast. The first to take a character keeps it, so a room of 20 stays easy to tell apart.
import { $, $$, esc } from './shared.js';
import { ic } from './icons.js';
import { CAST, CAST_N, CAST_BOX, castNo, castArt } from './cast.js';
import { buddy } from './juice.js';

export const randomCast = (no = []) => { const free = CAST.map((_, i) => 'c' + i).filter(k => !no.includes(k)); return free.length ? free[Math.floor(Math.random() * free.length)] : 'c' + Math.floor(Math.random() * CAST_N); };
// draws the picker into box. st = {av}; taken() lists the ones other people have; onChange runs after a tap.
// Returns a function that refreshes what's taken without redrawing the rest.
export function mountLook(box, st, { id = 'me', tint = () => null, taken = () => [], onChange = () => {} } = {}) {
  if (castNo(st.av) < 0) st.av = randomCast(taken());
  box.innerHTML = `<div class="lkbox"><div class="lkstage"></div><div class="lkname"><b></b><small></small></div>
    <div class="lkgrid">${CAST.map(([n], i) => `<button type="button" data-lk="c${i}" aria-label="${esc(n)}"><svg viewBox="${CAST_BOX}" aria-hidden="true">${castArt(i, tint() || '#f3ead7')}</svg></button>`).join('')}</div>
    <button type="button" class="lkr" data-lkr>${ic('shuffle')}Surprise me</button></div>`;
  const show = pop => { const c = CAST[castNo(st.av)], s = $('.lkstage', box); s.innerHTML = buddy({ id, ...st, tint: tint() }, 'happy'); if (pop) { s.classList.remove('pop'); void s.offsetWidth; s.classList.add('pop'); } $('.lkname b', box).textContent = c[0]; $('.lkname small', box).textContent = c[1]; sync(); };
  const sync = () => { const t = taken(), full = t.length >= CAST_N; $$('[data-lk]', box).forEach(b => { b.classList.toggle('on', b.dataset.lk === st.av); b.disabled = !full && b.dataset.lk !== st.av && t.includes(b.dataset.lk); }); };
  const set = av => { st.av = av; show(true); navigator.vibrate?.(8); onChange(); };
  $$('[data-lk]', box).forEach(b => b.onclick = () => set(b.dataset.lk));
  $('[data-lkr]', box).onclick = () => set(randomCast([st.av, ...taken()]));
  show();
  return av => { if (av && av !== st.av) { st.av = av; show(true); } else sync(); };
}
