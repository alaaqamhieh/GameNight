// The game's own keyboard, used wherever a phone types an answer.
// The phone's keyboard slides over the page, resizes it and differs from phone to phone, so answer screens never open it.
// The screen is: what you need to see (.kq, the only part that scrolls), the answer line, then the keys, always in the same place.
import { $, $$, esc } from './shared.js';
import { ic } from './icons.js';

const ABC = ['qwertyuiop', 'asdfghjkl', "'zxcvbnm<"];
const NUM = ['1234567890', '-/&!?.,:', "'()+#@<"];
const ARA = ['ضصثقفغعهخحج', 'شسيبلاتنمكط', 'ذءرىةوزظد<'];
const key = k => k === '<' ? `<button type="button" class="kk wide" data-kk="back" aria-label="Delete"><span>${ic('delete')}</span></button>`
  : `<button type="button" class="kk" data-kk="${esc(k)}"><span>${esc(k.toUpperCase())}</span></button>`;
const rowsOf = set => set.map(r => `<div class="kr">${[...r].map(key).join('')}</div>`).join('');

export const fieldHTML = (label, hint = 'Tap the letters below') => `<div class="kfield empty" id="kfield" role="textbox" aria-live="polite" aria-label="${esc(label)}" data-hint="${esc(hint)}"><span id="ktext" dir="auto"></span><i class="gibcaret"></i></div>`;
// layout: 'text' or 'number'. ar: offer Arabic letters. digits: offer numbers and signs.
export function padHTML({ layout = 'text', enter = 'Lock in', ar = false, digits = true } = {}) {
  if (layout === 'number') return `<div class="kpad num" id="kpad">${[...'123'].map(key).join('')}${key('<')}${[...'456789'].map(key).join('')}${key('.')}${key('0')}${key('000')}<button type="button" class="kk go" data-kk="enter"><span>${esc(enter)}</span></button></div>`;
  return `<div class="kpad" id="kpad"><div class="krows" id="krows">${rowsOf(ABC)}</div><div class="kr">
    ${digits ? '<button type="button" class="kk alt" data-kk="num" aria-label="Numbers and signs"><span>123</span></button>' : ''}${ar ? '<button type="button" class="kk alt" data-kk="ar" aria-label="Arabic letters"><span>ع</span></button>' : ''}
    <button type="button" class="kk space" data-kk=" " aria-label="Space"><span>space</span></button><button type="button" class="kk go" data-kk="enter"><span>${esc(enter)}</span></button></div></div>`;
}

// store: an object whose .v keeps the text, so a redraw of the screen never loses it.
// allow(ch) may refuse a character. Returns { value, clear() }.
export function wireKeys(store, { max = 60, allow = () => true, onInput, onEnter, show } = {}) {
  const pad = $('#kpad'); if (!pad) return null;
  store.v ||= '';
  const number = pad.classList.contains('num');
  const shown = () => { if (!number) return store.v; const [a, b] = store.v.split('.'); return a.replace(/\B(?=(\d{3})+$)/g, ',') + (b != null ? '.' + b : ''); };
  const draw = show || (() => { const t = $('#ktext'), f = $('#kfield'); if (!t) return; t.textContent = shown(); f.classList.toggle('empty', !store.v); f.scrollLeft = f.scrollWidth; });
  const set = v => { store.v = v; draw(); onInput?.(v); };
  const api = { get value() { return store.v; }, clear: () => set('') };
  let layer = 'abc';
  const setLayer = l => { layer = layer === l ? 'abc' : l; $('#krows').innerHTML = rowsOf({ abc: ABC, num: NUM, ar: ARA }[layer]); $$('[data-kk="num"],[data-kk="ar"]', pad).forEach(b => { b.firstChild.textContent = b.dataset.kk === layer ? 'ABC' : b.dataset.kk === 'num' ? '123' : 'ع'; }); };
  const press = k => {
    if (k === 'num' || k === 'ar') return setLayer(k);
    if (k === 'back') return store.v && set([...store.v].slice(0, -1).join(''));
    if (k === 'enter') return onEnter?.(store.v.trim());
    if (number && (k === '.' ? store.v.includes('.') : !/^\d+$/.test(k))) return;
    if (store.v.length + k.length > max || (k === ' ' && (!store.v || store.v.endsWith(' '))) || !allow(k)) return;
    set(store.v + k);
  };
  // letters count the moment the finger lands, so two quick thumbs never lose one; holding Delete keeps deleting
  let hold = 0; const letGo = () => { clearTimeout(hold); hold = 0; };
  pad.addEventListener('pointerdown', e => {
    const b = e.target.closest('[data-kk]'); if (!b || e.button) return; e.preventDefault();
    const k = b.dataset.kk; if (k === 'enter') return; // Enter waits for the finger to lift, so the next screen is not tapped by accident
    b.classList.add('down'); setTimeout(() => b.classList.remove('down'), 110); navigator.vibrate?.(8);
    letGo(); press(k);
    if (k === 'back') { const more = () => { if (!pad.isConnected) return; press('back'); hold = setTimeout(more, 70); }; hold = setTimeout(more, 420); }
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => pad.addEventListener(ev, letGo));
  pad.addEventListener('contextmenu', e => e.preventDefault());
  // a click without a finger comes from a screen reader or a switch
  pad.addEventListener('click', e => { const b = e.target.closest('[data-kk]'); if (b && (b.dataset.kk === 'enter' || e.detail === 0)) press(b.dataset.kk); });
  // laptops and tablets with real keys
  const onKey = e => {
    if (!pad.isConnected) return removeEventListener('keydown', onKey);
    if (e.metaKey || e.ctrlKey || e.altKey || e.target.closest?.('input,textarea')) return;
    const k = e.key === 'Enter' ? 'enter' : e.key === 'Backspace' ? 'back' : [...e.key].length === 1 ? e.key : ''; if (!k) return;
    e.preventDefault(); press(k);
  };
  addEventListener('keydown', onKey);
  draw(); return api;
}
export function wobble(el) { el?.animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], { duration: 240 }); }

// The few boxes that still use the phone's own keyboard (your name, a team name, a message for the TV) open in a sheet.
// Keep that sheet inside the part of the screen the keyboard leaves free.
export function fitSheets() {
  const vv = window.visualViewport; if (!vv) return;
  const fit = () => { const on = document.activeElement?.matches?.('input,textarea') && vv.scale < 1.05, r = document.documentElement.style; if (on) { r.setProperty('--vvt', vv.offsetTop + 'px'); r.setProperty('--vvh', vv.height + 'px'); } else { r.removeProperty('--vvt'); r.removeProperty('--vvh'); } };
  vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); addEventListener('focusout', () => setTimeout(fit, 50));
}
