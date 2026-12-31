// Showdown, the phone side: votes, the hold-on challenge, the draft and every twist.
import { $, $$, esc, fmt } from './shared.js';
import { ic, avi } from './icons.js';
import { fx } from './fx.js';

let mine = {}, armed = false, end = 0, endId = 0, raf = 0, grip = null, run = null;
const buzz = p => { try { navigator.vibrate?.(p); } catch {} };
export const sdKey = (S, me) => { const d = S.sd; if (!d) return 'sd'; const p = S.players.find(x => x.id === me.pid) || {}; return ['sd', d.kind, d.step, d.id, p.team, p.out, d.beat ?? '', !!d.dark, d.step === 'hang' ? (d.alive.includes(me.pid) ? 'in' : d.alive.length) : '', S.teams.map(t => t.cap).join()].join('|'); };
// every update, also those that change nothing on screen: the timer and the watching clock
export function sdClock(S, me) {
  const d = S.sd; if (!d) return;
  if (endId !== d.id) { endId = d.id; end = d.leftMs ? Date.now() + d.leftMs : 0; mine = {}; armed = false; }
  if (run && d.step === 'run') run.light(d.light);
}
export function sdShove() { grip?.shove(); }

export function vShowdown({ S, me, send, frame, app }) {
  const d = S.sd; if (!d) return;
  const P = id => S.players.find(p => p.id === id) || { name: 'Someone' }, my = P(me.pid), tm = S.mode === 'teams', T = id => S.teams.find(t => t.id === id), mySide = tm ? my.team : me.pid;
  const lab = id => tm ? T(id)?.name || '' : P(id).name, capId = tm && T(my.team)?.cap, lead = !tm || !capId || capId === me.pid;
  const say = (k, v) => send('sd', { k, v, id: d.id });
  const st = d.step, k = d.kind;
  grip?.stop(); grip = null; if (st !== 'run') { run?.stop(); run = null; }
  const wait = (h, t = '') => `<h1 class="ptitle">${h}</h1>${t ? `<p class="muted">${t}</p>` : ''}`;
  const people = (ids, attr = 'data-v') => `<div class="sdgrid">${ids.map(id => `<button class="sdpick ${mine.v === id ? 'on' : ''}" ${attr}="${esc(id)}" ${tm && P(id).team ? `style="--tc:${T(P(id).team)?.color}"` : ''}><span class="av">${avi(P(id).av)}</span><span>${esc(P(id).name)}</span></button>`).join('')}</div>`;
  const btns = list => `<div class="sdbtns">${list.map(([v, t, s = '', c = '']) => `<button class="sdbig ${c} ${mine.v === v ? 'on' : ''}" data-v="${v}"><b>${t}</b>${s ? `<small>${s}</small>` : ''}</button>`).join('')}</div>`;
  const capWait = t => wait(`${esc(P(capId).name)} decides`, t);
  let b = '', c = 'center';
  if (st === 'intro' || st === 'cintro') b = wait('Something is coming…', 'Eyes on the TV.');
  else if (st === 'cvote') { c = ''; b = `<p class="pq">${esc(d.q)}</p>${people(S.players.filter(p => p.id !== me.pid).map(p => p.id).sort((x, y) => P(x).name.localeCompare(P(y).name)))}`; }
  else if (st === 'cres') b = d.top?.[0]?.[0] === me.pid ? wait(`They chose you!`, esc(d.title)) : wait('Look at the TV', 'The room has spoken.');
  else if (st === 'cnoms') b = d.noms.includes(me.pid) ? wait('You\'re a contender', 'Get a finger ready. Keep it on the gold grip, and don\'t let go.') : wait('Pick your favourites', 'You\'ll be able to shove the others off.');
  else if (st === 'hang') { if (d.alive.includes(me.pid)) { c = 'sdhangv'; b = '<div class="sdhang" id="sdhang"><p id="sdhmsg">Put your finger on the grip</p><i class="grip" id="sdgrip"></i></div>'; } else if (d.noms.includes(me.pid)) b = wait('You fell!', 'So close.'); else { c = ''; b = `<h1 class="ptitle">Shove someone off</h1><p class="muted">Tap a name to jolt their grip. One shove every 3 seconds.</p>${people(d.alive, 'data-shove')}`; } }
  else if (st === 'ccaps') b = d.caps.some(x => x[1] === me.pid) ? wait('You are a captain!', 'Get ready to pick your team.') : wait('Meet your captains', 'Look like someone worth picking.');
  else if (st === 'draft') { if (d.turn === my.team && lead) { c = ''; b = `<h1 class="ptitle">Pick your next player</h1>${people(d.pool)}`; } else b = my.team ? wait(`You're with ${esc(lab(my.team))}`, `${esc(P(T(d.turn)?.cap).name)} is picking.`) : wait('Will you be picked?', `${esc(P(T(d.turn)?.cap).name)} is choosing. Sell yourself!`); }
  else if (st === 'free') b = d.chooser === me.pid ? `<h1 class="ptitle">You choose your captain</h1>${btns(d.open.map(t => [t, esc(P(T(t).cap).name), esc(T(t).name)]))}` : wait(`${esc(P(d.chooser).name)} gets to choose`);
  else if (st === 'cdone') b = wait(esc(lab(my.team)), capId === me.pid ? 'You are the captain.' : `Your captain is ${esc(P(capId).name)}.`);
  else if (k === 'cut') {
    if (st === 'choose') { c = lead ? '' : 'center'; b = lead ? `<h1 class="ptitle">Who gets cut?</h1><p class="muted">One of them goes, or you do. No choice means you.</p>${people(S.players.filter(p => p.team === my.team && !p.out && p.id !== me.pid).map(p => p.id).concat(me.pid))}` : capWait('Tell them why it shouldn\'t be you.'); }
    else b = d.cuts.some(x => x[1] === me.pid) ? wait('You\'ve been cut', 'Keep answering. Be the best of the cut players in a round and you\'re back in.') : wait('Look at the TV');
  } else if (k === 'floor' && st === 'stand') { const alive = d.alive.includes(me.pid), L = ['A', 'B', 'C', 'D', 'E']; b = d.all.includes(me.pid) ? `<h1 class="ptitle">${alive ? d.dark ? 'Lights out! Last chance' : 'Pick a floor' : 'Break a floor'}</h1><p class="muted">${alive ? 'The most crowded floor falls. You can move until time runs out.' : 'You fell. Vote for one more floor to break.'}</p><div class="sdfl">${Array.from({ length: d.k }, (_, i) => `<button class="sdbig ${mine.v === i ? 'on' : ''}" data-v="${i}"><b>${L[i]}</b></button>`).join('')}</div>` : wait('Watch the TV'); }
  else if (k === 'floor' && st === 'drop') b = d.fell.includes(me.pid) ? wait('You fell!', 'You can still break floors under the others.') : d.alive.includes(me.pid) ? wait('Still standing') : wait('Look at the TV');
  else if (k === 'freeze' && st === 'run') { if (!d.all.includes(me.pid)) b = wait('Watch the TV'); else if (run) return; else { c = 'sdrunv'; b = `<div class="sdbar"><i id="sdbar"></i></div><button class="sdgo" id="sdgo"><b id="sdgot">Get ready</b><small>Hold to run. Let go to freeze.</small></button>`; } }
  else if (k === 'split' && st === 'choose') { if (mySide === d.a || mySide === d.b) b = lead ? `<h1 class="ptitle">${fmt(d.pot)} points</h1><p class="muted">Against ${esc(lab(mySide === d.a ? d.b : d.a))}. Your choice stays secret, and you can change it.</p>${btns([['share', 'Share', 'Split it if they share too', 'good'], ['snatch', 'Snatch', 'Take it all if they share', 'bad']])}` : capWait('Tell them what to do.'); else b = `<h1 class="ptitle">What will happen?</h1><p class="muted">Guess right for points.</p>${btns([[0, 'Both share'], [1, 'One snatches'], [2, 'Both snatch']])}`; }
  else if (k === 'offer' && st === 'offer') b = d.who === me.pid ? `<p class="kicker">${tm ? `Join ${esc(lab(d.rival))}` : 'Everyone else pays'}</p><div class="rankbig">${fmt(d.amts[d.i])}</div><button class="btn big full bad" id="sdtake">Take it</button><p class="muted">Or wait. ${d.i < d.amts.length - 1 ? 'The next offer is bigger, if they let you live that long.' : 'This is the last offer.'}</p>` : wait(tm && my.team === d.home ? 'Don\'t let them go!' : tm && my.team === d.rival ? 'Tempt them over!' : `Will ${esc(P(d.who).name)} take it?`, tm ? '' : 'If they do, you pay.');
  else if (k === 'vault' && st !== 'result') { const thief = mySide === d.thief, tgt = mySide === d.target;
    if (st === 'target') b = thief ? lead ? `<h1 class="ptitle">Who do you rob?</h1>${tm ? btns(d.opts.map(t => [t, esc(lab(t)), fmt(S.teamPts?.[t] || 0)])) : people(d.opts)}` : capWait('Help them pick a target.') : wait('Someone is about to be robbed');
    if (st === 'hide') b = tgt ? lead ? `<h1 class="ptitle">Hide the alarm</h1><p class="muted">Keep your phone hidden. Then tell them where it is, or lie.</p>${btns([[0, 'Vault 1'], [1, 'Vault 2'], [2, 'Vault 3']])}` : capWait('They are hiding the alarm.') : wait('The alarm is being hidden');
    if (st === 'crack') b = thief ? lead ? `<h1 class="ptitle">Open a vault</h1><p class="muted">Question them first. One tap opens it.</p>${btns([[0, 'Vault 1'], [1, 'Vault 2'], [2, 'Vault 3']])}` : capWait('Who do you believe?') : tgt ? wait('Now talk', 'Tell them where the alarm is. The truth is optional.') : wait('Do you believe them?'); }
  else if (k === 'pact' && st === 'choose') { c = ''; b = `<h1 class="ptitle">Shake hands with…</h1><p class="muted">You both score only if they pick you too.</p>${people(S.players.filter(p => p.id !== me.pid && (!tm || p.team !== my.team)).map(p => p.id))}`; }
  else if (k === 'allin' && st === 'choose') { const sc = tm ? S.teamPts?.[my.team] || 0 : my.score; b = lead ? `<h1 class="ptitle">Bet on the last round</h1><p class="muted">Top half wins the bet. Bottom half loses it.</p>${btns([0, 10, 25, 50].map(x => [x, x ? x + '%' : 'Nothing', x ? fmt(Math.round(sc * x / 1000) * 10) + ' points' : 'Play it safe', x === 50 ? 'bad' : '']))}` : capWait('Tell them how brave to be.'); }
  else if (st === 'result') { const g = (d.gains || []).filter(x => x[0] === mySide).reduce((s, x) => s + x[1], 0); b = d.gains ? g ? `<div class="rpts">${g > 0 ? '+' : '−'}${fmt(Math.abs(g))}</div><p class="muted">${tm ? `for ${esc(lab(mySide))}` : ''}</p>` : wait('Nothing for you this time') : wait('Look at the TV'); }
  else b = wait('Look at the TV');
  app.innerHTML = frame(`${end ? '<div class="sdtime"><i id="sdtime"></i></div>' : ''}<section class="pbody ${c}">${b}</section>`, 'sdphone');
  cancelAnimationFrame(raf); const tick = () => { const e = $('#sdtime'); if (!e) return; const l = Math.max(0, end - Date.now()); e.style.transform = `scaleX(${Math.min(1, l / (d.dur * 1000 || 1))})`; e.classList.toggle('hurry', l < 5000); if (l) raf = requestAnimationFrame(tick); }; tick();
  $$('[data-v]').forEach(x => x.onclick = () => { const v = /^\d+$/.test(x.dataset.v) ? +x.dataset.v : x.dataset.v; mine.v = v; $$('[data-v]').forEach(y => y.classList.toggle('on', y === x)); buzz(25); say('v', v); });
  $$('[data-shove]').forEach(x => x.onclick = () => { if (Date.now() - (mine.sh || 0) < 3000) return; mine.sh = Date.now(); say('shove', x.dataset.shove); buzz(40); x.classList.add('on'); setTimeout(() => x.classList.remove('on'), 3000); });
  const tk = $('#sdtake'); if (tk) { if (armed) tk.textContent = 'Tap again to betray them'; tk.onclick = () => { if (!armed) { armed = true; tk.textContent = 'Tap again to betray them'; buzz(60); return; } tk.disabled = true; say('v', 'take'); }; }
  if ($('#sdhang')) grip = hold($('#sdhang'), $('#sdgrip'), $('#sdhmsg'), () => say('fall'));
  if ($('#sdgo')) { run = runner(S.players.length, (kk, v) => say(kk, v)); run.light(d.light); }
}

