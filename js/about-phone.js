// "About you" on the phone, for Who's That?: a few one-tap questions, then two truths and a lie.
// Answers are kept on the phone too, so a refresh or a new room doesn't lose them.
import { $$, esc } from './shared.js';
import { ic } from './icons.js';
import { QUIZ, STATEMENTS } from './content-whos.js';

const NQ = 6, NS = 8;
let st = null, sentOnce = false;

// the same player always gets the same picks, so a refresh doesn't reshuffle them
function seeded(seed) { let h = 2166136261; for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296; }
function pickN(n, len, rnd, skip = []) { const a = [...Array(len).keys()].filter(i => !skip.includes(i)); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n); }
const KEY = pid => 'mr-about-' + pid;
function load(me) {
  if (st?.pid === me.pid) return st;
  try { st = JSON.parse(localStorage.getItem(KEY(me.pid))); } catch { st = null; }
  if (!st || !Array.isArray(st.ids)) {
    const rnd = seeded(me.pid);
    st = { pid: me.pid, step: 0, ids: pickN(NQ, QUIZ.length, rnd).map(i => QUIZ[i][0]), st8: pickN(NS, STATEMENTS.length, rnd), qa: {}, t: [], l: null, fact: '' };
  }
  return st;
}
// a fresh set of statements every time, going through all of them before any comes back
function rotate(s) {
  const keep = s.t; let seen = [...new Set([...(s.seen || []), ...s.st8])];
  if (STATEMENTS.length - new Set([...seen, ...keep]).size < NS) seen = [...s.st8];
  s.st8 = [...keep, ...pickN(NS - (s.step === NQ ? keep.length : 0), STATEMENTS.length, Math.random, [...seen, ...keep])]; s.seen = seen;
}
const save = () => { try { localStorage.setItem(KEY(st.pid), JSON.stringify(st)); } catch {} };
const QBY = Object.fromEntries(QUIZ.map(q => [q[0], q]));
const TOTAL = NQ + 3;
const MORE = `<button class="btn full ghost" data-abt="more">${ic('shuffle')} Show me others</button>`;

export function aboutHTML(me) {
  const s = load(me), step = s.step, bar = `<div class="abt-bar"><i style="width:${Math.min(100, step / TOTAL * 100)}%"></i></div>`;
  const head = (t, sub) => `<p class="kicker">${ic('user-round')} About you · ${Math.min(step + 1, TOTAL)} of ${TOTAL}</p>${bar}<h2 class="abt-q">${t}</h2>${sub ? `<p class="muted small">${sub}</p>` : ''}`;
  let body;
  if (step < NQ) {
    const q = QBY[s.ids[step]];
    body = head(esc(q[1]), step === 0 ? "Quick taps about you. Others will try to guess it's you, so keep it secret!" : '') +
      `<div class="abt-opts">${q.slice(2).map((o, i) => `<button class="abt-opt ${s.qa[q[0]] === i ? 'on' : ''}" data-qa="${i}">${esc(o)}</button>`).join('')}</div><button class="linkbtn" data-abt="skip">Skip this one</button>`;
  } else if (step === NQ) {
    body = head('Two truths and a lie', 'Tap 2 that are TRUE about you.') +
      `<div class="abt-chips">${s.st8.map(i => `<button class="abt-chip ${s.t.includes(i) ? 'on' : ''}" data-tt="${i}">${s.t.includes(i) ? ic('check') : ''}${esc(STATEMENTS[i])}</button>`).join('')}</div>
      <button class="btn full" data-abt="next" ${s.t.length === 2 ? '' : 'disabled'}>Next</button>${MORE}`;
  } else if (step === NQ + 1) {
    body = head('Now the lie', 'Tap 1 that is NOT true about you. All true? Show me others.') +
      `<div class="abt-chips">${s.st8.filter(i => !s.t.includes(i)).map(i => `<button class="abt-chip lie ${s.l === i ? 'on' : ''}" data-lie="${i}">${esc(STATEMENTS[i])}</button>`).join('')}</div>${MORE}<button class="linkbtn" data-abt="back">Back</button>`;
  } else if (step === NQ + 2) {
    body = head('Anything else? (optional)', 'A fun fact most people here don\'t know.') +
      `<textarea id="abtfact" class="abt-fact" maxlength="140" rows="3" placeholder="I once ate 40 dumplings in one sitting">${esc(s.fact)}</textarea>
      <button class="btn full" data-abt="fact">Done</button><button class="linkbtn" data-abt="skip">Skip</button>`;
  } else {
    body = `<div class="abt-done"><span class="pgbadge">${ic('check')}</span><h2 class="abt-q">You're all set!</h2><p class="muted">Keep your answers secret. The TV will ask everyone to guess which ones are yours.</p><button class="linkbtn" data-abt="redo">Change my answers</button></div>`;
  }
  return `<section class="aboutcard">${body}</section>`;
}

export function wireAbout(box, me, send) {
  const s = load(me);
  const push = () => { save(); send('about', { about: { qa: s.qa, tt: s.t.length === 2 && s.l != null ? { t: s.t, l: s.l } : null }, fact: s.fact }); };
  const go = () => { save(); box.innerHTML = aboutHTML(me); wireAbout(box, me, send); };
  if (!sentOnce && (Object.keys(s.qa).length || s.l != null || s.fact)) { sentOnce = true; push(); }
  $$('[data-qa]', box).forEach(b => b.onclick = () => { s.qa[s.ids[s.step]] = +b.dataset.qa; s.step++; push(); go(); });
  $$('[data-tt]', box).forEach(b => b.onclick = () => { const i = +b.dataset.tt; s.t = s.t.includes(i) ? s.t.filter(x => x !== i) : s.t.length < 2 ? [...s.t, i] : [s.t[1], i]; if (s.t.includes(s.l)) s.l = null; go(); });
  $$('[data-lie]', box).forEach(b => b.onclick = () => { s.l = +b.dataset.lie; s.step++; push(); go(); });
  $$('[data-abt]', box).forEach(b => b.onclick = () => {
    const a = b.dataset.abt;
    if (a === 'skip') s.step++;
    if (a === 'next') s.step++;
    if (a === 'back') s.step--;
    if (a === 'more') { s.l = null; rotate(s); }
    if (a === 'fact') { s.fact = (box.querySelector('#abtfact')?.value || '').trim().slice(0, 140); s.step++; push(); }
    if (a === 'redo') s.step = 0;
    go();
  });
}
