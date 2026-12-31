// Showdown, the phone side: votes, the hold-on challenge, the draft and every twist.
import { $, $$, esc, fmt } from './shared.js';
import { ic, avi } from './icons.js';
import { fx } from './fx.js';
import { tag } from './faker.js';
import { view as bzView, play as bzPlay } from './blitz.js';

let reactAt = 0, mine = {}, armed = false, end = 0, endId = 0, raf = 0, grip = null, run = null;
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
  if (k === 'blitz' && ['bgo', 'bq', 'bres'].includes(st)) {
    const add = d.add?.[mySide];
    app.innerHTML = frame(`<section class="pbody bzphone center" id="bzroot" style="--bz:${d.m.hue}"><h1 class="ptitle">${esc(st === 'bres' ? d.res.big : d.m.say)}</h1>${st === 'bq' ? `<div class="bzbar"><i style="animation-duration:${d.m.s}s;animation-delay:${-Math.max(0, d.m.s + .9 - (end - Date.now()) / 1000)}s"></i></div>${d.acted.includes(me.pid) ? '<p class="muted">Got it</p>' : bzView(d.m)}` : st === 'bres' ? `<div class="rpts">+${add || 0}</div>${tm ? `<p class="muted">for ${esc(lab(mySide))}</p>` : ''}` : '<p class="muted">Get ready</p>'}</section>`, 'sdphone');
    if (st === 'bq' && !d.acted.includes(me.pid)) bzPlay($('#bzroot'), d.m, () => (end - Date.now()) / 1000 - .9, v => say('v', v), buzz); else if (st === 'bgo') buzz(30);
    return;
  }
  if (st === 'intro' || st === 'cintro' || st === 'bintro') b = wait('Something is coming…', 'Eyes on the TV.');
  else if (st === 'cvote') { c = ''; b = `<p class="pq">${esc(d.q)}</p>${people(S.players.filter(p => p.id !== me.pid).map(p => p.id).sort((x, y) => P(x).name.localeCompare(P(y).name)))}`; }
  else if (st === 'cres') b = d.top?.[0]?.[0] === me.pid ? wait(`They chose you!`, esc(d.title)) : wait('Look at the TV', 'The room has spoken.');
  else if (st === 'cnoms') b = d.noms.includes(me.pid) ? wait('You\'re a contender', 'You\'ll be roped and dragged toward the pit. Tap as fast as you can to stay out of it.') : wait('Pick your favourites', 'You\'ll be able to pull the others in.');
  else if (st === 'hang') { if (d.alive.includes(me.pid)) { c = 'sdhangv'; b = '<div class="sdtug" id="sdtug"><i id="sdtugf"></i><b id="sdtugb">Get ready</b><small id="sdtugs">One finger. Tap as fast as you can.</small></div>'; } else if (d.noms.includes(me.pid)) b = wait('Into the pit!', 'So close.'); else { c = ''; b = `<h1 class="ptitle">Pull someone in</h1><p class="muted">Tap a name to yank their rope. One pull every 3 seconds.</p>${people(d.alive, 'data-shove')}`; } }
  else if (st === 'ccaps') b = d.caps.some(x => x[1] === me.pid) ? wait('You are a captain!', 'Get ready to pick your team.') : wait('Meet your captains', 'Look like someone worth picking.');
  else if (st === 'draft') { if (d.turn === my.team && lead) { c = ''; b = `<h1 class="ptitle">Pick your next player</h1>${people(d.pool)}`; } else b = my.team ? wait(`You're with ${esc(lab(my.team))}`, `${esc(P(T(d.turn)?.cap).name)} is picking.`) : wait('Will you be picked?', `${esc(P(T(d.turn)?.cap).name)} is choosing. Sell yourself!`); }
  else if (st === 'free') b = d.chooser === me.pid ? `<h1 class="ptitle">You choose your captain</h1>${btns(d.open.map(t => [t, esc(P(T(t).cap).name), esc(T(t).name)]))}` : wait(`${esc(P(d.chooser).name)} gets to choose`);
  else if (st === 'cdone') b = capId === me.pid ? `${wait(esc(lab(my.team)), 'You are the captain. Give your team a better name?')}<button class="btn full" data-tname>${ic('pencil')}Name your team</button>` : wait(esc(lab(my.team)), `Your captain is ${esc(P(capId).name)}.`);
  else if (k === 'cut') {
    if (st === 'choose') { c = lead ? '' : 'center'; b = lead ? `<h1 class="ptitle">Who gets cut?</h1><p class="muted">One of them goes, or you do. No choice means you.</p>${people(S.players.filter(p => p.team === my.team && !p.out && p.id !== me.pid).map(p => p.id).concat(me.pid))}` : capWait('Tell them why it shouldn\'t be you.'); }
    else b = d.cuts.some(x => x[1] === me.pid) ? wait('You\'ve been cut', 'Keep answering. Be the best of the cut players in a round and you\'re back in.') : wait('Look at the TV');
  } else if (k === 'floor' && st === 'stand') { const alive = d.alive.includes(me.pid), L = ['A', 'B', 'C', 'D', 'E']; b = d.all.includes(me.pid) ? `<h1 class="ptitle">${alive ? d.dark ? 'Lights out! Last chance' : 'Pick a floor' : 'Break a floor'}</h1><p class="muted">${alive ? 'The most crowded floor falls. You can move until time runs out.' : 'You fell. Vote for one more floor to break.'}</p><div class="sdfl">${Array.from({ length: d.k }, (_, i) => `<button class="sdbig ${mine.v === i ? 'on' : ''}" data-v="${i}"><b>${L[i]}</b></button>`).join('')}</div>` : wait('Watch the TV'); }
  else if (k === 'rise' && st !== 'result') { const f = d.crew.includes(me.pid);
    if (st === 'rcrew') b = f ? wait('You are The Fallen', 'You\'re back, on a new team. Time for revenge.') : wait('They\'re back', 'Everyone who was knocked out is now one team.');
    else if (st === 'rget') b = wait('Thumbs ready', 'Tap as fast as you can when it starts.');
    else { c = 'sdhangv'; b = '<div class="sdtug" id="sdtap"><b id="sdtapn">Tap!</b><small>As fast as you can</small></div>'; } }
  else if (k === 'faker' && st !== 'result') { const f = d.fk === tag(me.pid + d.salt);
    if (st === 'fq') b = `<p class="kicker">Keep this hidden</p><h1 class="ptitle">${f ? 'You are the Faker' : esc(d.q)}</h1><p class="muted">${f ? 'Everyone else has a question. Bluff!' : 'Think of your answer now.'} When the TV says so: ${esc(d.how.toLowerCase())}.</p>`;
    else if (st === 'fgo') b = wait('Look up!', `${esc(d.how)}.`);
    else if (st === 'fshow') b = wait('Hold it there', 'Look around the room.');
    else { c = ''; b = `<h1 class="ptitle">Who is the Faker?</h1>${f ? '<p class="muted">Blame someone else.</p>' : '<p class="muted">You can change your vote.</p>'}${people(S.players.filter(p => p.id !== me.pid).map(p => p.id).sort((x, y) => P(x).name.localeCompare(P(y).name)))}`; } }
  else if (k === 'circle' && st === 'choose') b = `<h1 class="ptitle">In or out?</h1><p class="muted">Room for ${d.lim}. If more step in, everyone inside loses.</p>${btns([[1, 'Step in', 'Win points if there\'s room', 'bad'], [0, 'Stay out', 'Safe, no points', 'good']])}`;
  else if (k === 'fuse' && st === 'champ') { c = lead ? '' : 'center'; b = lead ? `<h1 class="ptitle">Send your champion</h1><p class="muted">Steady hands and no fear. If they hold too long, they're knocked out.</p>${people(S.players.filter(p => p.team === my.team && !p.out).map(p => p.id))}` : capWait('Volunteer, or point at someone.'); }
  else if (k === 'fuse' && st === 'fuse') { const inn = d.champs.includes(me.pid); if (inn && !d.drops.includes(me.pid)) { c = 'sdrunv'; b = '<button class="sdgo go" id="sdnerve"><b id="sdnt">Press and hold</b><small id="sdns">Let go before it blows. Last to let go wins.</small></button>'; } else b = inn ? wait('You let go', 'Now hope the others hold too long.') : wait('Watch the fuse', tm ? 'Shout at your champion.' : ''); }
  else if (k === 'floor' && st === 'drop') b = d.fell.includes(me.pid) ? wait('You fell!', 'You can still break floors under the others.') : d.alive.includes(me.pid) ? wait('Still standing') : wait('Look at the TV');
  else if (k === 'freeze' && st === 'run') { if (!d.all.includes(me.pid)) b = wait('Watch the TV'); else if (run) return; else { c = 'sdrunv'; b = `<div class="sdbar"><i id="sdbar"></i></div><button class="sdgo" id="sdgo"><b id="sdgot">Get ready</b><small>Hold to run. Let go to freeze.</small></button>`; } }
  else if (k === 'split' && st === 'choose') { if (mySide === d.a || mySide === d.b) b = lead ? `<h1 class="ptitle">${fmt(d.pot)} points</h1><p class="muted">Against ${esc(lab(mySide === d.a ? d.b : d.a))}. Your choice stays secret, and you can change it.</p>${btns([['share', 'Share', 'Split it if they share too', 'good'], ['snatch', 'Snatch', 'Take it all if they share', 'bad']])}` : capWait('Tell them what to do.'); else b = `<h1 class="ptitle">What will happen?</h1><p class="muted">Guess right for points.</p>${btns([[0, 'Both share'], [1, 'One snatches'], [2, 'Both snatch']])}`; }
  else if (k === 'offer' && st === 'offer') b = d.who === me.pid ? `<p class="kicker">${tm ? `Join ${esc(lab(d.rival))}` : 'Everyone else pays'}</p><div class="rankbig">${fmt(d.amts[d.i])}</div><button class="btn big full bad" id="sdtake">Take it</button><p class="muted">Or wait. ${d.i < d.amts.length - 1 ? 'The next offer is bigger, if they let you live that long.' : 'This is the last offer.'}</p>` : wait(tm && my.team === d.home ? 'Don\'t let them go!' : tm && my.team === d.rival ? 'Tempt them over!' : `Will ${esc(P(d.who).name)} take it?`, tm ? 'Put the pressure on. The TV shows what the room says.' : 'If they do, you pay.') + btns([['go', 'Take it!', '', 'bad'], ['stay', 'Don\'t do it!', '', 'good']]);
  else if (k === 'vault' && st !== 'result') { const thief = mySide === d.thief, tgt = mySide === d.target;
    if (st === 'target') b = thief ? lead ? `<h1 class="ptitle">Who do you rob?</h1>${tm ? btns(d.opts.map(t => [t, esc(lab(t)), fmt(S.teamPts?.[t] || 0)])) : people(d.opts)}` : capWait('Help them pick a target.') : wait('Someone is about to be robbed');
    if (st === 'hide') b = tgt ? lead ? `<h1 class="ptitle">Hide the alarm</h1><p class="muted">Keep your phone hidden. Then tell them where it is, or lie.</p>${btns([[0, 'Vault 1'], [1, 'Vault 2'], [2, 'Vault 3']])}` : capWait('They are hiding the alarm.') : wait('The alarm is being hidden');
    if (st === 'crack') b = thief ? lead ? `<h1 class="ptitle">Open a vault</h1><p class="muted">Question them first. One tap opens it.</p>${btns([[0, 'Vault 1'], [1, 'Vault 2'], [2, 'Vault 3']])}` : capWait('Who do you believe? Tap, and your captain sees it on the TV.') + btns([[0, 'Vault 1'], [1, 'Vault 2'], [2, 'Vault 3']]) : tgt ? wait('Now talk', 'Tell them where the alarm is. The truth is optional.') : wait('Do you believe them?'); }
  else if (k === 'pact' && st === 'choose') { c = ''; b = `<h1 class="ptitle">Shake hands with…</h1><p class="muted">You both score only if they pick you too.</p>${people(S.players.filter(p => p.id !== me.pid && (!tm || p.team !== my.team)).map(p => p.id))}`; }
  else if (k === 'allin' && st === 'choose') { const sc = tm ? S.teamPts?.[my.team] || 0 : my.score; b = lead ? `<h1 class="ptitle">Bet on the last round</h1><p class="muted">Top half wins the bet. Bottom half loses it.</p>${btns([0, 10, 25, 50].map(x => [x, x ? x + '%' : 'Nothing', x ? fmt(Math.round(sc * x / 1000) * 10) + ' points' : 'Play it safe', x === 50 ? 'bad' : '']))}` : capWait('Tell them how brave to be.'); }
  else if (st === 'result') { const g = (d.gains || []).filter(x => x[0] === mySide).reduce((s, x) => s + x[1], 0); b = d.gains ? g ? `<div class="rpts">${g > 0 ? '+' : '−'}${fmt(Math.abs(g))}</div><p class="muted">${tm ? `for ${esc(lab(mySide))}` : ''}</p>` : wait('Nothing for you this time') : wait('Look at the TV'); }
  else b = wait('Look at the TV');
  // people who are only watching can throw reactions at the TV
  const watching = !/data-v=|data-shove=|sdtake|sdgo|sdtug|sdtap/.test(b) && !['cvote', 'draft', 'free', 'fq', 'fgo'].includes(st);
  if (watching) b += `<div class="sdreact">${['flame', 'heart', 'party-popper', 'drama'].map((x, i) => `<button data-react="${i}" aria-label="Send ${['fire', 'love', 'cheers', 'drama'][i]} to the TV">${ic(x)}</button>`).join('')}</div>`;
  app.innerHTML = frame(`${end ? '<div class="sdtime"><i id="sdtime"></i></div>' : ''}<section class="pbody ${c}">${b}</section>`, 'sdphone');
  cancelAnimationFrame(raf); const tick = () => { const e = $('#sdtime'); if (!e) return; const l = Math.max(0, end - Date.now()); e.style.transform = `scaleX(${Math.min(1, l / (d.dur * 1000 || 1))})`; e.classList.toggle('hurry', l < 5000); if (l) raf = requestAnimationFrame(tick); }; tick();
  $$('[data-v]').forEach(x => x.onclick = () => { const v = /^\d+$/.test(x.dataset.v) ? +x.dataset.v : x.dataset.v; mine.v = v; $$('[data-v]').forEach(y => y.classList.toggle('on', y === x)); buzz(25); say('v', v); });
  $$('[data-shove]').forEach(x => x.onclick = () => { if (Date.now() - (mine.sh || 0) < 3000) return; mine.sh = Date.now(); say('shove', x.dataset.shove); buzz(40); x.classList.add('on'); setTimeout(() => x.classList.remove('on'), 3000); });
  $$('[data-react]').forEach(x => x.onclick = () => { if (Date.now() - reactAt < 2500) return; reactAt = Date.now(); say('react', +x.dataset.react); buzz(20); const bar = x.parentElement; bar.classList.add('rest'); x.classList.add('sent'); setTimeout(() => { bar.classList.remove('rest'); x.classList.remove('sent'); }, 2500); });
  const nv = $('#sdnerve'); if (nv) { let on = false, gone = false; const go = () => { if (gone) return; gone = true; on = false; nv.className = 'sdgo'; $('#sdnt').textContent = 'You let go'; $('#sdns').textContent = 'Now hope the others hold too long.'; buzz([30, 30, 30]); say('drop'); };
    nv.onpointerdown = e => { e.preventDefault(); if (gone) return; try { nv.setPointerCapture(e.pointerId); } catch {} on = true; nv.classList.add('turn'); $('#sdnt').textContent = 'Hold…'; buzz(30); };
    nv.onpointerup = nv.onpointercancel = nv.onlostpointercapture = () => on && go(); nv.oncontextmenu = e => e.preventDefault();
    setTimeout(() => { if (nv.isConnected && !on) go(); }, 6000); const hb = setInterval(() => { if (!nv.isConnected) return clearInterval(hb); if (on) buzz(25); }, 900); }
  const tk = $('#sdtake'); if (tk) { if (armed) tk.textContent = 'Tap again to betray them'; tk.onclick = () => { if (!armed) { armed = true; tk.textContent = 'Tap again to betray them'; buzz(60); return; } tk.disabled = true; say('v', 'take'); }; }
  if ($('#sdtap')) tapper(() => (end - Date.now()) / 1000, v => say('tap', v));
  if ($('#sdtug')) grip = tug(d.noms.length, () => d.dur - (end - Date.now()) / 1000, (kk, v) => say(kk, v));
  if ($('#sdgo')) { run = runner(S.players.length, (kk, v) => say(kk, v)); run.light(d.light); }
}

