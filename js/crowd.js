// The crowd: while people wait, their phones can throw emojis, funny lines and their own words onto the TV.
// It goes only from the phone to the TV (never out to the other phones), and taps are gathered up and sent together.
import { $, $$, esc } from './shared.js';
import { ic } from './icons.js';
import { buddy } from './juice.js';
import { fx } from './fx.js';

export const EMO = ['👏', '😂', '🔥', '😱', '💀', '😭', '🤡', '👑', '🧿', '🍗', '🫵', '🕺'];
export const LINES = ['Yalla, hurry up!', 'My teta plays better', 'Skill issue', 'I was ROBBED', 'Rigged!', 'We are cooking', 'Wallah I knew that', 'Sorry, eh', 'Khalas, go home', 'Main character energy', 'Who invited this guy?', 'Haram!', 'Too easy', 'Send help', 'Emotional damage', 'Shawarma break?', 'Say that to my face', 'Not the slipper!', 'Delete the app', 'Aura +1000', 'Aura -1000', 'I blame my captain', 'Put some respect on my name', 'This is my villain era'];
const MAX = 44;

// ---------- phone ----------
let dock = null, send = null, gapMs = 1500, sentAt = 0, buf = {}, timer = 0, typing = true;
function flush() {
  clearTimeout(timer); timer = 0; const e = Object.entries(buf); if (!e.length) return;
  const wait = sentAt + gapMs - Date.now(); if (wait > 0) { timer = setTimeout(flush, wait); return; }
  sentAt = Date.now(); buf = {}; send({ e: e.map(([i, n]) => [+i, Math.min(9, n)]).slice(0, 4) });
}
function talk(x) { const wait = Math.max(0, sentAt + gapMs - Date.now()); sentAt = Date.now() + wait; setTimeout(() => send(x), wait); closeSheet(); }
const closeSheet = () => document.getElementById('crowdsheet')?.remove();
function openSheet() {
  closeSheet(); const el = document.createElement('div'); el.className = 'modal crowdsheet'; el.id = 'crowdsheet'; const some = [...LINES.keys()].sort(() => Math.random() - .5).slice(0, 8);
  el.innerHTML = `<form class="nmbox"><h2>Say it on the TV</h2>${typing ? `<div class="crrow"><input id="crin" maxlength="${MAX}" placeholder="Type something funny" autocomplete="off" enterkeyhint="send" aria-label="Your message"><button class="btn">Send</button></div>` : '<p class="muted small">Typing opens after the answer. Pick one for now.</p>'}<div class="crlines">${some.map(i => `<button type="button" data-crl="${i}">${esc(LINES[i])}</button>`).join('')}</div><button type="button" class="linkbtn">Close</button></form>`;
  document.body.append(el); el.onclick = e => { if (e.target === el || e.target.closest('.linkbtn')) closeSheet(); };
  $$('[data-crl]', el).forEach(b => b.onclick = () => talk({ l: +b.dataset.crl }));
  el.firstChild.onsubmit = e => { e.preventDefault(); const x = $('#crin')?.value.trim(); if (x) talk({ x: x.slice(0, MAX) }); };
}
// on: show the bar. type: may people write their own words now (not while a question is open, or they'd give it away)
export function crowdDock(on, { type = true, people = 1, onSend } = {}) {
  send = onSend || send; gapMs = people > 10 ? 2200 : 1200; if (typing !== type) { typing = type; closeSheet(); }
  document.body.classList.toggle('has-dock', on);
  if (!on) { dock?.remove(); dock = null; closeSheet(); return; }
  if (dock?.isConnected) return;
  dock = document.createElement('div'); dock.className = 'crdock';
  dock.innerHTML = `<div class="cremo">${EMO.map((x, i) => `<button data-cr="${i}" aria-label="Send ${x} to the TV">${x}</button>`).join('')}</div><button class="crsay">${ic('message-circle')}Say</button>`;
  document.body.append(dock);
  $$('[data-cr]', dock).forEach(b => b.onclick = () => { const i = b.dataset.cr; buf[i] = (buf[i] || 0) + 1; navigator.vibrate?.(8); const f = document.createElement('i'); f.textContent = EMO[i]; f.style.left = `${b.getBoundingClientRect().left + 8}px`; f.className = 'crfly'; document.body.append(f); setTimeout(() => f.remove(), 800); if (!timer) timer = setTimeout(flush, 350); });
  $('.crsay', dock).onclick = openSheet;
}

// ---------- TV ----------
const last = {}, lanes = [0, 0, 0, 0]; let heat = 0, heatAt = 0, roarAt = 0;
const layer = () => { let b = document.getElementById('crowdair'); if (!b) { b = document.createElement('div'); b.id = 'crowdair'; b.setAttribute('aria-hidden', 'true'); document.body.append(b); } return b; };
export const crowdClear = () => document.getElementById('crowdair')?.remove();
// returns how many reactions counted, for the "Loudest in the room" award
export function crowdTV(p, m, { type = true } = {}) {
  const t = Date.now(); if (t - (last[p.id] || 0) < 700) return 0; last[p.id] = t; const box = layer();
  if (Array.isArray(m.e)) {
    let k = 0; for (const [i, n] of m.e.slice(0, 4)) { const x = EMO[i]; if (!x) continue; for (let j = 0; j < Math.min(9, Math.max(1, +n || 1)); j++) { k++; if (box.childElementCount > 70) continue;
      const e = document.createElement('span'); e.className = 'crem'; e.textContent = x; e.style.cssText = `left:${3 + Math.random() * 92}%;--d:${Math.random() * .7}s;--x:${Math.random() * 120 - 60}px;--s:${.8 + Math.random() * .7}`; box.append(e); setTimeout(() => e.remove(), 4000); } }
    if (m.e.some(([i]) => +i === 0)) fx.sound('cheer', Math.min(9, k));
    heat = heat * Math.exp(-(t - heatAt) / 4000) + k; heatAt = t;
    if (heat > 45 && t - roarAt > 25000) { roarAt = t; const e = document.createElement('div'); e.className = 'crroar'; e.textContent = 'THE CROWD GOES WILD!'; box.append(e); fx.sound('cheer', 9); setTimeout(() => e.remove(), 2600); }
    return k;
  }
  const text = LINES[m.l] ?? (type && typeof m.x === 'string' ? m.x.replace(/\s+/g, ' ').trim().slice(0, MAX) : ''); if (!text) return 0;
  const free = lanes.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0])[0][1]; if (lanes[free] > t + 2500) return 0; lanes[free] = t + 4600;
  const e = document.createElement('div'); e.className = 'crsaid'; e.style.setProperty('--l', free); e.innerHTML = `${buddy(p, 'happy')}<div><small>${esc(p.name)}</small><b>${esc(text)}</b></div>`; box.append(e); fx.sound('pop'); setTimeout(() => e.remove(), 4700);
  return 1;
}
