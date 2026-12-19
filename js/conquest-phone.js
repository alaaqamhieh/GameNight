// Midnight Conquest, phone side: your moves on your turn, the live map and dice the rest of the time.
import { $, $$, esc } from './shared.js';
import { ic, avi } from './icons.js';
import { TERR, REALMS, mapSVG } from './conquest-map.js';
import { CARD, MAX_CARDS, NEUTRAL_COLOR, ownedBy, income, stars, bestSet, attackFrom, targetsOf, reach } from './conquest-rules.js';
import { diceHTML, STEP_NAME } from './conquest-host.js';

let clockT = 0, endAt = 0, pausedNow = false;
let sel = { from: null, to: null }, selFor = '', zoom = false, lastTap = null, count = 0;
export function conquestClock(Q) { endAt = Date.now() + (Q?.leftMs || 0); pausedNow = !!Q?.paused; }
export function conquestKey(S, me) {
  const Q = S.cq || {};
  return ['cq', Q.phase, Q.cur, Q.round, Q.step, Q.pool, Q.last?.k, JSON.stringify(Q.arm), JSON.stringify(Q.own), JSON.stringify(Q.cards), JSON.stringify(Q.deploy), JSON.stringify(Q.pending), Q.paused, (Q.factions || []).map(f => f.out + f.members.join()).join(), me.pid].join('|');
}

