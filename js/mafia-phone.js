// Mafia mode, phone side: your secret role card, night choices, votes.
import { $, $$, esc } from './shared.js';
import { ROLES } from './mafia-host.js';

let clockT = 0, endAt = 0, pausedNow = false;
export function mafiaClock(M) { endAt = Date.now() + (M?.leftMs || 0); pausedNow = !!M?.paused; }
export function mafiaKey(S, me, mp) {
  const M = S.maf || {};
  return ['maf', M.phase, M.day, JSON.stringify(mp || null), (M.ready || []).includes(me.pid), (M.voted || []).includes(me.pid), JSON.stringify(M.alive || {}), M.paused].join('|');
}

export function vMafia({ S, me, mp, send, frame, app }) {
  const M = S.maf, P = id => S.players.find(p => p.id === id) || { name: '?', av: '❔' };
  clearInterval(clockT);
  if (!mp) { app.innerHTML = frame(`<section class="pbody center"><h1 class="ptitle">🎩 Mafia is on</h1><p class="muted">This game started before you joined. You'll get a role in the next deal.</p><p class="mline-p">${esc(M.line || '')}</p></section>`, 'mafp mnight'); return; }
  const r = ROLES[mp.role], aliveMe = !!M.alive[me.pid], aliveIds = Object.keys(M.alive).filter(id => M.alive[id]);
  const card = (open) => `<div class="rcard ${open ? 'open' : ''}" style="--rc:${r.color}"><div class="rback">🌙<b>Hold to see your role</b><small>Keep it hidden from others</small></div><div class="rfront"><span class="ricon">${r.icon}</span><h2>${r.name}</h2><p>${esc(r.blurb)}</p>${mp.mates?.length ? `<p class="mates">Your partners: ${mp.mates.map(m => `<b>${esc(m.name)}</b>${m.alive ? '' : ' (out)'}`).join(', ')}</p>` : mp.role === 'mafia' ? '<p class="mates">You are the only Mafia. Good luck.</p>' : ''}</div></div>`;
  const peek = `<button class="peekbtn" id="peek">${r.icon} Hold to peek at your role</button><div class="peekcard" id="peekcard" hidden>${card(true)}</div>`;
  const clock = M.leftMs ? `<div class="pclock" id="pclock"></div>` : '';
  const list = (ids, chosen, kind) => `<div class="mlist">${ids.map(id => { const p = P(id); return `<button class="mpick ${chosen === id ? 'on' : ''}" data-t="${esc(id)}" data-k="${kind}"><span class="av">${esc(p.av)}</span><span>${esc(p.name)}${id === me.pid ? ' (you)' : ''}</span></button>`; }).join('')}${kind === 'mvote' ? `<button class="mpick skip ${chosen === 'skip' ? 'on' : ''}" data-t="skip" data-k="mvote"><span class="av">🤷</span><span>Skip, I'm not sure</span></button>` : ''}</div>`;
  let body = '', cls = 'mday';

  if (M.phase === 'deal') {
    cls = 'mnight';
    const ready = (M.ready || []).includes(me.pid);
    body = `<p class="kicker center">Your secret role</p>${card(false)}<button class="btn big full" id="gotit" ${ready ? 'disabled' : ''}>${ready ? 'Waiting for everyone…' : 'Got it'}</button>`;
  } else if (!aliveMe && M.phase !== 'end') {
    cls = 'mnight';
    body = `<div class="center"><span class="av huge">👻</span><h1 class="ptitle">You're out</h1><p class="muted">Stay quiet and enjoy the show. You can now see everyone's role.</p></div>${mp.all ? `<div class="allroles">${Object.entries(mp.all).map(([id, ro]) => `<div class="${M.alive[id] ? '' : 'gone'}"><span>${esc(P(id).av)} ${esc(P(id).name)}</span><b class="rmini" style="--rc:${ROLES[ro].color}">${ROLES[ro].icon} ${ROLES[ro].name}</b></div>`).join('')}</div>` : ''}`;
  } else if (M.phase === 'night') {
    cls = 'mnight';
    const others = aliveIds.filter(id => id !== me.pid);
    let head = '', ids = others, note = '';
    if (mp.role === 'mafia') { head = 'Who should leave town tonight?'; ids = aliveIds.filter(id => !(mp.mates || []).some(m => m.id === id) && id !== me.pid); note = mp.picks?.length ? `<div class="mnote">${mp.picks.map(x => `<div><b>${esc(x.by)}</b> wants <b>${esc(x.target)}</b></div>`).join('')}<small>Agree on one name. If you split, the TV picks one of your choices.</small></div>` : '<p class="muted small center">Your partners see your pick live.</p>'; }
    else if (mp.role === 'doctor') { head = 'Who will you protect tonight?'; ids = aliveIds; }
    else if (mp.role === 'detective') {
      const today = (mp.inv || []).find(x => x.day === M.day);
      head = today ? 'Your finding tonight' : 'Who will you look into?';
      if (today) { ids = []; note = `<div class="finding ${today.mafia ? 'bad' : 'good'}"><b>${esc(today.name)}</b> is ${today.mafia ? '<u>Mafia</u> 🎩' : 'not Mafia'}</div>`; }
      const past = (mp.inv || []).filter(x => x.day !== M.day);
      if (past.length) note += `<div class="mnote"><small>Earlier nights</small>${past.map(x => `<div>Night ${x.day}: <b>${esc(x.name)}</b> ${x.mafia ? 'is Mafia' : 'is not Mafia'}</div>`).join('')}</div>`;
    } else { head = 'Who do you trust the least?'; note = '<p class="muted small center">Everyone taps something at night, so nobody can tell who has a special role.</p>'; }
    body = `<p class="kicker center">Night ${M.day}</p><h2 class="center">${head}</h2>${clock}${ids.length ? list(ids, mp.act, 'mact') : ''}${note}${mp.act && mp.role !== 'mafia' && !(mp.role === 'detective') ? '<p class="center muted">Locked in. Wait for morning.</p>' : ''}${peek}`;
  } else if (M.phase === 'morning' || M.phase === 'verdict') {
    const L = M.last || {}, who = L.victim || L.out;
    body = `<div class="center"><p class="kicker">${M.phase === 'morning' ? 'Morning' : 'The vote'}</p>${who ? `<span class="av huge">${esc(P(who).av)}</span><h1 class="ptitle">${who === me.pid ? "That's you. You're out" : esc(P(who).name) + ' is out'}</h1>${L.role ? `<p class="rbig" style="--rc:${ROLES[L.role].color}">${ROLES[L.role].icon} ${ROLES[L.role].name}</p>` : ''}` : `<h1 class="ptitle">${M.phase === 'morning' ? (L.saved ? 'The Doctor saved someone!' : 'Nobody was hurt') : 'Nobody leaves today'}</h1>`}<p class="muted">Look at the TV.</p></div>${peek}`;
  } else if (M.phase === 'day') {
    body = `<div class="center"><p class="kicker">Day ${M.day}</p><h1 class="ptitle">Talk it over</h1>${clock}<p class="muted">Who's acting strange? Ask questions. The vote opens when the clock runs out.</p></div>${peek}`;
  } else if (M.phase === 'vote') {
    const voted = (M.voted || []).includes(me.pid);
    body = `<p class="kicker center">Day ${M.day} vote</p><h2 class="center">Who should leave town?</h2>${clock}${list(aliveIds.filter(id => id !== me.pid), mp.vote, 'mvote')}<p class="muted small center">${voted ? 'Vote in. You can still change it until the count.' : 'Most votes leaves. A tie means nobody does.'}</p>${peek}`;
  } else if (M.phase === 'end') {
    const won = (M.end.winner === 'mafia') === (mp.role === 'mafia');
    cls = M.end.winner === 'mafia' ? 'mnight' : 'mday';
    body = `<div class="center"><h1 class="ptitle">${M.end.winner === 'mafia' ? '🎩 The Mafia wins' : '🏠 The town wins'}</h1><p class="rbig" style="--rc:${r.color}">You were ${r.icon} ${r.name}</p><h2>${won ? 'You won! 🎉' : 'Better luck next game'}</h2></div>${M.roles ? `<div class="allroles">${Object.entries(M.roles).map(([id, ro]) => `<div><span>${esc(P(id).av)} ${esc(P(id).name)}</span><b class="rmini" style="--rc:${ROLES[ro].color}">${ROLES[ro].icon} ${ROLES[ro].name}</b></div>`).join('')}</div>` : ''}`;
  }
  app.innerHTML = frame(`<section class="pbody mafp-body">${body}</section>`, 'mafp ' + cls);

  // hold-to-reveal, so nobody glimpses a role over a shoulder
  const hold = (btn, show, hide) => { if (!btn) return; btn.addEventListener('pointerdown', e => { e.preventDefault(); show(); }); ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => btn.addEventListener(ev, hide)); btn.oncontextmenu = e => e.preventDefault(); };
  const rc = $('.rcard:not(.open)'); hold(rc, () => rc.classList.add('open'), () => rc.classList.remove('open'));
  hold($('#peek'), () => $('#peekcard').hidden = false, () => $('#peekcard').hidden = true);
  $('#gotit') && ($('#gotit').onclick = () => { send('mready'); $('#gotit').disabled = true; $('#gotit').textContent = 'Waiting for everyone…'; });
  $$('.mpick').forEach(b => b.onclick = () => {
    if (b.dataset.k === 'mact' && mp.act && mp.role !== 'mafia') return; // Doctor, Detective and citizens lock in
    $$('.mpick').forEach(x => x.classList.toggle('on', x === b)); send(b.dataset.k, { target: b.dataset.t }); if (navigator.vibrate) navigator.vibrate(25);
  });
  const cl = $('#pclock');
  if (cl) { const f = () => { const s = Math.max(0, Math.ceil((endAt - Date.now()) / 1000)); cl.textContent = pausedNow ? 'Paused' : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }; f(); clockT = setInterval(f, 500); }
}
