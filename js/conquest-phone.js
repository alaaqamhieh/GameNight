// Midnight Conquest, phone side: your moves on your turn, the live map and dice the rest of the time.
import { $, $$, esc } from './shared.js';
import { ic, avi } from './icons.js';
import { fx } from './fx.js';
import { TERR, IDS, REALMS, MAP, mapSVG, attachZoom, zoomBy, focusOn, mapReady, loadMap, gestureActive, onGestureEnd } from './conquest-map.js';
import { CARD, MAX_CARDS, NEUTRAL, NEUTRAL_COLOR, ownedBy, income, stars, bestSet, attackFrom, targetsOf, reach, EVENTS, eventText, truceOf } from './conquest-rules.js';
import { diceHTML, STEP_NAME, toggleFull, howHTML, coach, banner, battleHTML, CRIES, showList, showExample, showBlitz, showGoal, die } from './conquest-host.js';
import { winnerCard, shareCard } from './conquest-card.js';

let rulesOpen = false, cheerK = -1, cheerUntil = 0, myTurnNow = false, clockT = 0, endAt = 0, pausedNow = false, myMis = null, misOpen = false, misSeen = false;
// my side's secret mission, sent privately by the TV
export function conquestMission(d) { myMis = d; }
let truceOpen = false, cryOpen = false, spyOpen = false, sheetMin = false, gameFor = '', sel = { from: null, to: null }, selFor = '', zoomSt = { vb: null }, lastTap = null, count = 0, stack = [], removing = false, showHow = false, prev = null, lastTurn = '', lastK = -1; const fxAt = {};
export function conquestClock(Q) { endAt = Date.now() + (Q?.leftMs || 0); pausedNow = !!Q?.paused; }
export function conquestKey(S, me) {
  const Q = S.cq || {};
  return ['cq', Q.duel?.k || 0, rulesOpen, JSON.stringify(S.cq?.show || null), cheerUntil > Date.now(), !!(S.cq?.rdy || {})[me], sheetMin, truceOpen, cryOpen, spyOpen, JSON.stringify(Q.cries || {}), JSON.stringify(Q.spy || null), JSON.stringify(Q.offers || []), JSON.stringify(Q.truces || []), Q.event?.id, !!Q.busy, showHow, misOpen, misSeen, myMis && JSON.stringify(myMis), Q.phase, Q.sel?.from, Q.sel?.to, (Q.log || [])[0], Q.cur, Q.round, Q.step, Q.pool, Q.last?.k, JSON.stringify(Q.arm), JSON.stringify(Q.own), JSON.stringify(Q.cards), JSON.stringify(Q.deploy), JSON.stringify(Q.placed), JSON.stringify(Q.ready), JSON.stringify(Q.pending), Q.paused, (Q.factions || []).map(f => f.out + f.members.join()).join(), me.pid].join('|');
}