// Counts taps on the phone and reports the total now and then, plus once just before time runs out
function tapper(left, tell) {
  const box = $('#sdtap'), big = $('#sdtapn'); let n = 0, last = 0, sent = 0;
  box.onpointerdown = e => { e.preventDefault(); const t = Date.now(); if (t - last < 70 || left() <= 0) return; last = t; n++; big.textContent = n; box.classList.add('hit'); setTimeout(() => box.classList.remove('hit'), 60); };
  box.oncontextmenu = e => e.preventDefault();
  const iv = setInterval(() => { if (!box.isConnected) return clearInterval(iv); if (n !== sent && (left() > 1.6 || left() < .8)) { sent = n; tell(n); } }, 700);
}

// Dragged toward the pit: every tap pulls you back, and the rope pulls harder every second. One finger at a time and at
// most 10 taps a second count, so drumming with both hands is no help. The phone works it out itself and only reports in.
function tug(n, clock, tell) {
  const box = $('#sdtug'), fill = $('#sdtugf'), big = $('#sdtugb'), small = $('#sdtugs'), gap = n > 12 ? 2000 : 900;
  let pos = clock() > 6 ? .5 : 1, dead = false, id = null, lastTap = 0, sent = 0, last = performance.now(), yank = 0, yankAt = 0, f = 0;
  box.onpointerdown = e => { e.preventDefault(); const t = Date.now(); if (dead || id != null || t - lastTap < 100 || clock() < 4) return; id = e.pointerId; lastTap = t; pos = Math.min(1, pos + .022); box.classList.add('hit'); setTimeout(() => box.classList.remove('hit'), 60); };
  window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  function up(e) { if (e.pointerId === id) id = null; if (!box.isConnected) { window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); } }
  box.oncontextmenu = e => e.preventDefault();
  const step = t => {
    if (dead || !box.isConnected) return; const dt = Math.min(1, (t - last) / 1000), s = clock() - 4; last = t;
    if (s < 0) big.textContent = Math.ceil(-s); else {
      pos -= dt * .022 * (3 + s * .3); if (yank > 0) { const y = Math.min(yank, dt * .15); yank -= y; pos -= y; }
      big.textContent = 'Tap!'; small.textContent = yank > 0 ? 'Someone is pulling your rope!' : pos < .35 ? 'You\'re at the edge!' : 'The rope pulls harder every second';
    }
    fill.style.transform = `scaleY(${Math.max(0, pos)})`; box.classList.toggle('low', pos < .35);
    if (Date.now() - sent > gap && s > 0) { sent = Date.now(); tell('pos', Math.round(pos * 100) / 100); }
    if (pos <= 0) { dead = true; big.textContent = 'Into the pit!'; small.textContent = ''; buzz([80, 40, 200]); fx.sound('out'); return tell('fall'); }
    f = requestAnimationFrame(step);
  };
  f = requestAnimationFrame(step);
  return { shove() { if (Date.now() - yankAt < 700) return; yankAt = Date.now(); yank += .05; buzz([30, 30, 30]); }, stop() { dead = true; cancelAnimationFrame(f); } };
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
