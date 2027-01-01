// Showdown, the phone side: votes, the hold-on challenge, the draft and every twist.
import { POWERS } from './powers.js';
import { CAPGAMES, capHTML, capPlay } from './capgames.js';
import { $, $$, esc, fmt } from './shared.js';
import { ic, avi } from './icons.js';
import { fx } from './fx.js';
import { tapMeter, meterHTML } from './taps.js';
import { tag, CROSS } from './faker.js';
import { stepsList } from './twist-steps.js';
import { view as bzView, play as bzPlay, mine as bzMine } from './blitz.js';

let reactAt = 0, mine = {}, armed = false, end = 0, endId = 0, raf = 0, grip = null, run = null;
const buzz = p => { try { navigator.vibrate?.(p); } catch {} };
export const sdKey = (S, me) => { const d = S.sd; if (!d) return 'sd'; const p = S.players.find(x => x.id === me.pid) || {}; return ['sd', d.kind, d.step, d.id, p.team, p.out, d.beat ?? '', !!d.dark, d.step === 'hang' ? (d.noms.includes(me.pid) ? d.fin.includes(me.pid) ? 'fin' : 'in' : d.fin.length) : '', S.teams.map(t => t.cap).join()].join('|'); };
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
    app.innerHTML = frame(`<section class="pbody bzphone center" id="bzroot" style="--bz:${d.m.hue}"><h1 class="ptitle">${esc(st === 'bres' ? bzMine(d.m, d.res, me.pid)[0] : d.m.say)}</h1>${st === 'bres' ? `<p class="bzmine">${esc(bzMine(d.m, d.res, me.pid)[1])}</p>` : ''}${st === 'bq' ? `<div class="bzbar"><i style="animation-duration:${d.m.s}s;animation-delay:${-Math.max(0, d.m.s + .9 - (end - Date.now()) / 1000)}s"></i></div>${d.acted.includes(me.pid) ? '<p class="muted">Locked in. Watch the TV.</p>' : bzView(d.m)}` : st === 'bres' ? `<div class="rpts">+${add || 0}</div>${tm ? `<p class="muted">for ${esc(lab(mySide))}</p>` : ''}` : `<p class="bzmine">${esc(d.m.tip || 'Get ready')}</p>`}</section>`, 'sdphone');
    if (st === 'bq' && !d.acted.includes(me.pid)) bzPlay($('#bzroot'), d.m, () => (end - Date.now()) / 1000 - .9, v => say('v', v), buzz); else if (st === 'bgo') buzz(30);
    return;
  }
  if (st === 'intro' && d.c) { c = '';
    const role = k === 'vault' ? mySide === d.thief ? `You are the robber${tm ? 's' : ''}!` : mySide === d.target ? 'You are being robbed. Get ready to bluff!' : 'You watch, and guess how it ends for points.' : ['cut', 'allin', 'fuse'].includes(k) && tm && capId ? lead ? 'You are the captain. You decide for your team.' : `${esc(P(capId).name)} decides for your team. Speak up!` : '';
    b = `<h1 class="ptitle">How it works</h1>${role ? `<p class="twrole">${role}</p>` : ''}${stepsList(k, Object.fromEntries(Object.entries(d.c).map(([x, v]) => [x, typeof v === 'string' ? esc(v) : v])))}`; }
  else if (st === 'intro' || st === 'cintro' || st === 'bintro') b = wait('Something is coming…', 'Eyes on the TV.');
  else if (k === 'path') { const out = my.out, back = 'In the next game, one right answer or a finish in the top half puts you back in.';
    if (st === 'pwhich') b = out ? wait('You\'re knocked out', 'But not finished. Watch the TV to see how you get back.') : wait('How do they get back?', 'Watch the TV.');
    else if (st === 'pfight') b = out ? wait('Fight back!', `${back} You return to ${esc(lab(my.team))}.`) : wait('They\'re fighting back', 'Cheer for your teammate.');
    else if (st === 'pask') b = mySide === d.rival && !out ? lead ? `<h1 class="ptitle">Who do you want?</h1><p class="muted">They can switch to your team, or turn you down.</p>${people(d.cand)}` : capWait('Tell them who to take.') : d.cand.includes(me.pid) ? wait('You might get an offer', `${esc(lab(d.rival))} are choosing someone.`) : wait('An offer is coming', `${esc(lab(d.rival))} are choosing someone.`);
    else if (st === 'pans') b = d.who === me.pid ? `<h1 class="ptitle">${esc(lab(d.rival))} want you!</h1>${btns([['switch', 'Switch teams', `You're back in right now, for ${esc(lab(d.rival))}`], ['stay', 'Stay loyal', `Fight your way back to ${esc(lab(my.team))}`]])}` : wait('Switch or stay?', `${esc(P(d.who).name)} is deciding. Say what you think!`);
    else b = d.who === me.pid ? d.took ? wait('You\'re back in!', `You now play for ${esc(lab(d.rival))}.`) : wait('Loyal!', back) : out ? wait('Fight back!', back) : wait(`${esc(P(d.who).name)} ${d.took ? 'switched sides!' : 'stayed loyal!'}`); }
  else if (k === 'power') { const c = POWERS[d.card], mineW = mySide === d.w;
    if (st === 'pw') b = mineW ? lead ? `<h1 class="ptitle">Pick a power card</h1><p class="muted">It changes the next game.</p>${btns(d.cards.map(x => [x, POWERS[x].name, POWERS[x].how]))}` : capWait('Tell them which card to play.') : wait('Uh oh', `${esc(lab(d.w))} is picking a power card.`);
    else if (st === 'pwt') b = mineW ? lead ? `<h1 class="ptitle">${c.name}: on who?</h1>${btns(d.rivals.map(t => [t, esc(lab(t))]))}` : capWait('Who deserves it?') : wait('Beg for mercy', 'They are choosing who to hit.');
    else b = d.who.includes(me.pid) ? d.card === 'bench' ? wait('You\'re knocked out!', 'But not finished. You\'ll see how you get back in a moment.') : wait('You\'ve been traded!', `You now play for ${esc(lab(mySide))}.`) : wait(c.name, esc(c.done(lab(d.w), d.to ? lab(d.to) : ''))); }
  else if (st === 'cvote') { c = ''; b = `<p class="pq">${esc(d.q)}</p>${people(S.players.filter(p => p.id !== me.pid).map(p => p.id).sort((x, y) => P(x).name.localeCompare(P(y).name)))}`; }
  else if (st === 'cres') b = d.top?.[0]?.[0] === me.pid ? wait(`They chose you!`, esc(d.title)) : wait('Look at the TV', 'The room has spoken.');
  else if (st === 'cnoms') b = d.noms.includes(me.pid) ? wait(CAPGAMES[d.cg].name, CAPGAMES[d.cg].how) : wait('Pick your favourites', 'You\'ll be able to trip the others.');
  else if (st === 'hang') { if (d.fin.includes(me.pid)) b = wait('You made it!', 'You are a captain.'); else if (d.noms.includes(me.pid)) { c = 'sdhangv'; b = capHTML(d.cg); } else { c = ''; b = `<h1 class="ptitle">Trip someone</h1><p class="muted">Tap a name to slow them down. One trip every 3 seconds.</p>${people(d.noms.filter(x => !d.fin.includes(x)), 'data-shove')}`; } }
  else if (st === 'ccaps') b = d.caps.some(x => x[1] === me.pid) ? wait('You are a captain!', 'Get ready to pick your team.') : wait('Meet your captains', 'Look like someone worth picking.');
  else if (st === 'draft') { if (d.turn === my.team && lead) { c = ''; b = `<h1 class="ptitle">Pick your next player</h1>${people(d.pool)}`; } else b = my.team ? wait(`You're with ${esc(lab(my.team))}`, `${esc(P(T(d.turn)?.cap).name)} is picking.`) : wait('Will you be picked?', `${esc(P(T(d.turn)?.cap).name)} is choosing. Sell yourself!`); }
  else if (st === 'free') b = d.chooser === me.pid ? `<h1 class="ptitle">You choose your captain</h1>${btns(d.open.map(t => [t, esc(P(T(t).cap).name), esc(T(t).name)]))}` : wait(`${esc(P(d.chooser).name)} gets to choose`);
  else if (st === 'cdone') b = capId === me.pid ? `${wait(esc(lab(my.team)), 'You are the captain. Give your team a better name?')}<button class="btn full" data-tname>${ic('pencil')}Name your team</button>` : wait(esc(lab(my.team)), `Your captain is ${esc(P(capId).name)}.`);
  else if (st === 'still' && k !== 'cut') b = P(me.pid).out ? wait('You\'re knocked out!', 'Be the best of the knocked-out players in a round and you\'re back in.') : wait('You\'re still in', 'Look at the TV.');
  else if (k === 'cut') {
    if (st === 'choose') { c = lead ? '' : 'center'; b = lead ? `<h1 class="ptitle">Who gets cut?</h1><p class="muted">One of them goes, or you do. No choice means you.</p>${people(S.players.filter(p => p.team === my.team && !p.out && p.id !== me.pid).map(p => p.id).concat(me.pid))}` : capWait('Tell them why it shouldn\'t be you.'); }
    else b = d.cuts.some(x => x[1] === me.pid) ? wait('You\'re knocked out!', 'But not finished. You\'ll see how you get back in a moment.') : wait('Look at the TV');
  } else if (k === 'floor' && st === 'stand') { const alive = d.alive.includes(me.pid), L = ['A', 'B', 'C', 'D', 'E']; b = alive ? `<h1 class="ptitle">${d.dark ? 'Lights out! Last chance' : d.ties ? 'A tie! Pick again' : 'Pick a floor'}</h1><p class="muted">Only the most crowded floor falls. You can move until time runs out.</p><div class="sdfl">${Array.from({ length: d.k }, (_, i) => `<button class="sdbig ${mine.v === i ? 'on' : ''}" data-v="${i}"><b>${L[i]}</b></button>`).join('')}</div>` : wait(d.all.includes(me.pid) ? 'You fell' : 'Watch the TV'); }
  else if (k === 'rise' && st !== 'result') { const f = d.crew.includes(me.pid);
    if (st === 'rcrew') b = f ? wait('You are The Fallen', 'You\'re back, on a new team. Time for revenge.') : wait('They\'re back', 'The knocked-out players are now one team.');
    else if (st === 'rget') b = wait('Thumbs ready', 'Tap as fast as you can when it starts.');
    else { c = 'sdhangv'; b = '<div class="sdtug" id="sdtap"><b id="sdtapn">Tap!</b><small>As fast as you can</small></div>' + meterHTML; } }
  else if (k === 'faker' && st !== 'result') { const f = d.fk === tag(me.pid + d.salt);
    if (st === 'fq') b = `<p class="kicker">Keep this hidden</p><h1 class="ptitle">${f ? 'You are the Faker' : esc(d.q)}</h1><p class="muted">${f ? 'Everyone else has a question. Bluff!' : 'Think of your answer now.'} When the TV says so: ${esc(d.how.toLowerCase())}.</p>`;
    else if (st === 'fgo') b = wait('Look up!', `${esc(d.how)}.`);
    else if (st === 'fshow') b = wait('Hold it there', 'Look around the room.');
    else { c = ''; b = `<h1 class="ptitle">Who is the Faker?</h1>${f ? '<p class="muted">Blame someone else.</p>' : '<p class="muted">You can change your vote.</p>'}${people(S.players.filter(p => p.id !== me.pid).map(p => p.id).sort((x, y) => P(x).name.localeCompare(P(y).name)))}`; } }
  else if (k === 'circle' && st === 'choose') b = `<h1 class="ptitle">In or out?</h1><p class="muted">Room for ${d.lim}. If more step in, everyone inside loses.</p>${btns([[1, 'Step in', 'Win points if there\'s room', 'bad'], [0, 'Stay out', 'Safe, no points', 'good']])}`;
  else if (k === 'fuse' && st === 'champ') { c = lead ? '' : 'center'; b = lead ? `<h1 class="ptitle">Send your champion</h1><p class="muted">Steady hands and no fear. If they hold too long, they're knocked out.</p>${people(S.players.filter(p => p.team === my.team && !p.out).map(p => p.id))}` : capWait('Volunteer, or point at someone.'); }
  else if (k === 'fuse' && st === 'fuse') { const inn = d.champs.includes(me.pid); if (inn && !d.drops.includes(me.pid)) { c = 'sdrunv'; b = '<button class="sdgo go" id="sdnerve"><b id="sdnt">Press and hold</b><small id="sdns">Let go before it blows. Last to let go wins.</small></button>'; } else b = inn ? wait('You let go', 'Now hope the others hold too long.') : wait('Watch the fuse', tm ? 'Shout at your champion.' : ''); }
  else if (k === 'floor' && st === 'drop') b = d.fell.includes(me.pid) ? wait('You fell!') : d.alive.includes(me.pid) ? wait(d.tie ? "It's a tie!" : 'Still standing', d.tie ? 'Nobody falls. Pick again.' : undefined) : wait('Look at the TV');
  else if (k === 'freeze' && st === 'run') { if (!d.all.includes(me.pid)) b = wait('Watch the TV'); else if (run) return; else { c = 'sdrunv'; b = `<div class="sdbar"><i id="sdbar"></i></div><button class="sdgo" id="sdgo"><b id="sdgot">Get ready</b><small>Hold to run while the clock sleeps. Let go when it wakes up.</small></button>`; } }
  else if (k === 'split' && st === 'choose') { if (mySide === d.a || mySide === d.b) b = lead ? `<h1 class="ptitle">${fmt(d.pot)} points</h1><p class="muted">Against ${esc(lab(mySide === d.a ? d.b : d.a))}. Your choice stays secret, and you can change it.</p>${btns([['share', 'Share', 'Split it if they share too', 'good'], ['snatch', 'Snatch', 'Take it all if they share', 'bad']])}` : capWait('Tell them what to do.'); else b = `<h1 class="ptitle">What will happen?</h1><p class="muted">Guess right for points.</p>${btns([[0, 'Both share'], [1, 'One snatches'], [2, 'Both snatch']])}`; }
  else if (k === 'offer' && st === 'offer') b = d.who === me.pid ? `<p class="kicker">${tm ? `Join ${esc(lab(d.rival))}` : 'Everyone else pays'}</p><div class="rankbig">${fmt(d.amts[d.i])}</div><button class="btn big full bad" id="sdtake">Take it</button><p class="muted">Or wait. ${d.i < d.amts.length - 1 ? 'The next offer is bigger, if they let you live that long.' : 'This is the last offer.'}</p>` : wait(tm && my.team === d.home ? 'Don\'t let them go!' : tm && my.team === d.rival ? 'Tempt them over!' : `Will ${esc(P(d.who).name)} take it?`, tm ? 'Put the pressure on. The TV shows what the room says.' : 'If they do, you pay.') + btns([['go', 'Take it!', '', 'bad'], ['stay', 'Don\'t do it!', '', 'good']]);
  else if (k === 'vault' && st !== 'result') { const thief = mySide === d.thief, tgt = mySide === d.target;
    const V = [[0, 'Vault 1'], [1, 'Vault 2'], [2, 'Vault 3']], said = d.claim != null ? `${esc(lab(d.target))} says the alarm is in vault ${d.claim + 1}.` : '';
    if (st === 'hide') b = tgt ? lead ? `<h1 class="ptitle">Where do you hide the alarm?</h1><p class="muted">Don't show anyone from ${esc(lab(d.thief))}.</p>${btns(V)}` : capWait('They are hiding the alarm. Peek, but don\'t tell the robbers.') : wait(thief ? 'You are about to rob them' : 'The alarm is being hidden', `${esc(lab(d.target))} is choosing a vault for it.`);
    if (st === 'claim') b = tgt ? lead ? `<h1 class="ptitle">What do you tell them?</h1><p class="muted">“The alarm is in…” Say the truth or lie. It goes up on the TV.</p>${btns(V)}` : capWait('Truth or lie? Help them decide.') : wait('Get ready', `${esc(lab(d.target))} will say where the alarm is. Will they lie?`);
    if (st === 'crack') b = thief ? lead ? `<h1 class="ptitle">Open a vault</h1><p class="muted">${said} Do you believe ${tm ? 'them' : 'that'}? One tap opens it.</p>${btns(V)}` : capWait(`${said} Which vault would you open? Your captain sees it on the TV.`) + btns(V) : tgt ? wait('Keep a straight face', 'They will ask you questions. Stick to your story.') : `<h1 class="ptitle">How will it end?</h1><p class="muted">${said} Guess right for points.</p>${btns([[0, 'They get the money', '', 'good'], [1, 'They hit the alarm', '', 'bad']])}`; }
  else if (k === 'pact' && st === 'choose') { c = ''; b = `<h1 class="ptitle">Shake hands with…</h1><p class="muted">${tm ? 'Only people from other teams are here. ' : ''}You both score only if they pick you too.</p>${tm ? S.teams.filter(t => t.id !== my.team && S.players.some(p => p.team === t.id)).map(t => `<p class="hsteam" style="--tc:${t.color}">${esc(t.name)}</p>${people(S.players.filter(p => p.team === t.id).map(p => p.id))}`).join('') : people(S.players.filter(p => p.id !== me.pid).map(p => p.id))}`; }
  else if (k === 'allin' && st === 'choose') { const sc = tm ? S.teamPts?.[my.team] || 0 : my.score; b = lead ? `<h1 class="ptitle">Bet on the last round</h1><p class="muted">Top half wins the bet. Bottom half loses it.</p>${btns([0, 10, 25, 50].map(x => [x, x ? x + '%' : 'Nothing', x ? fmt(Math.round(sc * x / 1000) * 10) + ' points' : 'Play it safe', x === 50 ? 'bad' : '']))}` : capWait('Tell them how brave to be.'); }
  else if (st === 'result') { const g = (d.gains || []).filter(x => x[0] === mySide).reduce((s, x) => s + x[1], 0); b = d.gains ? g ? `<div class="rpts">${g > 0 ? '+' : '−'}${fmt(Math.abs(g))}</div><p class="muted">${tm ? `for ${esc(lab(mySide))}` : ''}</p>` : wait('Nothing for you this time') : wait('Look at the TV'); }
  else b = wait('Look at the TV');
  app.innerHTML = frame(`${end ? '<div class="sdtime"><i id="sdtime"></i></div>' : ''}<section class="pbody ${c}">${b}</section>`, 'sdphone');
  cancelAnimationFrame(raf); const tick = () => { const e = $('#sdtime'); if (!e) return; const l = Math.max(0, end - Date.now()); e.style.transform = `scaleX(${Math.min(1, l / (d.dur * 1000 || 1))})`; e.classList.toggle('hurry', l < 5000); if (l) raf = requestAnimationFrame(tick); }; tick();
  $$('[data-v]').forEach(x => x.onclick = () => { const v = /^\d+$/.test(x.dataset.v) ? +x.dataset.v : x.dataset.v; mine.v = v; $$('[data-v]').forEach(y => y.classList.toggle('on', y === x)); buzz(25); say('v', v); });
  $$('[data-shove]').forEach(x => x.onclick = () => { if (Date.now() - (mine.sh || 0) < 3000) return; mine.sh = Date.now(); say('shove', x.dataset.shove); buzz(40); x.classList.add('on'); setTimeout(() => x.classList.remove('on'), 3000); });
  const nv = $('#sdnerve'); if (nv) { let on = false, gone = false; const go = () => { if (gone) return; gone = true; on = false; nv.className = 'sdgo'; $('#sdnt').textContent = 'You let go'; $('#sdns').textContent = 'Now hope the others hold too long.'; buzz([30, 30, 30]); say('drop'); };
    nv.onpointerdown = e => { e.preventDefault(); if (gone) return; try { nv.setPointerCapture(e.pointerId); } catch {} on = true; nv.classList.add('turn'); $('#sdnt').textContent = 'Hold…'; buzz(30); };
    nv.onpointerup = nv.onpointercancel = nv.onlostpointercapture = () => on && go(); nv.oncontextmenu = e => e.preventDefault();
    setTimeout(() => { if (nv.isConnected && !on) go(); }, 6000); const hb = setInterval(() => { if (!nv.isConnected) return clearInterval(hb); if (on) buzz(25); }, 900); }
  const tk = $('#sdtake'); if (tk) { if (armed) tk.textContent = 'Tap again to betray them'; tk.onclick = () => { if (!armed) { armed = true; tk.textContent = 'Tap again to betray them'; buzz(60); return; } tk.disabled = true; say('v', 'take'); }; }
  if ($('#sdtap')) tapper(() => (end - Date.now()) / 1000, v => say('tap', v));
  if ($('#cgbox')) grip = capPlay(d.cg, d.noms.length, () => d.dur - (end - Date.now()) / 1000, (kk, v) => say(kk, v));
  if ($('#sdgo')) { run = runner(S.players.length, (kk, v) => say(kk, v)); run.light(d.light); }
}