// Keep a finger on a grip that drifts, speeds up and shrinks. Lifting, or slipping off it, is a fall.
function hold(box, dot, msg, fell) {
  let t0 = Date.now(), px = 0, py = 0, down = false, off = 0, dead = false, x = .5, y = .5, vx = .1, vy = .07, last = performance.now(), id = null, jolt = 0, f = 0;
  const die = () => { if (dead) return; dead = true; buzz([80, 40, 200]); msg.textContent = 'You fell!'; dot.classList.add('gone'); fell(); };
  box.onpointerdown = e => { e.preventDefault(); if (id != null) return; id = e.pointerId; try { box.setPointerCapture(id); } catch {} down = true; px = e.clientX; py = e.clientY; };
  box.onpointermove = e => { if (e.pointerId === id) { px = e.clientX; py = e.clientY; } };
  box.onpointerup = box.onpointercancel = e => { if (e.pointerId !== id) return; id = null; down = false; };
  box.oncontextmenu = e => e.preventDefault();
  const step = n => {
    if (dead || !box.isConnected) return; const dt = Math.min(.05, (n - last) / 1000); last = n; const s = (Date.now() - t0) / 1000, R = box.getBoundingClientRect(), on = s > 5, r = Math.max(30, 62 - Math.max(0, s - 5) * .6), sp = on ? .7 + (s - 5) * .05 : 0;
    x += vx * sp * dt * 2; y += vy * sp * dt * 2; if (on && Math.random() < dt * (.6 + s * .03)) { const a = Math.random() * 7; vx = Math.cos(a) * .16; vy = Math.sin(a) * .12; }
    if (jolt > 0) { jolt -= dt; x += Math.sin(n / 18) * .009; y += Math.cos(n / 23) * .007; }
    if (x < .15 || x > .85) { vx = Math.abs(vx) * (x < .5 ? 1 : -1); x = Math.max(.15, Math.min(.85, x)); } if (y < .15 || y > .85) { vy = Math.abs(vy) * (y < .5 ? 1 : -1); y = Math.max(.15, Math.min(.85, y)); }
    dot.style.width = dot.style.height = r * 2 + 'px'; dot.style.transform = `translate(${x * R.width - r}px,${y * R.height - r}px)`;
    const good = down && Math.hypot(px - R.left - x * R.width, py - R.top - y * R.height) < r + 14; dot.classList.toggle('held', good);
    if (!on) msg.textContent = good ? `Hold it. Starts in ${Math.ceil(5 - s)}` : `Finger on the grip! ${Math.ceil(5 - s)}`;
    else { msg.textContent = good ? `${Math.floor(s - 5)}s` : 'Get back on it!'; off = good ? 0 : off + dt; if (off > (s < 8 ? 1.5 : .45)) return die(); }
    f = requestAnimationFrame(step);
  };
  f = requestAnimationFrame(step);
  return { shove() { jolt = .7; buzz([30, 30, 30]); }, stop() { dead = true; cancelAnimationFrame(f); } };
}