export function vConquest({ S, me, send, frame, app }) {
  const Q = S.cq; clearInterval(clockT);
  const fac = id => Q.factions.find(f => f.id === id), color = id => fac(id)?.color || NEUTRAL_COLOR;
  const mine = Q.factions.find(f => !f.out && f.members.includes(me.pid));
  const fid = mine?.id, myTurn = Q.phase === 'turn' && Q.order[Q.cur] === fid && !Q.paused;
  const turnKey = Q.phase + Q.round + ':' + Q.cur + ':' + Q.step;
  if (selFor !== turnKey) { selFor = turnKey; sel = { from: null, to: null }; count = 0; }
  const P = id => S.players.find(p => p.id === id) || { name: '?', av: '' };
  const hand = (fid && Q.cards[fid]) || [];
  const clock = Q.leftMs ? '<span class="pclock cq-pclock" id="pclock"></span>' : '';

  // what the map highlights for me right now
  let targets = [], dim = [];
  const mineIds = fid ? ownedBy(Q, fid) : [];
  if (myTurn && Q.step === 'attack') { if (sel.from) targets = targetsOf(Q, fid, sel.from); else targets = attackFrom(Q, fid); }
  if (myTurn && Q.step === 'fortify') { if (sel.from) targets = reach(Q, fid, sel.from); else targets = mineIds.filter(id => Q.arm[id] > 1 && reach(Q, fid, id).length); }
  if ((myTurn && Q.step === 'reinforce') || (Q.phase === 'deploy' && Q.deploy?.[fid] > 0)) targets = mineIds;
  const map = mapSVG({ big: true, own: Q.own, arm: Q.arm, color, sel: sel.from || (myTurn ? null : Q.sel?.from), hot: [sel.to || (!myTurn && Q.sel?.to)].filter(Boolean), targets, dim });

  let head = '', body = '';
  const handHTML = hand.length ? `<div class="cq-hand">${hand.map(k => `<span class="cq-card ${k}">${ic(CARD[k].icon)}<small>${CARD[k].name}</small></span>`).join('')}</div>` : '';
  if (!mine && Q.phase !== 'end') {
    head = `<h2 class="center">Watching</h2><p class="muted center small">You joined after the deal. Enjoy the show, you'll be in next game.</p>`;
  } else if (Q.phase === 'deploy') {
    const left = Q.deploy?.[fid] || 0;
    head = `<p class="kicker">Opening move ${clock}</p><h2>${left ? `Place <b>${left}</b> armies` : 'All placed'}</h2><p class="muted small">${left ? 'Tap your territories (outlined). Each tap adds 1. Think about where you want to attack from.' : 'Waiting for the others…'}</p>`;
    if (left && lastTap && Q.own[lastTap] === fid) body = `<div class="cq-btns"><button class="btn full" data-place="${left}">Put all ${left} on ${esc(TERR[lastTap].name)}</button></div>`;
  } else if (Q.phase === 'turn' && !myTurn) {
    const cf = fac(Q.order[Q.cur]);
    let upNext = 0; if (fid) { for (let i = 1; i <= Q.order.length; i++) { const f = fac(Q.order[(Q.cur + i) % Q.order.length]); if (f.out) continue; upNext++; if (f.id === fid) break; } }
    head = `<p class="kicker">Round ${Q.round}${Q.cfg.rounds ? ` of ${Q.cfg.rounds}` : ''} ${clock}</p><h2 class="cq-who" style="--fc:${cf.color}"><span class="cq-dot"></span>${esc(cf.name)} ${Q.paused ? 'paused' : 'is playing'}</h2><p class="muted small">${STEP_NAME[Q.step] || ''}${fid ? ` · your turn in ${upNext}` : ''}</p>`;
    body = Q.last ? `<div class="cq-battle">${diceHTML(Q.last)}<p class="cq-res small">${Q.last.won ? `${TERR[Q.last.to].name} taken` : `${TERR[Q.last.from].name} → ${TERR[Q.last.to].name}`}</p></div>` : '' + handHTML;
  } else if (myTurn) {
    const inc = income(Q, fid);
    if (Q.step === 'reinforce') {
      const set = bestSet(hand), must = hand.length >= MAX_CARDS;
      head = `<p class="kicker">Your turn · ${STEP_NAME.reinforce} ${clock}</p><h2>${must ? 'Trade your cards first' : `Place <b>${Q.pool}</b> armies`}</h2><p class="muted small">${inc.base} for land${inc.realms.length ? ` + ${inc.realms.map(k => `${REALMS[k].bonus} ${REALMS[k].name}`).join(' + ')}` : ''}. Tap your territories.</p>`;
      body = `${handHTML}<div class="cq-btns">${set ? `<button class="btn full ${must ? '' : 'ghost'}" id="cqtrade">Trade 3 cards for +${set.value}</button>` : ''}${!must && lastTap && Q.own[lastTap] === fid && Q.pool > 1 ? `<button class="btn full ghost" data-place="${Q.pool}">Put all ${Q.pool} on ${esc(TERR[lastTap].name)}</button>` : ''}</div>`;
    } else if (Q.step === 'attack') {
      const a = sel.from, b = sel.to && targets.includes(sel.to) ? sel.to : null;
      head = `<p class="kicker">Your turn · Attack ${clock}</p><h2>${!a ? 'Tap where to attack from' : !b ? `From ${esc(TERR[a].name)}: tap a target` : `${esc(TERR[a].name)} → ${esc(TERR[b].name)}`}</h2>`;
      const tchips = a && !b ? `<div class="cq-chips">${targets.map(t => `<button class="cq-chip" data-to="${t}" style="--fc:${color(Q.own[t])}">${esc(TERR[t].name)} <b>${Q.arm[t]}</b></button>`).join('')}</div>` : '';
      body = `${Q.last && Q.last.att === fid ? `<div class="cq-battle">${diceHTML(Q.last)}<p class="cq-res small">${Q.last.won ? 'Taken!' : `You lost ${Q.last.al}, they lost ${Q.last.dl}`}</p></div>` : ''}${tchips}
        ${b ? `<div class="cq-odds small">${Q.arm[a] - 1} attacking vs ${Q.arm[b]} defending</div><div class="cq-btns two"><button class="btn big" id="cqroll">Roll</button><button class="btn big" id="cqblitz">Blitz</button></div>` : ''}
        <div class="cq-btns"><button class="btn ghost full" id="cqdone">Done attacking</button></div>${handHTML}`;
    } else if (Q.step === 'move') {
      const p = Q.pending; if (count < p.min || count > p.max) count = p.max;
      head = `<p class="kicker">Your turn · Move in ${clock}</p><h2>You took ${esc(TERR[p.to].name)}!</h2><p class="muted small">How many armies move in from ${esc(TERR[p.from].name)}?</p>`;
      body = `<div class="cq-count"><button class="btn ghost" data-c="-1">−</button><b id="cqn">${count}</b><button class="btn ghost" data-c="1">+</button></div><input type="range" id="cqr" min="${p.min}" max="${p.max}" value="${count}"><div class="cq-btns"><button class="btn big full" id="cqmove">Move ${count}</button></div>`;
    } else if (Q.step === 'fortify') {
      const a = sel.from, b = sel.to && targets.includes(sel.to) ? sel.to : null;
      if (a && (count < 1 || count > Q.arm[a] - 1)) count = Q.arm[a] - 1;
      head = `<p class="kicker">Your turn · Regroup ${clock}</p><h2>${!a ? 'One last move?' : !b ? `From ${esc(TERR[a].name)}: tap where to` : `${esc(TERR[a].name)} → ${esc(TERR[b].name)}`}</h2><p class="muted small">${!a ? 'Tap a territory to move armies from, through your own land. Or just end your turn.' : ''}</p>`;
      body = `${b ? `<div class="cq-count"><button class="btn ghost" data-c="-1">−</button><b id="cqn">${count}</b><button class="btn ghost" data-c="1">+</button></div><input type="range" id="cqr" min="1" max="${Q.arm[a] - 1}" value="${count}"><div class="cq-btns"><button class="btn big full" id="cqfort">Move ${count} and end turn</button></div>` : ''}<div class="cq-btns"><button class="btn ${b ? 'ghost' : ''} full" id="cqend">End turn${Q.conquered ? ' (you earn a card)' : ''}</button></div>`;
    }
  } else if (Q.phase === 'end') {
    const w = fac(Q.end.winner), won = w.members.includes(me.pid);
    head = `<div class="center"><p class="kicker">${Q.end.why === 'rule' ? 'The isles are united' : 'Time is up'}</p><h1 class="ptitle" style="color:${w.color}">${esc(w.name)} wins!</h1><h2>${won ? 'You won!' : 'Good game'}</h2></div>`;
    body = `<div class="cq-mini">${Q.end.rank.map((r, i) => `<div style="--fc:${color(r.id)}"><span class="cq-dot"></span><b>${i + 1}. ${esc(fac(r.id).name)}</b><span>${ic('star')} ${r.stars}</span></div>`).join('')}</div>`;
  }
  const me2 = fid ? `<div class="cq-me" style="--fc:${mine.color}"><span class="cq-dot"></span><b>${esc(mine.name)}</b><span>${ic('star')} ${stars(Q, fid)}</span><span>${mineIds.length} land</span><span>${hand.length} cards</span>${mine.members.length > 1 ? `<span class="cq-mates">${mine.members.map(id => `<span class="av">${avi(P(id).av)}</span>`).join('')}</span>` : ''}</div>` : '';
  app.innerHTML = frame(`<section class="pbody cqp-body">${me2}<div class="cq-head">${head}</div>
    <div class="cq-mapwrap ${zoom ? 'zoom' : ''}">${map}<button class="cq-zoom" id="cqzoom" aria-label="${zoom ? 'Zoom out' : 'Zoom in'}">${zoom ? '−' : '+'}</button></div>${body}</section>`, 'cqp');

  // ---------- wiring ----------
  const rerender = () => vConquest({ S, me, send, frame, app });
  $('#cqzoom').onclick = () => { zoom = !zoom; rerender(); };
  const placing = (Q.phase === 'deploy' && Q.deploy?.[fid] > 0) || (myTurn && Q.step === 'reinforce' && hand.length < MAX_CARDS);
  $$('.cq-map [data-t]').forEach(g => g.onclick = () => {
    const id = g.dataset.t;
    if (placing) { if (Q.own[id] !== fid) return; lastTap = id; Q.arm[id]++; if (Q.phase === 'deploy') Q.deploy[fid]--; else Q.pool--; send('cplace', { id, n: 1 }); buzz(); return rerender(); }
    if (!myTurn) return;
    if (Q.step === 'attack' || Q.step === 'fortify') {
      if (sel.from && targets.includes(id)) sel.to = id;
      else if (Q.own[id] === fid && Q.arm[id] > 1) { sel = { from: id, to: null }; count = 0; }
      else return;
      send('csel', sel); buzz(); rerender();
    }
  });
  $$('[data-to]').forEach(b => b.onclick = () => { sel.to = b.dataset.to; send('csel', sel); rerender(); });
  $$('[data-place]').forEach(b => b.onclick = () => { send('cplace', { id: lastTap, n: +b.dataset.place }); b.disabled = true; });
  $('#cqtrade') && ($('#cqtrade').onclick = e => { send('ctrade'); e.target.disabled = true; });
  $('#cqroll') && ($('#cqroll').onclick = e => { send('cattack', { from: sel.from, to: sel.to }); e.target.disabled = true; buzz(); });
  $('#cqblitz') && ($('#cqblitz').onclick = e => { send('cattack', { from: sel.from, to: sel.to, blitz: true }); e.target.disabled = true; buzz(); });
  $('#cqdone') && ($('#cqdone').onclick = () => send('cendatk'));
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