// while a finger is panning or pinching the map, hold any redraw until it lifts, so the view never jumps
let heldArgs = null, heldSince = 0;
export function vConquest(args) {
  if (gestureActive() && document.querySelector('.cq-mapwrap svg') && (!heldArgs || Date.now() - heldSince < 4000)) {
    if (!heldArgs) { heldSince = Date.now(); onGestureEnd(() => { const a = heldArgs; heldArgs = null; if (a) vConquest(a); }); }
    heldArgs = args; return;
  }
  heldArgs = null;
  const { S, me, send, frame, app } = args;
  const Q = S.cq; clearInterval(clockT);
  // the map is loaded the first time this game uses it
  const mk = Q.cfg?.map || 'me';
  if (!mapReady(mk)) { app.innerHTML = frame('<section class="pbody center"><p class="muted">Unfolding the map…</p></section>'); loadMap(mk).then(() => vConquest(args)).catch(e => console.error('map', e)); return; }
  const fac = id => Q.factions.find(f => f.id === id), color = id => fac(id)?.color || NEUTRAL_COLOR;
  const mine = Q.factions.find(f => !f.out && f.members.includes(me.pid));
  const fid = mine?.id, myTurn = Q.phase === 'turn' && Q.order[Q.cur] === fid && !Q.paused;
  myTurnNow = myTurn;
  const turnKey = Q.phase + Q.round + ':' + Q.cur + ':' + Q.step;
  if (selFor !== turnKey) { selFor = turnKey; sel = { from: null, to: null }; count = 0; stack = []; removing = false; }
  const P = id => S.players.find(p => p.id === id) || { name: '?', av: '' };
  const hand = (fid && Q.cards[fid]) || [];
  const clock = Q.leftMs ? '<span class="pclock cq-pclock" id="pclock"></span>' : '';
  const tk = Q.phase === 'turn' ? Q.round + ':' + Q.cur : Q.phase;
  if (tk !== lastTurn) {
    if (lastTurn && Q.phase === 'turn') { const cf = fac(Q.order[Q.cur]); if (cf.id === fid) { banner('<b>Your turn!</b><span>Place your new armies first</span>', 'turn mine', 2400, 'turn'); fx.sound('myturn'); flashTitle(); if (navigator.vibrate) navigator.vibrate([80, 60, 80]); } else banner(`<b style="color:${cf.color}">${esc(cf.name)}'s turn</b>`, 'turn', 1800, 'turn'); }
    lastTurn = tk; showHow = Q.phase === 'intro'; misOpen = false;
  }
  const fresh = Q.last && Q.last.k !== lastK; if (fresh && lastK >= 0) { if (Q.last.cine) { const L = Q.last; banner(`<small>Battle</small><b>Watch the TV</b><span>${esc(TERR[L.from].name)} attacks ${esc(TERR[L.to].name)}</span>`, 'turn', Math.min(3200, L.cine), 'tvbattle'); setTimeout(() => banner(battleHTML(L, fac), 'dicepop p ' + (L.won ? 'won' : ''), 3400, 'dice'), Math.round(L.cine * .66)); } else if (Q.last.att !== fid) banner(battleHTML(Q.last, fac), 'dicepop p ' + (Q.last.won ? 'won' : ''), 3400, 'dice'); } if (Q.last) lastK = Q.last.k;
  const now = Date.now(), anim = {};
  if (prev) for (const id in Q.own) { if (prev.own[id] !== Q.own[id]) fxAt[id] = { k: 'cap', t: now }; else if (prev.arm[id] !== Q.arm[id]) fxAt[id] = { k: Q.arm[id] > prev.arm[id] ? 'up' : 'down', t: now }; }
  prev = { own: { ...Q.own }, arm: { ...Q.arm } };
  for (const [id, a] of Object.entries(fxAt)) { if (now - a.t < 900) anim[id] = { k: a.k, age: now - a.t }; else delete fxAt[id]; }

  // what the map highlights for me right now
  let targets = [], dim = [];
  const mineIds = fid ? ownedBy(Q, fid) : [];
  const placed = (fid && Q.placed?.[fid]) || {}, anyPlaced = Object.values(placed).some(n => n > 0);
  const isReady = Q.phase === 'deploy' && !!Q.ready?.[fid];
  const placing = !!fid && ((Q.phase === 'deploy' && !isReady) || (myTurn && Q.step === 'reinforce' && hand.length < MAX_CARDS));
  const left = Q.phase === 'deploy' ? (Q.deploy?.[fid] || 0) : Q.pool;
  stack = stack.filter(id => placed[id] > 0);
  if (myTurn && Q.step === 'attack') { if (sel.from) targets = targetsOf(Q, fid, sel.from); else targets = attackFrom(Q, fid); }
  if (myTurn && Q.step === 'fortify') { if (sel.from) targets = reach(Q, fid, sel.from); else targets = mineIds.filter(id => Q.arm[id] > 1 && reach(Q, fid, id).length); }
  if (placing) targets = removing ? mineIds.filter(id => placed[id] > 0) : (left > 0 ? mineIds : []);
  const mis = myMis && myMis.fid === fid ? myMis : null;
  if (misOpen && mis && !placing && !myTurn) targets = mis.spots || [];
  const arrow = Q.phase === 'turn' && !myTurn && Q.sel?.from && Q.sel?.to && Q.step !== 'fortify' ? { from: Q.sel.from, to: Q.sel.to, color: color(Q.order[Q.cur]) } : myTurn && sel.from && sel.to && Q.step === 'attack' ? { from: sel.from, to: sel.to, color: color(fid) } : null;
  // fog of war: you see counts on your own land and right next to it
  const seen = new Set(mineIds.flatMap(id => [id, ...TERR[id].adj]));
  const spying = !!fid && myTurn && Q.spy?.by === fid && Q.spy.round === Q.round;
  if (spying) IDS.filter(id => Q.own[id] === Q.spy.on).forEach(id => seen.add(id));
  const fog = Q.cfg?.fog && Q.phase !== 'end' && fid ? IDS.filter(id => !seen.has(id)) : Q.cfg?.fog && Q.phase !== 'end' ? IDS : null;
  const caps = {}; for (const [f, id] of Object.entries(Q.caps || {})) if (Q.own[id] === f) caps[id] = color(f);
  const map = mapSVG({ big: true, fog, caps, names: true, anim, arrow, plus: placing ? placed : null, own: Q.own, arm: Q.arm, color, focus: fid, look: Q.cfg?.look, weather: Q.phase === 'turn' && (Q.event?.id === 'sand' || Q.event?.id === 'snow') && Q.event.realm ? { kind: Q.event.id, realm: Q.event.realm } : null, sel: sel.from || (myTurn ? null : Q.sel?.from), hot: [sel.to || (!myTurn && Q.sel?.to)].filter(Boolean), targets, dim });

  let head = '', body = '';
  const placeCtl = () => `<div class="cq-btns two"><button class="btn ghost" id="cqundo" ${anyPlaced ? '' : 'disabled'}>Undo</button><button class="btn ghost ${removing ? 'on' : ''}" id="cqrem" ${anyPlaced ? '' : 'disabled'}>${removing ? 'Tap one to take back' : 'Remove'}</button></div>${!removing && left > 1 && lastTap && Q.own[lastTap] === fid ? `<div class="cq-btns"><button class="btn full ghost" data-place="${left}">Put all ${left} on ${esc(TERR[lastTap].name)}</button></div>` : ''}<div class="cq-btns"><button class="btn big full" id="cqdone2" ${left ? 'disabled' : ''}>${left ? `${left} left to place` : Q.phase === 'deploy' ? "Done, I'm ready" : 'Done placing'}</button></div>`;
  const handHTML = hand.length ? `<div class="cq-hand">${hand.map(k => `<span class="cq-card ${k}">${ic(CARD[k].icon)}<small>${CARD[k].name}</small></span>`).join('')}</div>` : '';
  const misCard = (big) => mis ? `<div class="cq-mymis ${big ? 'big' : ''}"><span class="mi">${ic(mis.ic)}</span><div><small>Your secret mission</small><b>${esc(mis.title)}</b><p>${esc(mis.text)}</p>${mis.prog ? `<p class="pg">${esc(mis.prog)}</p>` : ''}</div></div>` : '';
  const iRead = !!(Q.rdy || {})[me], readyBtn = `<button class="btn big full" id="cqrdy" ${iRead ? 'disabled' : ''}>${iRead ? 'Ready! Waiting for the others' : `${ic('check')}Ready`}</button>`;
  if (Q.phase === 'missions') {
    head = `<p class="kicker">Secret mission ${clock}</p><h2>${mis ? (misSeen ? 'Your mission' : 'Your mission is here') : 'Dealing…'}</h2><p class="muted small">Only your side can see this. Keep your phone to yourself!</p>`;
    body = mis ? (misSeen ? `${misCard(true)}<div class="cq-btns two"><button class="btn ghost" id="cqmhide">Hide it</button>${readyBtn}</div>` : `<button class="cq-mflip" id="cqmshow">${ic('target')}<b>Tap to see your secret mission</b><small>Make sure nobody is looking</small></button>`) : '<p class="center muted">Your card is on its way…</p>';
  } else if (Q.phase === 'intro') {
    const list = showList(Q.missionsOn), sh = Q.show || { i: 0 }, sc = list[Math.min(sh.i, list.length - 1)];
    head = `<p class="kicker">How to play · ${sh.i + 1} of ${list.length}</p><div class="cq-pscene"><h2>${esc(sc.t)}</h2><p>${esc(sc.s)}</p>${sc.k === 'example' ? showExample() : sc.k === 'blitz' ? showBlitz() : sc.k === 'goal' ? showGoal(Q) : ''}</div><div class="cq-sdots small">${list.map((x, k) => `<i class="cq-sdot ${k === sh.i ? 'on' : ''} ${k < sh.i || sh.done ? 'seen' : ''}"></i>`).join('')}</div><p class="muted small">Watch the TV. Your colour is <b style="color:${mine?.color || '#fff'}">${esc(mine?.name || '')}</b>.</p>`;
    body = `<button class="btn ghost full" id="cqprules">${ic('list-ordered')}${rulesOpen ? 'Hide full rules' : 'Read the full rules'}</button>${rulesOpen ? howHTML() : ''}<div class="cq-btns">${readyBtn}</div>`;
  } else if (!mine && Q.phase !== 'end') {
    head = `<h2 class="center">Watching</h2><p class="muted center small">You joined after the deal. Enjoy the show, you'll be in next game.</p>`;
  } else if (Q.phase === 'deploy') {
    head = `<p class="kicker">Opening move ${clock}</p><h2>${isReady ? 'Ready!' : left ? `Place <b>${left}</b> armies` : 'All placed'}</h2><p class="muted small">${isReady ? 'Waiting for the others…' : left ? 'Tap your territories (outlined). Each tap adds 1. Changed your mind? Undo or Remove.' : 'Happy with it? Press Done. You can still take armies back first.'}</p>`;
    if (!isReady) body = placeCtl();
  } else if (Q.phase === 'turn' && !myTurn) {
    const cf = fac(Q.order[Q.cur]);
    let upNext = 0; if (fid) { for (let i = 1; i <= Q.order.length; i++) { const f = fac(Q.order[(Q.cur + i) % Q.order.length]); if (f.out) continue; upNext++; if (f.id === fid) break; } }
    head = `<p class="kicker">Round ${Q.round}${Q.cfg.rounds ? ` of ${Q.cfg.rounds}` : ''} ${clock}</p><h2 class="cq-who" style="--fc:${cf.color}"><span class="cq-dot"></span>${esc(cf.name)} ${Q.paused ? 'paused' : 'is playing'}</h2><p class="muted small">${STEP_NAME[Q.step] || ''}${fid ? ` · your turn in ${upNext}` : ''}</p>`;
    head += `<p class="cq-coach">${coach(Q, esc(cf.name), false)}</p>`;
    const L = Q.last;
    body = (L ? `<div class="cq-battle ${fresh ? 'fresh' : ''}"><p class="small center"><b style="color:${color(L.att)}">${esc(fac(L.att)?.name || '')}</b> ${esc(TERR[L.from].name)} → ${esc(TERR[L.to].name)} <b style="color:${color(L.def)}">${esc(fac(L.def)?.name || '')}</b></p>${diceHTML(L)}<p class="cq-res small">${L.won ? `${esc(TERR[L.to].name)} captured!` : `Attacker lost ${L.al}, defender lost ${L.dl}`}</p></div>` : '')
      + `<ul class="cq-log p">${(Q.log || []).slice(0, 3).map((x, i) => `<li class="${i === 0 ? 'new' : ''}">${esc(x)}</li>`).join('')}</ul>` + handHTML;
  } else if (myTurn) {
    const inc = income(Q, fid);
    if (Q.step === 'reinforce') {
      const set = bestSet(hand), must = hand.length >= MAX_CARDS;
      head = `<p class="kicker">Your turn · ${STEP_NAME.reinforce} ${clock}</p><h2>${must ? 'Trade your cards first' : Q.pool ? `Place <b>${Q.pool}</b> armies` : 'All placed'}</h2><p class="muted small">${inc.base} for land${inc.realms.length ? ` + ${inc.realms.map(k => `${REALMS[k].bonus} ${REALMS[k].name}`).join(' + ')}` : ''}${Q.caps?.[fid] && Q.own[Q.caps[fid]] === fid ? ' + 2 capital' : ''}${Q.event?.id === 'harvest' ? ' + 2 harvest' : ''}. </p><p class="cq-coach">${must ? 'You have 5 cards, so you must trade 3 of them now for extra armies.' : Q.pool ? 'Tap your own territories (outlined) to add armies, 1 per tap. Strengthen spots next to enemies you want to attack.' : 'All placed. Press Done placing to start attacking.'}</p>`;
      body = `${handHTML}${set ? `<div class="cq-btns"><button class="btn full ${must ? '' : 'ghost'}" id="cqtrade">Trade 3 cards for +${set.value}</button></div>` : ''}${must ? '' : placeCtl()}`;
    } else if (Q.step === 'attack') {
      const a = sel.from, b = sel.to && targets.includes(sel.to) ? sel.to : null;
      head = `<p class="kicker">Your turn · Attack ${clock}</p><h2>${!a ? 'Tap where to attack from' : !b ? `From ${esc(TERR[a].name)}: tap a target` : `${esc(TERR[a].name)} → ${esc(TERR[b].name)}`}</h2><p class="cq-coach">${!a ? (targets.length ? 'Outlined territories have 2+ armies and an enemy next door. Tap one to attack from it. Or press Done attacking.' : 'None of your territories can attack (you need 2+ armies next to an enemy). Press Done attacking.') : !b ? 'Now tap an enemy territory next to it, or pick one below.' : 'Roll = one throw of the dice. Blitz = keep rolling until you win or run out. More armies than them = better odds.'}</p>`;
      const tchips = a && !b ? `<div class="cq-chips">${targets.map(t => `<button class="cq-chip" data-to="${t}" style="--fc:${color(Q.own[t])}">${esc(TERR[t].name)} <b>${Q.arm[t]}</b></button>`).join('')}</div>` : '';
      body = `${Q.last && Q.last.att === fid ? `<div class="cq-battle">${diceHTML(Q.last)}<p class="cq-res small">${Q.last.won ? 'Taken!' : `You lost ${Q.last.al}, they lost ${Q.last.dl}`}</p></div>` : ''}${tchips}
        ${b ? `<div class="cq-odds small">${Q.arm[a] - 1} attacking vs ${Q.arm[b]} defending</div>${Q.busy ? '<p class="cq-coach">Battle on the TV. Roll again when it ends.</p>' : ''}${Q.cfg?.hero !== false && Q.heroes?.[fid] === 1 ? `<div class="cq-btns"><button class="btn full cq-herob ${heroArm ? 'on' : 'ghost'}" id="cqhero">${ic('shield-check')}${heroArm ? 'Your hero joins this attack' : 'Call your hero (once per game)'}</button></div>` : ''}<div class="cq-btns two">${truceOf(Q, fid, Q.own[b]) ? `<p class="cq-warn small">${ic('handshake')} You have a truce with ${esc(fac(Q.own[b])?.name || '')}. Attacking breaks it and costs you a card.</p>` : ''}<button class="btn big" id="cqroll" ${Q.busy ? 'disabled' : ''}>Roll</button><button class="btn big" id="cqblitz" ${Q.busy ? 'disabled' : ''}>Blitz</button></div>` : ''}
        ${a ? `<div class="cq-btns"><button class="btn ghost full" id="cqclear">${ic('rotate-ccw')}Start over</button></div>` : ''}<div class="cq-btns"><button class="btn ghost full" id="cqdone">Done attacking</button></div>${handHTML}`;
    } else if (Q.step === 'move') {
      const p = Q.pending; if (count < p.min || count > p.max) count = p.max;
      head = `<p class="kicker">Your turn · Move in ${clock}</p><h2>You took ${esc(TERR[p.to].name)}!</h2><p class="muted small">How many armies move in from ${esc(TERR[p.from].name)}?</p><p class="cq-coach">Move more in if you want to keep attacking from here. Keep some behind if the old spot borders enemies.</p>`;
      body = `<div class="cq-count"><button class="btn ghost" data-c="-1">−</button><b id="cqn">${count}</b><button class="btn ghost" data-c="1">+</button></div><input type="range" id="cqr" min="${p.min}" max="${p.max}" value="${count}"><div class="cq-btns"><button class="btn big full" id="cqmove">Move ${count}</button></div>`;
    } else if (Q.step === 'fortify') {
      const a = sel.from, b = sel.to && targets.includes(sel.to) ? sel.to : null;
      if (a && (count < 1 || count > Q.arm[a] - 1)) count = Q.arm[a] - 1;
      head = `<p class="kicker">Your turn · Regroup ${clock}</p><h2>${!a ? 'One last move?' : !b ? `From ${esc(TERR[a].name)}: tap where to` : `${esc(TERR[a].name)} → ${esc(TERR[b].name)}`}</h2><p class="muted small">${!a ? '' : ''}</p><p class="cq-coach">${!a ? 'Optional: tap a territory to move armies from, then where to (through your own connected land). Or just press End turn.' : !b ? 'Now tap where they should go (outlined). Tap the first one again, or press Start over, to pick another.' : 'Choose how many to move, then confirm. This ends your turn.'}</p>`;
      body = `${b ? `<div class="cq-count"><button class="btn ghost" data-c="-1">−</button><b id="cqn">${count}</b><button class="btn ghost" data-c="1">+</button></div><input type="range" id="cqr" min="1" max="${Q.arm[a] - 1}" value="${count}"><div class="cq-btns"><button class="btn big full" id="cqfort">Move ${count} and end turn</button></div>` : ''}${a ? `<div class="cq-btns"><button class="btn ghost full" id="cqclear">${ic('rotate-ccw')}Start over</button></div>` : ''}<div class="cq-btns"><button class="btn ${b ? 'ghost' : ''} full" id="cqend">End turn${Q.conquered ? ' (you earn a card)' : ''}</button></div>`;
    }
  } else if (Q.phase === 'end') {
    const w = fac(Q.end.winner), al = (Q.end.allies || []).map(fac).filter(Boolean), won = [w, ...al].some(f => f.members.includes(me.pid));
    head = `<div class="center"><p class="kicker">${al.length ? 'Allies to the end' : Q.end.why === 'rule' ? MAP.united : Q.end.why === 'mission' ? 'Secret mission complete' : 'Time is up'}</p><h1 class="ptitle">${[w, ...al].map(f => `<span style="color:${f.color}">${esc(f.name)}</span>`).join(' &amp; ')} ${al.length ? 'win together!' : 'wins!'}</h1><h2>${won ? 'You won!' : 'Good game'}</h2><button class="btn" id="cqsave">${ic('share-2')}Save the winner picture</button></div>`;
    head += Q.end.why === 'mission' ? '<p class="center cq-coach">They finished their secret mission.</p>' : '';
    body = (Q.end.missions ? `<div class="cq-misend p"><p class="kicker">Everyone's secret mission</p>${Q.end.missions.map(x => `<p class="${x.done ? 'done' : ''}" style="--fc:${color(x.fid)}"><b>${esc(fac(x.fid)?.name || '')}</b> ${esc(x.title)}: ${esc(x.text)}${x.done ? ' ✓' : ''}</p>`).join('')}</div>` : '') + `<div class="cq-mini">${Q.end.rank.map((r, i) => `<div style="--fc:${color(r.id)}"><span class="cq-dot"></span><b>${i + 1}. ${esc(fac(r.id).name)}</b><span>${ic('star')} ${r.stars}</span></div>`).join('')}</div>`;
  }
  const E = Q.phase === 'turn' && Q.event && EVENTS[Q.event.id];
  const evChip = E ? `<div class="cq-ev p">${ic(E.ic)}<div><b>${esc(E.name)}</b><span>${esc(eventText(Q.event))}</span></div></div>` : '';
  const truceOn = Q.cfg?.truces !== false && Q.phase === 'turn' && fid;
  const LB = Q.last, inFight = LB && (LB.att === fid || LB.def === fid);
  if (LB && LB.cine && Q.busy > 0 && cheerK !== LB.k) { cheerK = LB.k; cheerUntil = Date.now() + Q.busy; setTimeout(() => { if (cheerK === LB.k) vConquest({ S, me, send, frame, app }); }, Q.busy + 250); }
  const cheering = false; // cheering for others' battles was taken out
  const cheerBox = cheering ? `<div class="cq-cheerp"><p>${ic('megaphone')}Cheer them on</p><div class="cq-btns two"><button class="btn" data-cheer="a" style="--fc:${color(LB.att)}">${esc(fac(LB.att)?.name || '')}</button><button class="btn" data-cheer="d" style="--fc:${color(LB.def)}">${esc(fac(LB.def)?.name || 'Defenders')}</button></div></div>` : '';
  // dice duel: the defenders throw their own dice
  const D = Q.phase === 'turn' && Q.duel, defending = !!(D && fid && D.def === fid), waitingDef = !!(D && fid && D.fid === fid);
  if (defending && duelSeen !== D.k) { duelSeen = D.k; if (navigator.vibrate) navigator.vibrate([60, 40, 60, 40, 120]); fx.sound('nudge'); }
  const duelBox = defending ? `<div class="cq-defroll" style="--fc:${color(D.fid)}"><p><b style="color:${color(D.fid)}">${esc(fac(D.fid)?.name || '')}</b> attacks your ${esc(TERR[D.to].name)}!</p><button class="cq-bigdie" id="cqdefroll"><span class="dd">${die(6, 'def')}${die(3, 'def')}</span>Tap or shake to defend</button><small id="cqdefleft">The dice roll by themselves in a few seconds</small></div>`
    : waitingDef ? `<div class="cq-defroll" style="--fc:${color(D.def)}"><p>Waiting for <b style="color:${color(D.def)}">${esc(fac(D.def)?.name || '')}</b> to roll their defence…</p></div>` : '';
  shakeDo = defending ? () => send('cdefroll') : null;
  const offersIn = truceOn ? (Q.offers || []).filter(o => o.to === fid) : [];
  const offerBox = offersIn.slice(0, 1).map(o => `<div class="cq-offer" style="--fc:${color(o.from)}">${ic('handshake')}<div><b>${esc(fac(o.from)?.name || '')} offers a truce</b><span>No attacks between you until round ${Q.round + 2}. Breaking it costs a card.${offersIn.length > 1 ? ` ${offersIn.length - 1} more offer${offersIn.length > 2 ? 's' : ''} after this one.` : ''}</span><div class="cq-btns two"><button class="btn ghost" data-tno="${o.from}">No thanks</button><button class="btn" data-tyes="${o.from}">Accept</button></div></div></div>`).join('');
  const others = truceOn ? Q.factions.filter(f => !f.out && f.id !== fid && f.id !== NEUTRAL) : [];
  const truceBox = truceOpen && truceOn ? `<div class="cq-trbox"><h3>${ic('handshake')}Truces</h3><p class="muted small">Agree with another side not to attack each other for 2 rounds. Whoever breaks it loses a card.</p>${others.map(f => { const t = truceOf(Q, fid, f.id), sent = (Q.offers || []).some(o => o.from === fid && o.to === f.id), got = (Q.offers || []).some(o => o.from === f.id && o.to === fid);
    return `<div class="cq-trrow" style="--fc:${f.color}"><span class="cq-dot"></span><b>${esc(f.name)}</b>${t ? `<span class="muted small">Truce until round ${t.until}</span>` : sent ? '<span class="muted small">Offer sent</span>' : got ? '<span class="muted small">They offered, see above</span>' : `<button class="btn small" data-toffer="${f.id}">Offer truce</button>`}</div>`; }).join('')}</div>` : '';
  const cryBox = cryOpen && fid ? `<div class="cq-trbox"><h3>${ic('megaphone')}Your battle cry</h3><p class="muted small">The narrator shouts it when your side attacks.</p><div class="cq-chips">${CRIES.map((t, i) => `<button class="cq-chip ${Q.cries?.[fid] === i ? 'on' : ''}" data-cry="${i}">${esc(t)}</button>`).join('')}</div></div>` : '';
  const canSpy = myTurn && (Q.step === 'reinforce' || Q.step === 'attack') && hand.length > 0 && (Q.missionsOn || Q.cfg?.fog) && !(Q.spy?.by === fid && Q.spy.round === Q.round);
  const rivals = fid ? Q.factions.filter(f => !f.out && f.id !== fid && f.id !== NEUTRAL) : [];
  const spyRep = spying && myMis?.spy?.on === Q.spy.on ? myMis.spy : null;
  const spyBox = (spyOpen && canSpy ? `<div class="cq-trbox"><h3>${ic('eye')}Send a spy</h3><p class="muted small">Costs 1 card. For this turn you see their ${Q.missionsOn ? 'secret mission' : ''}${Q.missionsOn && Q.cfg?.fog ? ' and ' : ''}${Q.cfg?.fog ? 'armies through the fog' : ''}.</p>${rivals.map(f => `<div class="cq-trrow" style="--fc:${f.color}"><span class="cq-dot"></span><b>${esc(f.name)}</b><button class="btn small" data-spy="${f.id}">Spy</button></div>`).join('')}</div>` : '')
    + (spying ? `<div class="cq-offer" style="--fc:${color(Q.spy.on)}">${ic('eye')}<div><b>Spy report: ${esc(fac(Q.spy.on)?.name || '')}</b>${spyRep ? `<span>${spyRep.title ? `Their mission: ${esc(spyRep.title)}. ${esc(spyRep.text)}` : esc(spyRep.text)}</span>` : Q.missionsOn ? '<span>Your spy is reporting back…</span>' : ''}${Q.cfg?.fog ? '<span>Their armies show on your map this turn.</span>' : ''}</div></div>` : '');
  const me2 = fid ? `<div class="cq-me" style="--fc:${mine.color}"><span class="cq-dot"></span><b>${esc(mine.name)}</b><span>${ic('star')} ${stars(Q, fid)}</span><span>${mineIds.length} land</span><span>${hand.length} cards</span>${mis && Q.phase !== 'missions' && Q.phase !== 'end' ? `<button class="cq-howbtn mis ${misOpen ? 'on' : ''}" id="cqmisp">${ic('target')}${misOpen ? 'Hide mission' : 'My mission'}</button>` : ''}${Q.phase !== 'end' ? `<button class="cq-howbtn ${cryOpen ? 'on' : ''}" id="cqcryp">${ic('megaphone')}Cry</button>` : ''}${canSpy ? `<button class="cq-howbtn ${spyOpen ? 'on' : ''}" id="cqspyp">${ic('eye')}Spy</button>` : ''}${truceOn && others.length ? `<button class="cq-howbtn ${truceOpen ? 'on' : ''}" id="cqtrp">${ic('handshake')}Truce</button>` : ''}<button class="cq-howbtn" id="cqhowp">${ic('info')}${showHow ? 'Close' : 'How to play'}</button>${mine.members.length > 1 ? `<span class="cq-mates">${mine.members.map(id => `<span class="av">${avi(P(id).av)}</span>`).join('')}</span>` : ''}</div>` : '';
  const misBox = misOpen && mis && Q.phase !== 'missions' ? misCard(false) : '';
  const howBox = showHow && Q.phase !== 'intro' ? `<div class="cq-howbox"><h3>How to play</h3>${howHTML()}<button class="btn full" id="cqhowx">Got it</button></div>` : '';
  // full-screen game view on the phone: the map fills the screen, controls sit in a sheet at the bottom (side in landscape)
  const game = !!mine && (Q.phase === 'deploy' || Q.phase === 'turn');
  const gkey = (Q.order || []).join() + Q.factions.length;
  let fitNow = false;
  if (game && gameFor !== gkey) { gameFor = gkey; zoomSt.vb = null; fitNow = true; }
  const mapHTML = game ? map.replace('class="cq-map', 'class="cq-map fill') : map;
  const wrap = `<div class="cq-mapwrap">${mapHTML}${document.fullscreenEnabled ? `<button class="cq-fs" id="cqfs">${document.fullscreenElement ? 'Exit full screen' : 'Full screen'}</button>` : ''}<button class="cq-zoom cq-snd" id="cqsnd" aria-label="${fx.vol() ? 'Turn sound off' : 'Turn sound on'}">${ic(fx.vol() ? 'volume-2' : 'volume-x')}</button><div class="cq-zooms"><button class="cq-zoom" id="cqzoom" aria-label="Zoom in">+</button>${zoomSt.vb ? '<button class="cq-zoom" id="cqzoomout" aria-label="Zoom out">−</button>' : ''}</div><p class="cq-pinch">${zoomSt.vb ? 'Drag to move around' : 'Pinch with two fingers to zoom'}</p></div>`;
  app.innerHTML = game
    ? frame(`<section class="pbody cqp-body game">${duelBox ? `<div class="cq-duelfix">${duelBox}</div>` : ''}${wrap}<div class="cqp-hud">${me2}<div class="cqp-pop">${cheerBox}${offerBox}${spyBox}${cryBox}${truceBox}${misBox}${howBox}</div></div><div class="cqp-sheet ${sheetMin ? 'min' : ''}"><button class="cqp-grab" id="cqgrab" aria-label="${sheetMin ? 'Show controls' : 'Hide controls'}"><i></i></button><div class="cq-head">${head}${evChip}</div>${body}</div></section>`, 'cqp cqp-game')
    : frame(`<section class="pbody cqp-body">${duelBox ? `<div class="cq-duelfix">${duelBox}</div>` : ''}${me2}${cheerBox}${offerBox}${spyBox}${cryBox}${truceBox}${misBox}${howBox}<div class="cq-head">${head}${evChip}</div>
    ${wrap}${body}</section>`, 'cqp');

  // ---------- wiring ----------
  const rerender = () => vConquest({ S, me, send, frame, app });
  $('#cqhowp') && ($('#cqhowp').onclick = () => { showHow = !showHow; rerender(); });
  $('#cqhowx') && ($('#cqhowx').onclick = () => { showHow = false; rerender(); });
  $('#cqzoom').onclick = () => { zoomBy(zoomSt, .6); rerender(); };
  $('#cqsnd').onclick = () => { fx.setVol(fx.vol() ? 0 : .8); if (fx.vol()) fx.sound('myturn'); rerender(); };
  $('#cqzoomout') && ($('#cqzoomout').onclick = () => { zoomBy(zoomSt, 1 / .6); rerender(); });
  $('#cqgrab') && ($('#cqgrab').onclick = () => { sheetMin = !sheetMin; rerender(); });
  { const sh = $('.cqp-sheet'), hud = $('.cqp-hud .cq-me'), ph = sh?.closest('.phone');
    if (sh && ph) { const set = () => { ph.style.setProperty('--sheet', sh.offsetHeight + 'px'); if (hud) ph.style.setProperty('--hud', (hud.getBoundingClientRect().bottom + 6) + 'px'); }; set(); const ro = new ResizeObserver(set); ro.observe(sh); if (hud) ro.observe(hud); } }
  if (fitNow) { const svg = $('.cq-mapwrap svg'), r = svg?.getBoundingClientRect(); if (r && r.height / r.width > 1) { zoomSt.ar = r.height / r.width; const w = 710 / zoomSt.ar; zoomSt.vb = [560 - w / 2, 0, w, 710]; } }
  { let was = !!zoomSt.vb; attachZoom($('.cq-mapwrap svg'), zoomSt, () => { if (!!zoomSt.vb !== was) { was = !!zoomSt.vb; const z = $('.cq-zooms'); if (z) z.innerHTML = `<button class="cq-zoom" id="cqzoom2" aria-label="Zoom in">+</button>${was ? '<button class="cq-zoom" id="cqzoomout2" aria-label="Zoom out">−</button>' : ''}`; const h = $('.cq-pinch'); if (h) h.textContent = was ? 'Drag to move around' : 'Pinch with two fingers to zoom'; $('#cqzoom2') && ($('#cqzoom2').onclick = () => { zoomBy(zoomSt, .6); rerender(); }); $('#cqzoomout2') && ($('#cqzoomout2').onclick = () => { zoomBy(zoomSt, 1 / .6); rerender(); }); } }); }
  $('#cqcryp') && ($('#cqcryp').onclick = () => { cryOpen = !cryOpen; rerender(); });
  $('#cqspyp') && ($('#cqspyp').onclick = () => { spyOpen = !spyOpen; rerender(); });
  $$('[data-cry]').forEach(b => b.onclick = () => { send('ccry', { i: +b.dataset.cry }); (Q.cries ||= {})[fid] = +b.dataset.cry; cryOpen = false; buzz(); rerender(); });
  $$('[data-cheer]').forEach(b => b.onclick = () => { send('ccheer', { s: b.dataset.cheer }); buzz(); b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); });
  $$('[data-spy]').forEach(b => b.onclick = () => { send('cspy', { on: b.dataset.spy }); spyOpen = false; b.disabled = true; buzz(); });
  $('#cqsave') && ($('#cqsave').onclick = async e => { const b = e.currentTarget; b.disabled = true; try { await shareCard(await winnerCard(Q, fac)); } finally { b.disabled = false; } });
  $('#cqtrp') && ($('#cqtrp').onclick = () => { truceOpen = !truceOpen; rerender(); });
  $$('[data-toffer]').forEach(b => b.onclick = () => { send('ctruce', { to: b.dataset.toffer }); b.disabled = true; b.textContent = 'Offer sent'; });
  $$('[data-tyes]').forEach(b => b.onclick = () => { send('ctruceok', { from: b.dataset.tyes, yes: true }); b.disabled = true; });
  $$('[data-tno]').forEach(b => b.onclick = () => { send('ctruceok', { from: b.dataset.tno, yes: false }); b.disabled = true; });
  $('#cqmisp') && ($('#cqmisp').onclick = () => { misOpen = !misOpen; rerender(); });
  $('#cqmshow') && ($('#cqmshow').onclick = () => { misSeen = true; buzz(); rerender(); });
  $('#cqmhide') && ($('#cqmhide').onclick = () => { misSeen = false; rerender(); });
  $$('.cq-map [data-t]').forEach(g => g.onclick = () => {
    const id = g.dataset.t;
    if (placing) {
      if (Q.own[id] !== fid) return;
      if (removing) { if (!(placed[id] > 0)) return; take(id); return rerender(); }
      if (!left) return;
      lastTap = id; stack.push(id); Q.arm[id]++; placed[id] = (placed[id] || 0) + 1; ensurePlaced(); if (Q.phase === 'deploy') Q.deploy[fid]--; else Q.pool--; send('cplace', { id, n: 1 }); buzz(); return rerender();
    }
    if (!myTurn) return;
    if (Q.step === 'attack' || Q.step === 'fortify') {
      if (id === sel.from) sel = { from: null, to: null };
      else if (id === sel.to) sel.to = null;
      else if (sel.from && targets.includes(id)) sel.to = id;
      else if (Q.own[id] === fid && Q.arm[id] > 1) { sel = { from: id, to: null }; count = 0; }
      else return;
      send('csel', sel); buzz(); rerender();
    }
  });
  function ensurePlaced() { ((Q.placed ||= {})[fid] = placed); }
  function take(id) { Q.arm[id]--; placed[id]--; ensurePlaced(); if (Q.phase === 'deploy') Q.deploy[fid]++; else Q.pool++; const i = stack.lastIndexOf(id); if (i >= 0) stack.splice(i, 1); if (!Object.values(placed).some(n => n > 0)) removing = false; send('cunplace', { id, n: 1 }); buzz(); }
  $('#cqundo') && ($('#cqundo').onclick = () => { const id = stack[stack.length - 1] || Object.keys(placed).find(k => placed[k] > 0); if (id) { take(id); rerender(); } });
  $('#cqrem') && ($('#cqrem').onclick = () => { removing = !removing; rerender(); });
  $('#cqprules') && ($('#cqprules').onclick = () => { rulesOpen = !rulesOpen; rerender(); });
  $('#cqrdy') && ($('#cqrdy').onclick = e => { send('cready'); (Q.rdy ||= {})[me] = 1; e.target.disabled = true; e.target.textContent = 'Ready! Waiting for the others'; buzz(); });
  $('#cqdone2') && ($('#cqdone2').onclick = e => { send('cdone'); e.target.disabled = true; removing = false; });
  $('#cqfs') && ($('#cqfs').onclick = () => toggleFull().then(() => setTimeout(rerender, 150)));
  $$('[data-to]').forEach(b => b.onclick = () => { sel.to = b.dataset.to; send('csel', sel); rerender(); });
  $$('[data-place]').forEach(b => b.onclick = () => { const n = +b.dataset.place; for (let i = 0; i < n; i++) stack.push(lastTap); send('cplace', { id: lastTap, n }); b.disabled = true; });
  $('#cqtrade') && ($('#cqtrade').onclick = e => { send('ctrade'); e.target.disabled = true; });
  $('#cqhero') && ($('#cqhero').onclick = () => { heroArm = !heroArm; buzz(); rerender(); });
  $('#cqroll') && ($('#cqroll').onclick = e => { send('cattack', { from: sel.from, to: sel.to, hero: heroArm }); heroArm = false; e.target.disabled = true; buzz(); });
  $('#cqdefroll') && ($('#cqdefroll').onclick = e => { askMotion(); send('cdefroll'); e.currentTarget.disabled = true; buzz(); });
  $('#cqblitz') && ($('#cqblitz').onclick = e => { send('cattack', { from: sel.from, to: sel.to, blitz: true, hero: heroArm }); heroArm = false; e.target.disabled = true; buzz(); });
  $('#cqdone') && ($('#cqdone').onclick = () => send('cendatk'));
  $('#cqclear') && ($('#cqclear').onclick = () => { sel = { from: null, to: null }; count = 0; send('csel', sel); buzz(); rerender(); });
  $('#cqend') && ($('#cqend').onclick = e => { send('cend'); e.target.disabled = true; });
  const setCount = n => { const r = $('#cqr'); count = Math.max(+r.min, Math.min(+r.max, n)); r.value = count; $('#cqn').textContent = count; const btn = $('#cqmove') || $('#cqfort'); btn.textContent = btn.id === 'cqmove' ? `Move ${count}` : `Move ${count} and end turn`; };
  $$('[data-c]').forEach(b => b.onclick = () => setCount(count + +b.dataset.c));
  $('#cqr') && ($('#cqr').oninput = e => setCount(+e.target.value));
  $('#cqmove') && ($('#cqmove').onclick = e => { send('cmove', { n: count }); e.target.disabled = true; });
  $('#cqfort') && ($('#cqfort').onclick = e => { send('cfort', { from: sel.from, to: sel.to, n: count }); e.target.disabled = true; });
  const cl = $('#pclock');
  if (cl) { const f = () => { const s = Math.max(0, Math.ceil((endAt - Date.now()) / 1000)); cl.textContent = pausedNow ? 'Paused' : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; cl.classList.toggle('hurry', s <= 10); }; f(); clockT = setInterval(f, 500); }
}
const buzz = () => { if (navigator.vibrate) navigator.vibrate(15); };
// shake to roll: a hard shake does what the dice button on screen does (defend, or Roll on your turn)
let heroArm = false;
let duelSeen = 0, shakeDo = null, shakeAt = 0, motionAsked = false;
function askMotion() { if (motionAsked) return; motionAsked = true; try { const r = window.DeviceMotionEvent?.requestPermission; if (r) r.call(DeviceMotionEvent).catch(() => {}); } catch {} }
if (typeof window !== 'undefined') addEventListener('devicemotion', e => {
  const a = e.acceleration?.x != null ? e.acceleration : null, g = e.accelerationIncludingGravity;
  const m = a ? Math.hypot(a.x || 0, a.y || 0, a.z || 0) : g ? Math.abs(Math.hypot(g.x || 0, g.y || 0, g.z || 0) - 9.8) : 0;
  if (m > 17 && shakeDo && Date.now() - shakeAt > 1500) { shakeAt = Date.now(); const f = shakeDo; shakeDo = null; buzz(); f(); }
});
// tab title blinks "Your turn" while the phone is on another app or tab
let titleT = 0; const baseTitle = document.title;
function flashTitle() { clearInterval(titleT); let on = false; titleT = setInterval(() => { if (!document.hidden) { clearInterval(titleT); document.title = baseTitle; return; } on = !on; document.title = on ? 'Your turn!' : baseTitle; }, 900); }
// a soft reminder if nobody has touched the phone with 20 seconds left on their turn
let nudged = '', touched = 0; addEventListener('pointerdown', () => { touched = Date.now(); }, { passive: true });
setInterval(() => { const left = endAt - Date.now(); if (!myTurnNow || pausedNow || !endAt) return; if (left < 20000 && left > 15000 && nudged !== lastTurn && Date.now() - touched > 15000) { nudged = lastTurn; fx.sound('nudge'); if (navigator.vibrate) navigator.vibrate([60, 80, 60]); } }, 1000);
