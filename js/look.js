// "Your character" on the phone: tap a part to change it. The look is a short code, "body.eyes.top.ink", sent only to the TV.
import { $$, AVATARS } from './shared.js';
import { ic } from './icons.js';
import { buddy, LOOK_N, lookOf } from './juice.js';

const PARTS = ['Body', 'Eyes', 'Hat', 'Colour'], rnd = n => Math.floor(Math.random() * n);
export const randomLook = () => LOOK_N.map(rnd).join('.');
// draws the editor into box. st = {look, av}; onChange runs after every tap; tint gives the team's colour, if any
export function mountLook(box, st, { tint = () => null, onChange = () => {} } = {}) {
  st.look ||= randomLook(); st.av ||= AVATARS[rnd(AVATARS.length)];
  const draw = pop => {
    const team = tint();
    box.innerHTML = `<div class="lkbox"><div class="lkstage ${pop ? 'pop' : ''}">${buddy({ id: 'me', ...st, tint: team }, 'happy')}</div>
      <div class="lkparts">${PARTS.map((n, i) => i === 3 && team ? '' : `<button type="button" data-lk="${i}">${n}</button>`).join('')}<button type="button" data-lk="av">Badge</button><button type="button" data-lk="rnd" class="lkr ${team ? 'one' : ''}">${ic('shuffle')}Random</button></div>${team ? '<p class="muted small">You wear your team\'s colour.</p>' : ''}</div>`;
    $$('[data-lk]', box).forEach(b => b.onclick = () => {
      const k = b.dataset.lk, L = lookOf(st);
      if (k === 'rnd') { st.look = randomLook(); st.av = AVATARS[rnd(AVATARS.length)]; }
      else if (k === 'av') st.av = AVATARS[(AVATARS.indexOf(st.av) + 1) % AVATARS.length];
      else { L[k] = (L[k] + 1) % LOOK_N[k]; st.look = L.join('.'); }
      draw(true); navigator.vibrate?.(8); onChange();
    });
  };
  draw();
}