// Hold to run, let go to freeze. The phone judges itself: when the clock starts to wake it counts the 0.8 s locally,
// so a slow connection never gets anyone caught unfairly.
function runner(n, tell) {
  let l = 'ready', holding = false, pos = 0, dead = false, sent = 0, last = performance.now(), redAt = 0, f = 0;
  const btn = $('#sdgo'), txt = $('#sdgot'), bar = $('#sdbar'), gap = Math.max(400, n * 40);
  const paint = () => { btn.className = 'sdgo ' + (dead ? 'dead' : pos >= 1 ? 'safe' : l) + (holding ? ' down' : ''); txt.textContent = dead ? 'Caught!' : pos >= 1 ? 'You made it!' : { ready: 'Get ready', go: 'Run!', turn: 'Stop!', red: 'Freeze!' }[l]; };
  const caught = () => { if (dead || pos >= 1) return; dead = true; tell('caught'); buzz([100, 50, 250]); fx.sound('out'); paint(); };
  btn.onpointerdown = e => { e.preventDefault(); try { btn.setPointerCapture(e.pointerId); } catch {} holding = true; if (l === 'red') caught(); paint(); };
  btn.onpointerup = btn.onpointercancel = btn.onlostpointercapture = () => { holding = false; paint(); }; btn.oncontextmenu = e => e.preventDefault();
  const step = t => { if (!btn.isConnected) return; const dt = Math.min(.05, (t - last) / 1000); last = t;
    if (l === 'turn' && Date.now() >= redAt) { l = 'red'; redAt = Date.now() + 300; paint(); }
    if (l === 'red' && holding && Date.now() > redAt) caught();
    if (!dead && pos < 1 && holding && (l === 'go' || l === 'turn')) { pos = Math.min(1, pos + dt / 14); bar.style.transform = `scaleX(${pos})`; if (pos >= 1) { tell('pos', 1); buzz([40, 40, 40]); fx.burst(); paint(); } else if (Date.now() - sent > gap) { sent = Date.now(); tell('pos', Math.round(pos * 100) / 100); } }
    f = requestAnimationFrame(step); };
  f = requestAnimationFrame(step);
  return { light(x) { if (x === l || (l === 'red' && x === 'turn')) return; l = x; if (x === 'turn') redAt = Date.now() + 800; if (x === 'red') redAt = Date.now() + 300; if (x === 'go') buzz(20); paint(); }, stop() { cancelAnimationFrame(f); } };
}