// Counts taps on the phone and reports the total now and then, plus once just before time runs out
function tapper(left, tell) {
  const box = $('#sdtap'), big = $('#sdtapn'); let n = 0, sent = 0, told = 0; const M = tapMeter(box, () => left() > 0);
  box.onpointerdown = e => { e.preventDefault(); if (!M.hit(e)) return; n++; big.textContent = n; box.classList.add('hit'); setTimeout(() => box.classList.remove('hit'), 60); };
  box.oncontextmenu = e => e.preventDefault();
  // over a direct link the TV hears it five times a second; otherwise now and then, and once more just before the end
  let final = false; const iv = setInterval(() => { if (!box.isConnected) return clearInterval(iv); const near = window.__direct?.(), l = left(), t = Date.now(); if (n === sent || l < -.5) return; if (near ? t - told > 190 : l > 1.6 ? t - told > 700 : l < .45 && !final && (final = true)) { sent = n; told = t; tell(n); } }, 50);
}

// Hold to run, let go to freeze. The phone judges itself: when the clock starts to wake it counts the 0.8 s locally,
// so a slow connection never gets anyone caught unfairly.
function runner(n, tell) {
  let l = 'ready', holding = false, pos = 0, dead = false, slip = 0, slipAt = 0, sent = 0, last = performance.now(), redAt = 0, f = 0;
  const btn = $('#sdgo'), txt = $('#sdgot'), bar = $('#sdbar');
  const paint = () => { btn.className = 'sdgo ' + (dead ? 'dead' : pos >= 1 ? 'safe' : l) + (holding ? ' down' : ''); txt.textContent = dead ? 'Caught! You are out' : Date.now() - slipAt < 2200 ? 'Caught! Back to the start'  : pos >= 1 ? 'You made it!' : { ready: 'Get ready', go: holding ? 'Running!' : 'HOLD to run', turn: holding ? 'LET GO!' : 'Good, stay still', red: 'Freeze!' }[l]; };
  const step2 = () => { sent = Date.now(); tell('mv', [Math.round(pos * 100) / 100, holding && (l === 'go' || l === 'turn') ? 1 : 0]); };
  const caught = () => { if (dead || pos >= 1) return;
    if (!slip) { slip = 1; slipAt = Date.now(); pos = 0; holding = false; bar.style.transform = 'scaleX(0)'; tell('slip'); buzz([80, 40, 80]); fx.sound('wrong'); paint(); setTimeout(() => btn.isConnected && paint(), 2250); return; }
    if (Date.now() - slipAt < 1500) return; dead = true; tell('caught'); buzz([100, 50, 250]); fx.sound('out'); paint(); };
  btn.onpointerdown = e => { e.preventDefault(); try { btn.setPointerCapture(e.pointerId); } catch {} if (holding) return; holding = true; if (l === 'red') caught(); else if (!dead && pos < 1) step2(); paint(); };
  btn.onpointerup = btn.onpointercancel = btn.onlostpointercapture = () => { if (!holding) return; holding = false; if (!dead && pos < 1) step2(); paint(); }; btn.oncontextmenu = e => e.preventDefault();
  const step = t => { if (!btn.isConnected) return; const dt = Math.min(.05, (t - last) / 1000); last = t;
    if (l === 'turn' && Date.now() >= redAt) { l = 'red'; redAt = Date.now() + 300; paint(); }
    if (l === 'red' && holding && Date.now() > redAt) caught();
    if (!dead && pos < 1 && holding && (l === 'go' || l === 'turn')) { pos = Math.min(1, pos + dt / CROSS); bar.style.transform = `scaleX(${pos})`; if (pos >= 1) { tell('pos', 1); buzz([40, 40, 40]); fx.burst(); paint(); } else if (Date.now() - sent > 2500) step2(); }
    f = requestAnimationFrame(step); };
  f = requestAnimationFrame(step);
  return { light(x) { if (x === l || (l === 'red' && x === 'turn')) return; l = x; if (x === 'turn') redAt = Date.now() + 800; if (x === 'red') redAt = Date.now() + 300; if (x === 'go') { buzz(20); if (holding && !dead && pos < 1) step2(); } if (x === 'turn') buzz([60, 40, 60]); paint(); }, stop() { cancelAnimationFrame(f); } };
}
