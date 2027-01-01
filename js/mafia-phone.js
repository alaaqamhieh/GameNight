// Mafia mode, phone side: your secret role card, night choices, votes.
import { $, $$, esc } from './shared.js';
import { roleView } from './mafia-host.js';
import { themeOf } from './mafia-themes.js';
import { sceneSVG, splashSVG, roseSVG } from './mafia-scenes.js';
import { ic, avi } from './icons.js';

let clockT = 0, endAt = 0, pausedNow = false;
export function mafiaClock(M) { endAt = Date.now() + (M?.leftMs || 0); pausedNow = !!M?.paused; }
export function mafiaKey(S, me, mp) {
  const M = S.maf || {};
  return ['maf', M.phase, M.day, M.theme, JSON.stringify(mp || null), (M.ready || []).includes(me.pid), (M.voted || []).includes(me.pid), JSON.stringify(M.alive || {}), M.paused, JSON.stringify(M.acc || {})].join('|');
}

export function vMafia({ S, me, mp, send, frame, app }) {
  const M = S.maf, P = id => S.players.find(p => p.id === id) || { name: '?', av: '' };
  clearInterval(clockT);
  if (!mp) { app.innerHTML = frame(`<section class="pbody center"><h1 class="ptitle">Mafia is on</h1><p class="muted">Next round ⏳</p><p class="mline-p">${esc(M.line || '')}</p></section>`, 'mafp mnight'); return; }
  const th = themeOf(M.theme), RV = k => roleView(M.theme, k), r = RV(mp.role), who = M.who?.[me.pid] || '', aliveMe = !!M.alive[me.pid], aliveIds = Object.keys(M.alive).filter(id => M.alive[id]);
  const B = 'Mafia', Bs = 'the Mafia';
  // the role card: your character in the story on top, your secret role underneath (hold to see)
  const card = (open) => `<div class="rcard th-${M.theme} ${open ? 'open' : ''}" style="--rc:${r.color}"><div class="rback"><span class="rbart">${sceneSVG(M.theme, 'night')}</span>${ic('moon', 'big')}<b>Hold to see</b><small>${esc(th.town)}</small></div><div class="rfront">${who ? `<p class="rwho">You are ${esc(who)}</p>` : ''}<span class="ricon">${r.icon}</span><h2>${r.name}</h2><p>${esc(r.blurb)}</p>${mp.mates?.length ? `<p class="mates">Your partners: ${mp.mates.map(m => `<b>${esc(m.name)}</b>${m.alive ? '' : ' (out)'}`).join(', ')}</p>` : mp.role === 'mafia' ? `<p class="mates">You are the only ${esc(B)}. Good luck.</p>` : ''}</div></div>`;
  const peek = `<button class="peekbtn" id="peek">${ic('eye')} Hold to peek at your role</button><div class="peekcard" id="peekcard" hidden>${card(true)}</div>`;
  const clock = M.leftMs ? `<div class="pclock" id="pclock"></div>` : '';
  const list = (ids, chosen, kind) => `<div class="mlist">${ids.map(id => { const p = P(id); return `<button class="mpick ${chosen === id ? 'on' : ''}" data-t="${esc(id)}" data-k="${kind}"><span class="av">${avi(p.av)}</span><span>${esc(p.name)}${id === me.pid ? ' (you)' : ''}<small>${esc(M.who?.[id] || '')}</small></span></button>`; }).join('')}${kind === 'mvote' ? `<button class="mpick skip ${chosen === 'skip' ? 'on' : ''}" data-t="skip" data-k="mvote"><span class="av">${ic('skip-forward')}</span><span>Skip, I'm not sure</span></button>` : ''}</div>`;
  const roleMini = ro => { const v = RV(ro); return `<b class="rmini" style="--rc:${v.color}">${v.icon} ${v.name}</b>`; };
  let body = '', cls = 'mday';

  if (M.phase === 'deal') {
    cls = 'mnight';
    const ready = (M.ready || []).includes(me.pid);
    body = `<p class="kicker center">${esc(th.town)} · your secret role</p>${card(false)}<button class="btn big full" id="gotit" ${ready ? 'disabled' : ''}>${ready ? 'Waiting for everyone…' : 'Got it'}</button>`;
  } else if (!aliveMe && M.phase !== 'end') {
    cls = 'mnight';
    body = `<div class="center"><span class="av huge">${ic('ghost')}</span><h1 class="ptitle">You're out</h1><p class="muted">You can watch every secret now. Not a word to the living.</p></div>${mp.all ? `<div class="allroles">${Object.entries(mp.all).map(([id, ro]) => `<div class="${M.alive[id] ? '' : 'gone'}"><span>${avi(P(id).av)} ${esc(P(id).name)}</span>${roleMini(ro)}</div>`).join('')}</div>` : ''}`;
  } else if (M.phase === 'night') {
    cls = 'mnight';
    // every phone looks alike at night: same heading, same list, so a glance over a shoulder gives nothing away
    const others = aliveIds.filter(id => id !== me.pid);
    let hint = '', ids = others, note = '';
    if (mp.role === 'mafia') { hint = `Who should ${esc(Bs)} remove tonight?`; ids = aliveIds.filter(id => !(mp.mates || []).some(m => m.id === id) && id !== me.pid); note = mp.picks?.length ? `<div class="mnote">${mp.picks.map(x => `<div><b>${esc(x.by)}</b> wants <b>${esc(x.target)}</b></div>`).join('')}<small>Agree on one name. If you split, the TV picks one of your choices.</small></div>` : '<p class="muted small center">Your partners see your pick live.</p>'; }
    else if (mp.role === 'doctor') { hint = 'Who will you protect tonight?'; ids = aliveIds; }
    else if (mp.role === 'detective') {
      const today = (mp.inv || []).find(x => x.day === M.day);
      hint = today ? 'Your finding tonight' : 'Who will you look into?';
      if (today) { ids = []; note = `<div class="finding ${today.mafia ? 'bad' : 'good'}"><b>${esc(today.name)}</b> is ${today.mafia ? `<u>${esc(B)}</u>` : `not ${esc(B)}`}</div>`; }
      const past = (mp.inv || []).filter(x => x.day !== M.day);
      if (past.length) note += `<div class="mnote"><small>Earlier nights</small>${past.map(x => `<div>Night ${x.day}: <b>${esc(x.name)}</b> ${x.mafia ? `is ${esc(B)}` : `is not ${esc(B)}`}</div>`).join('')}</div>`;
    } else { hint = 'Who do you trust the least?'; }
    body = `<p class="kicker center">Night ${M.day}</p><h2 class="center">Tap a name</h2><p class="center small muted">${hint}</p>${clock}${ids.length ? list(ids, mp.act, 'mact') : ''}${note}${mp.act && mp.role !== 'mafia' && mp.role !== 'detective' ? `<p class="center muted">${ic('check')} Locked in</p>` : ''}${peek}`;
  } else if (M.phase === 'morning' || M.phase === 'verdict' || M.phase === 'last') {
    const L = M.last || {}, gone = L.victim || L.out;
    const art = gone ? `<div class="mvictim p">${M.blood ? splashSVG(L.seed || 1) : roseSVG()}<span class="av huge">${avi(P(gone).av)}</span></div>` : '';
    const title = M.phase === 'last' ? (gone === me.pid ? 'Your last words' : `${esc(P(gone).name)}'s last words`) : gone ? (gone === me.pid ? "That's you. You're out" : esc(P(gone).name) + ' is out') : M.phase === 'morning' ? (L.saved ? 'Someone was saved!' : 'Nobody was hurt') : 'Nobody leaves today';
    body = `<div class="center"><p class="kicker">${M.phase === 'morning' ? 'Morning' : M.phase === 'last' ? 'Before they go' : 'The vote'}</p>${art}<h1 class="ptitle">${title}</h1>${L.role && M.phase !== 'last' ? `<p class="rbig" style="--rc:${RV(L.role).color}">${RV(L.role).icon} ${RV(L.role).name}</p>` : ''}<p class="muted">Look at the TV.</p></div>${peek}`;
  } else if (M.phase === 'day') {
    // point the finger: everyone sees on the TV who suspects whom; change or take it back any time
    body = `<div class="center"><p class="kicker">Day ${M.day}</p><h1 class="ptitle">Talk it over</h1>${clock}</div><h3 class="center">Point the finger</h3>${list(aliveIds.filter(id => id !== me.pid), mp.acc, 'maccuse')}${mp.acc ? `<button class="btn ghost full" id="munacc">Take it back</button>` : ''}${peek}`;
  } else if (M.phase === 'vote') {
    const voted = (M.voted || []).includes(me.pid);
    body = `<p class="kicker center">Day ${M.day} vote</p><h2 class="center">Who should leave ${esc(th.town)}?</h2>${clock}${list(aliveIds.filter(id => id !== me.pid), mp.vote, 'mvote')}<p class="muted small center">${voted ? 'Voted' : ''}</p>${peek}`;
  } else if (M.phase === 'end') {
    const won = (M.end.winner === 'mafia') === (mp.role === 'mafia');
    cls = M.end.winner === 'mafia' ? 'mnight' : 'mday';
    body = `<div class="center"><h1 class="ptitle">${M.end.winner === 'mafia' ? 'The Mafia wins' : 'The town wins'}</h1><p class="rbig" style="--rc:${r.color}">You were ${esc(who)}, the ${r.icon} ${r.name}</p><h2>${won ? 'You won!' : 'Better luck next game'}</h2></div>${M.roles ? `<div class="allroles">${Object.entries(M.roles).map(([id, ro]) => `<div><span>${avi(P(id).av)} ${esc(P(id).name)}</span>${roleMini(ro)}</div>`).join('')}</div>` : ''}`;
  }
  app.innerHTML = frame(`<div class="mpbg">${sceneSVG(M.theme, cls === 'mnight' ? 'night' : 'day')}</div><section class="pbody mafp-body">${body}</section>`, `mafp th-${M.theme} ` + cls);

  // hold-to-reveal, so nobody glimpses a role over a shoulder
  // a finger's touch events keep coming after the page starts to scroll (pointer events stop), so the role stays up until the finger lifts
  const hold = (btn, show, hide) => {
    if (!btn) return; let touch = false;
    btn.addEventListener('pointerdown', e => { touch = e.pointerType === 'touch'; e.preventDefault(); show(); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => btn.addEventListener(ev, () => touch || hide()));
    ['touchend', 'touchcancel'].forEach(ev => btn.addEventListener(ev, hide));
    btn.oncontextmenu = e => e.preventDefault();
  };
  const rc = $('.rcard:not(.open)'); hold(rc, () => rc.classList.add('open'), () => rc.classList.remove('open'));
  hold($('#peek'), () => $('#peekcard').hidden = false, () => $('#peekcard').hidden = true);
  $('#munacc') && ($('#munacc').onclick = () => send('maccuse', { target: null }));
  $('#gotit') && ($('#gotit').onclick = () => { send('mready'); $('#gotit').disabled = true; $('#gotit').textContent = 'Waiting for everyone…'; });
  $$('.mpick').forEach(b => b.onclick = () => {
    if (b.dataset.k === 'mact' && mp.act && mp.role !== 'mafia') return; // Doctor, Detective and citizens lock in
    if (b.dataset.k === 'maccuse' && mp.acc === b.dataset.t) return;
    $$('.mpick').forEach(x => x.classList.toggle('on', x === b)); send(b.dataset.k, { target: b.dataset.t }); if (navigator.vibrate) navigator.vibrate(25);
  });
  const cl = $('#pclock');
  if (cl) { const f = () => { const s = Math.max(0, Math.ceil((endAt - Date.now()) / 1000)); cl.textContent = pausedNow ? 'Paused' : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }; f(); clockT = setInterval(f, 500); }
}
