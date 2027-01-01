// Imposter, Sketch Relay, Charades and Hum It: the phone side.
import { $, $$, esc } from './shared.js';
import { ic, avi } from './icons.js';
import { feudKey, feudTick, vFeud, wireFeud } from './feud-phone.js';
import { PARTY, PALETTE, drawStrokes } from './party-host.js';

let endAt = 0, paused = false, clockT = 0, needT = 0, saveT = 0, lastCall = null, near = false;
// the drawing in progress survives screen refreshes
let draft = { key: '', strokes: [], color: 0, size: 1, sent: false }, typed = { key: '', v: '' };
const SIZES = [5, 12, 26];

export function partyClock(G) { endAt = Date.now() + (G?.leftMs || 0); paused = !!G?.paused; }
export function partyKey(S, me, pp) {
  const G = S.pg || {};
  if (G.kind === 'feud') return ['pg', 'feud', G.phase, G.paused, feudKey(S, me, pp)].join('|');
  const base = ['pg', G.kind, G.phase, G.paused, JSON.stringify(pp || null)];
  if (G.kind === 'imposter') base.push(G.round, G.turn, G.lap, (G.clues || []).length, (G.ready || []).includes(me.pid), (G.voted || []).includes(me.pid), G.out);
  if (G.kind === 'sketch') base.push(G.step, (G.done || []).includes(me.pid), G.rb, (G.faved || []).includes(me.pid));
  if (G.kind === 'charades' || G.kind === 'hum') base.push(G.t, G.actor, G.count, G.picking, G.pts, G.lastFoul);
  return base.join('|');
}

export function vParty({ S, me, pp, send, frame, app }) {
  const G = S.pg, P = id => S.players.find(p => p.id === id) || { name: '?', av: '' };
  clearInterval(clockT); lastCall = null; near = false;
  if (!G) { app.innerHTML = frame(`<section class="pbody center"><p class="muted">Getting the game ready…</p></section>`); return; }
  const g = PARTY[G.kind], pill = id => `<span class="pgp">${avi(P(id).av)}${esc(P(id).name)}</span>`;
  const clock = G.leftMs ? `<div class="pclock" id="ppclock"></div>` : '';
  const gain = G.gain?.[me.pid] && G.solo !== false ? `<p class="ppgain">+${G.gain[me.pid]} this ${G.kind === 'sketch' ? 'game' : 'round'}</p>` : '';
  const need = () => { clearTimeout(needT); needT = setTimeout(() => send('pneed'), 600); };
  let body = '', cls = 'ppg pp-' + G.kind + (G.host === me.pid ? ' fdhost' : '');
  const head = t => `<p class="kicker center">${ic(g.icon)} ${esc(g.name)}${t ? ' · ' + t : ''}</p>`;

  if (G.phase === 'end') body = `${head()}<div class="center"><span class="pgbadge">${ic('trophy')}</span><h1 class="ptitle">Game over</h1><p class="muted">Final scores are on the TV.</p></div>`;

  else if (G.kind === 'feud') body = vFeud({ S, me, pp, G, head, clock, pill, need });

  // ---------- Imposter ----------
  else if (G.kind === 'imposter') {
    if (!pp || pp.round !== G.round) { need(); body = `${head()}<p class="muted center">Getting your card…</p>`; }
    else {
      const imp = pp.role === 'imp';
      const face = `<div class="ppcard ${imp ? 'imp' : ''}"><small>Topic: ${esc(pp.cat)}</small>${imp ? `<b>You are ${pp.n > 1 ? 'an' : 'the'} imposter</b><span>Blend in. Listen to the clues and guess the word.</span>${pp.hint ? `<span class="pphint">Hint: ${esc(pp.hint)}</span>` : ''}${pp.mates?.length ? `<span class="pphint">${pp.mates.length > 1 ? 'Your partners' : 'Your partner'}: ${esc(pp.mates.join(', '))}</span>` : ''}` : `<span>The secret word</span><b>${esc(pp.word)}</b><span>${pp.n > 1 ? `${pp.n} of you don't` : "One of you doesn't"} know it.</span>`}</div>`;
      const peek = `<div class="ppflip" id="ppflip"><div class="ppback">${ic('eye')}<b>Hold to see your card</b><small>Keep it hidden from others</small></div>${face}</div>`;
      const clues = `<ol class="ppclues">${G.order.map((id, i) => { const mine = G.clues.filter(c => c.id === id); return `<li class="${G.phase === 'clue' && G.turn === i ? 'now' : ''}">${pill(id)}<span>${mine.map(c => `<b>${esc(c.text || 'said it')}</b>`).join('')}</span></li>`; }).join('')}</ol>`;
      if (G.phase === 'deal') { const ready = G.ready.includes(me.pid); body = `${head(`Round ${G.round} of ${G.of}`)}${peek}<button class="btn big full" id="ppready" ${ready ? 'disabled' : ''}>${ready ? 'Waiting for everyone…' : 'Got it, ready'}</button>`; }
      else if (G.phase === 'clue') {
        const mine = G.order[G.turn] === me.pid;
        if (mine && G.typed) body = `${head('Your turn')}${clock}<h1 class="ptitle center">Give a one-word clue</h1>${peek}<input class="ppin" id="ppclue" maxlength="24" placeholder="Your clue" autocomplete="off" autocapitalize="sentences"><button class="btn big full" id="ppsend">${ic('send')} Send clue</button>`;
        else if (mine) body = `${head('Your turn')}${clock}<h1 class="ptitle center">Say one word out loud</h1>${peek}<button class="btn big full" id="ppsaid">${ic('check')} Done, I said it</button>`;
        else body = `${head(`Lap ${G.lap} of ${G.laps}`)}${clock}<p class="center"><b>${esc(P(G.order[G.turn]).name)}</b> is giving a clue</p>${peek}${clues}`;
      } else if (G.phase === 'talk') body = `${head('Talk it over')}${clock}<p class="center">Who's faking it? Talk, then vote.</p>${peek}${clues}`;
      else if (G.phase === 'vote') {
        const voted = G.voted.includes(me.pid);
        body = voted ? `${head('Vote')}${clock}<div class="center"><span class="pgbadge">${ic('check')}</span><p>Vote in. Waiting for the others.</p></div>`
          : `${head('Vote')}${clock}<h1 class="ptitle center">${pp.n > 1 ? 'Who is an imposter?' : 'Who is the imposter?'}</h1><div class="mlist">${G.order.filter(id => id !== me.pid).map(id => `<button class="mpick" data-vote="${esc(id)}"><span class="av">${avi(P(id).av)}</span><span>${esc(P(id).name)}<small>${esc(G.clues.filter(c => c.id === id).map(c => c.text).filter(Boolean).join(', '))}</small></span></button>`).join('')}<button class="mpick skip" data-vote="skip"><span class="av">${ic('x')}</span><span>Not sure, skip</span></button></div>`;
      } else if (G.phase === 'guess') {
        body = pp.opts ? `${head('Last chance')}${clock}<h1 class="ptitle center">You were caught! Guess the word</h1><div class="ppopts">${pp.opts.map(w => `<button class="ppopt" data-guess="${esc(w)}">${esc(w)}</button>`).join('')}</div>`
          : `${head()}${clock}<div class="center"><p><b>${esc(P(G.out).name)}</b> was caught and is guessing the word…</p></div>`;
      } else {
        const won = G.won, iWin = (won === 'imp' || won === 'steal') ? G.imps.includes(me.pid) : !G.imps.includes(me.pid);
        body = `${head(`Round ${G.round} of ${G.of}`)}<div class="center"><span class="pgbadge ${iWin ? '' : 'bad'}">${ic(iWin ? 'party-popper' : 'scan-eye')}</span><h1 class="ptitle">${won === 'crew' ? 'Imposter caught' : won === 'steal' ? 'Caught, but they guessed it' : 'The imposter escaped'}</h1><p>The word was <b>${esc(G.word)}</b>. ${G.imps.map(id => esc(P(id).name)).join(' and ')} ${G.imps.length > 1 ? 'were the imposters' : 'was the imposter'}.</p>${gain}</div>`;
      }
    }
  }

  // ---------- Sketch Relay ----------
  else if (G.kind === 'sketch') {
    const oi = (G.order || []).indexOf(me.pid), on = G.order?.length || 0;
    const passTo = on > 1 && oi >= 0 ? G.order[(oi + 1) % on] : null, getFrom = on > 1 && oi >= 0 ? G.order[(oi - 1 + on) % on] : null;
    const passLine = passTo ? `<p class="skpass">${ic('rotate-cw')} You pass to <b>${esc(P(passTo).name)}</b> and get pages from <b>${esc(P(getFrom).name)}</b></p>` : '';
    if (G.phase === 'pick') {
      if (!pp || pp.phase !== 'pick') { need(); body = `${head()}<p class="muted center">Getting your words…</p>`; }
      else body = pp.picked ? `${head()}${clock}<div class="center"><span class="pgbadge">${ic('check')}</span><p>You'll draw <b>${esc(pp.picked)}</b>. Waiting for the others.</p></div>`
        : `${head()}${clock}<h1 class="ptitle center">Pick what you'll draw</h1>${passLine}<div class="ppopts one">${pp.opts.map(w => `<button class="ppopt" data-pick="${esc(w)}">${esc(w)}</button>`).join('')}</div>`;
    } else if (G.phase === 'step') {
      const done = G.done.includes(me.pid);
      if (done) body = `${head(`Step ${G.step + 1} of ${G.T}`)}${clock}<div class="center"><span class="pgbadge">${ic('check')}</span><p>Sent to ${esc(passTo ? P(passTo).name : 'the next player')}! Waiting for ${G.order.length - G.done.length} more.</p></div><button class="btn ghost full" id="ppredo">${ic('undo-2')} Not done yet? Go back</button>${passLine}`;
      else if (!pp || pp.phase !== 'step' || pp.step !== G.step) { need(); body = `${head()}<p class="muted center">Passing you the next page…</p>`; }
      else if (pp.kind === 'draw') {
        body = `${head(`Step ${G.step + 1} of ${G.T}`)}${clock}<p class="ppwhat">Draw: <b>${esc(pp.input)}</b>${pp.from ? `<small>from ${esc(pp.from)}</small>` : ''}</p>
          <div class="ppfix"><button class="ppsize" id="ppundo">${ic('undo-2')} Undo</button><button class="ppsize" id="ppclear">${ic('trash-2')} Clear</button></div>
          <div class="ppcanvas"><canvas id="ppcv" width="800" height="600"></canvas></div>
          <div class="pptools"><div class="ppcolors">${PALETTE.map((c, i) => `<button class="ppcol ${i === PALETTE.length - 1 ? 'eraser' : ''}" data-col="${i}" style="--c:${c}" aria-label="${i === PALETTE.length - 1 ? 'Eraser' : 'Colour'}">${i === PALETTE.length - 1 ? ic('eraser') : ''}</button>`).join('')}</div>
          <div class="ppsizes">${SIZES.map((s, i) => `<button class="ppsize" data-size="${i}" aria-label="Brush size"><i style="--s:${4 + i * 7}px"></i></button>`).join('')}</div></div>
          <button class="btn big full" id="ppdone">${ic('send')} I'm done</button><p class="muted small center">No rush: when time runs out, your drawing is sent as it is.</p>`;
      } else {
        body = `${head(`Step ${G.step + 1} of ${G.T}`)}${clock}<p class="ppwhat">What is this?${pp.from ? `<small>drawn by ${esc(pp.from)}</small>` : ''}</p><div class="ppcanvas"><canvas id="ppview" width="800" height="600"></canvas></div><input class="ppin" id="ppguess" maxlength="40" placeholder="Your guess" autocomplete="off"><button class="btn big full" id="ppsendg">${ic('send')} Send guess</button><p class="muted small center">When time runs out, whatever you typed is sent.</p>`;
      }
    } else if (G.phase === 'fav') {
      const voted = G.faved.includes(me.pid), opts = (G.drawers || []).filter(id => id !== me.pid);
      body = voted || !opts.length ? `${head('Best sketch')}${clock}<div class="center"><p>${voted ? 'Vote in!' : 'Watch the TV.'}</p></div>`
        : `${head('Best sketch')}${clock}<h1 class="ptitle center">Whose sketch was best in this chain?</h1><div class="mlist">${opts.map(id => `<button class="mpick" data-fav="${esc(id)}"><span class="av">${avi(P(id).av)}</span><span>${esc(P(id).name)}</span></button>`).join('')}</div>`;
    } else body = `${head(`Chain ${G.rb + 1} of ${G.nb}`)}<div class="center"><span class="pgbadge">${ic('tv')}</span><h1 class="ptitle">Watch the TV</h1><p class="muted">Every chain is replayed there.</p>${gain}</div>`;
  }

  // ---------- Charades and Hum It ----------
  else {
    const actor = G.actor === me.pid, mine = S.players.find(p => p.id === me.pid), team = S.teams?.find(t => t.id === G.team), myTeam = !G.solo && mine?.team === G.team;
    const verb = G.kind === 'hum' ? 'Hum' : 'Act';
    if (G.phase === 'ready') body = actor ? `${head(`Turn ${G.t + 1} of ${G.of}`)}<div class="center"><span class="pgbadge">${ic(g.icon)}</span><h1 class="ptitle">You're up!</h1><p>${G.kind === 'hum' ? 'Hum the song you get. No words, no lyrics.' : 'Act out what you get. No talking, no pointing at things.'} ${G.choose ? 'Pick easy, medium or hard for each card.' : ''}</p></div><button class="btn big full" id="ppstart">${ic('play')} Start my turn</button>`
      : `${head(`Turn ${G.t + 1} of ${G.of}`)}<div class="center"><p class="pgbig">${pill(G.actor)}</p><p>${G.solo ? 'is up next. Get ready to guess out loud!' : myTeam ? 'is up for your team. Get ready to guess!' : `is up for ${esc(team?.name || 'the other team')}. You'll see the card on your phone, so keep it quiet!`}</p></div>`;
    else if (G.phase === 'play') {
      if (actor) {
        const card = pp?.card;
        if (G.picking && card) body = `${head()}${clock}<h1 class="ptitle center">Who guessed it?</h1><p class="center muted">${esc(card.text)}</p><div class="mlist">${S.players.filter(p => p.id !== me.pid).map(p => `<button class="mpick" data-who="${esc(p.id)}"><span class="av">${avi(p.av)}</span><span>${esc(p.name)}</span></button>`).join('')}</div>`;
        else if (!card && G.choose) body = `${head(`${G.count} guessed · ${G.pts} points`)}${clock}<h1 class="ptitle center">Next card</h1><div class="pplevels"><button data-lvl="easy"><b>Easy</b><small>1 point</small></button><button data-lvl="medium"><b>Medium</b><small>2 points</small></button><button data-lvl="hard"><b>Hard</b><small>3 points</small></button></div><button class="btn ghost full" id="ppdoneturn">End my turn</button>`;
        else if (!card) { need(); body = `${head()}${clock}<p class="muted center">Drawing a card…</p>`; }
        else body = `${head(`${G.count} guessed · ${G.pts} points`)}${clock}${G.lastFoul ? `<p class="pphint">${ic('flag')} The other team called a foul on the last card.</p>` : ''}<div class="ppcard act lv-${card.level}"><small>${esc(card.cat)} · ${card.level} · ${card.pts} point${card.pts > 1 ? 's' : ''}</small><b>${esc(card.text)}</b>${card.by ? `<span>${esc(card.by)}</span>` : ''}</div><p class="center muted small">${verb} it. ${G.kind === 'hum' ? 'No words!' : 'No talking!'}</p><div class="ppacts"><button class="btn ghost" id="ppskip">${ic('skip-forward')} Skip</button><button class="btn big" id="ppgot">${ic('check')} Got it</button></div>`;
      } else if (!G.solo && !myTeam) {
        const card = pp?.judge ? pp.card : null;
        body = card ? `${head(`${esc(team?.name || 'They')} · ${G.count} guessed`)}${clock}<p class="center muted small">${ic('eye-off')} Only your team sees this. Don't give it away!</p><div class="ppcard act lv-${card.level}"><small>${esc(card.cat)} · ${card.level} · ${card.pts} point${card.pts > 1 ? 's' : ''}</small><b>${esc(card.text)}</b>${card.by ? `<span>${esc(card.by)}</span>` : ''}</div><p class="center muted small">Tap when they say it. Foul if ${G.kind === 'hum' ? 'the hummer sings words' : 'the actor talks or mouths words'}.</p><div class="ppacts"><button class="btn ghost" id="ppfoul">${ic('flag')} Foul</button><button class="btn big" id="ppok">${ic('check')} They got it</button></div>`
          : `${head()}${clock}<div class="center"><p class="pgbig">${pill(G.actor)}</p><h1 class="ptitle">Shh, watch closely</h1><p class="muted">${G.choose ? 'They are picking the next card.' : 'Getting the next card…'}</p></div>`;
        if (!card) need();
      } else body = `${head()}${clock}<div class="center"><p class="pgbig">${pill(G.actor)}</p><h1 class="ptitle">Guess out loud!</h1><p class="muted">${G.solo ? 'Shout it out. The first one right scores too.' : 'The other team has the answer and will tap when you get it.'}</p><p class="muted">${G.count} guessed so far</p></div>`;
    } else body = `${head(`Turn ${G.t + 1} of ${G.of}`)}<div class="center"><h1 class="ptitle">Time!</h1><p>${!G.solo && team ? `${esc(team.name)} scored` : `${pill(G.actor)} scored`} <b>${G.pts}</b> point${G.pts === 1 ? '' : 's'}.</p>${G.nextActor === me.pid ? `<p class="pphint">You're up next. Get ready!</p>` : ''}${gain}</div>`;
  }

  app.innerHTML = frame(`<section class="pbody">${body}</section>`, cls);
  wire({ G, send, pp });
  if (G.kind === 'feud') wireFeud({ G, pp, send, me });
  if (G.leftMs) { const tickC = () => { const el = $('#ppclock'); if (!el) return clearInterval(clockT); const s = Math.ceil(Math.max(0, endAt - Date.now()) / 1000); el.textContent = paused ? 'Paused' : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; el.classList.toggle('hurry', s <= 10); if (!paused && G.kind === 'feud') feudTick(endAt - Date.now()); if (!paused && lastCall) {
    // time is nearly up: the TV gets the page as it is, then once more at zero, and the page closes
    if (s > 2) near = false; else if (!near) { near = true; lastCall(); }
    if (endAt - Date.now() <= 50) { const f = lastCall; lastCall = null; clearTimeout(saveT); f(); const b = $('#ppdone') || $('#ppsendg'); if (b) { b.disabled = true; b.textContent = "Time's up! Sent as it is"; } const c = $('#ppcv'), g = $('#ppguess'); if (c) c.style.pointerEvents = 'none'; if (g) g.readOnly = true; }
  } }; tickC(); clockT = setInterval(tickC, 250); }
}

function wire({ G, send, pp }) {
  const on = (sel, f) => { const e = $(sel); if (e) e.onclick = f; };
  const flip = $('#ppflip');
  if (flip) { const show = v => e => { e.preventDefault?.(); flip.classList.toggle('open', v); }; flip.onpointerdown = show(true); flip.onpointerup = flip.onpointerleave = flip.onpointercancel = show(false); flip.oncontextmenu = e => e.preventDefault(); }
  on('#ppready', () => send('pready'));
  const clue = $('#ppclue');
  if (clue) { const key = 'c' + G.round + G.turn + G.lap; if (typed.key === key) clue.value = typed.v; clue.oninput = () => typed = { key, v: clue.value }; const go = () => { const v = clue.value.trim(); if (!v) return clue.focus(); send('pclue', { text: v }); typed = { key: '', v: '' }; }; on('#ppsend', go); clue.onkeydown = e => { if (e.key === 'Enter') go(); }; }
  on('#ppsaid', () => send('pclue', { text: '' }));
  $$('[data-vote]').forEach(b => b.onclick = () => { $$('[data-vote]').forEach(x => x.disabled = true); b.classList.add('on'); send('pvote', { target: b.dataset.vote }); });
  $$('[data-guess]').forEach(b => b.onclick = () => { $$('[data-guess]').forEach(x => x.disabled = true); b.classList.add('on'); send('pguess', { w: b.dataset.guess }); });
  $$('[data-pick]').forEach(b => b.onclick = () => { $$('[data-pick]').forEach(x => x.disabled = true); b.classList.add('on'); send('ppick', { w: b.dataset.pick }); });
  $$('[data-fav]').forEach(b => b.onclick = () => { $$('[data-fav]').forEach(x => x.disabled = true); b.classList.add('on'); send('pfav', { target: b.dataset.fav }); });
  on('#ppstart', () => send('pstart'));
  $$('[data-lvl]').forEach(b => b.onclick = () => { $$('[data-lvl]').forEach(x => x.disabled = true); send('plvl', { level: b.dataset.lvl }); });
  on('#ppgot', () => { navigator.vibrate?.(20); send('pgot', { cid: pp?.card?.id }); });
  on('#ppok', () => { navigator.vibrate?.(20); send('pgot', { cid: pp?.card?.id }); });
  on('#ppfoul', () => { navigator.vibrate?.([20, 40, 20]); send('pfoul', { cid: pp?.card?.id }); });
  on('#ppskip', () => send('pskip'));
  on('#ppredo', () => { $('#ppredo').disabled = true; send('predo', { step: G.step }); });
  on('#ppdoneturn', () => send('pdone'));
  $$('[data-who]').forEach(b => b.onclick = () => send('pgot', { guesser: b.dataset.who }));
  const view = $('#ppview'); if (view && pp) drawStrokes(view, pp.input);
  const gs = $('#ppguess');
  if (gs) { const key = 'g' + G.step, save = () => { if (typed.key === key) keep(send, G.step, typed.v.trim()); }; lastCall = save; if (typed.key === key) gs.value = typed.v; gs.oninput = () => { typed = { key, v: gs.value }; clearTimeout(saveT); saveT = setTimeout(save, 900); }; const go = () => { const v = gs.value.trim(); if (!v) return gs.focus(); send('psub', { step: G.step, d: v }); typed = { key, v }; }; on('#ppsendg', go); gs.onkeydown = e => { if (e.key === 'Enter') go(); }; }
  const cv = $('#ppcv'); if (cv) { sketchPad(cv, G, send); lastCall = () => draft.key === 'd' + G.step && draft.strokes.length && keep(send, G.step, draft.strokes); }
}

// send the page as it is now, unless the TV already has exactly this
let kept = '';
function keep(send, step, d) { const k = step + JSON.stringify(d); if (k === kept) return; kept = k; send('psave', { step, d }); }

// the drawing pad: smooth lines, a few colours and sizes, undo and clear
function sketchPad(cv, G, send) {
  const key = 'd' + G.step;
  if (draft.key !== key) draft = { key, strokes: [], color: 0, size: 1 };
  const paint = () => drawStrokes(cv, draft.strokes);
  const mark = () => { $$('[data-col]').forEach(b => b.classList.toggle('on', +b.dataset.col === draft.color)); $$('[data-size]').forEach(b => b.classList.toggle('on', +b.dataset.size === draft.size)); };
  paint(); mark();
  $$('[data-col]').forEach(b => b.onclick = () => { draft.color = +b.dataset.col; mark(); });
  $$('[data-size]').forEach(b => b.onclick = () => { draft.size = +b.dataset.size; mark(); });
  const save = () => { clearTimeout(saveT); saveT = setTimeout(() => keep(send, G.step, draft.strokes), 1200); };
  $('#ppundo').onclick = () => { if (!draft.strokes.length && draft.back) { draft.strokes = draft.back; draft.back = null; } else draft.strokes.pop(); paint(); save(); };
  $('#ppclear').onclick = () => { if (draft.strokes.length) draft.back = draft.strokes; draft.strokes = []; paint(); save(); };
  let cur = null;
  const pt = e => { const r = cv.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * 800), Math.round((e.clientY - r.top) / r.height * 600)]; };
  cv.onpointerdown = e => { e.preventDefault(); cv.setPointerCapture(e.pointerId); const [x, y] = pt(e); const w = SIZES[draft.size] * (draft.color === PALETTE.length - 1 ? 2.2 : 1); cur = { c: draft.color, w: Math.round(w), p: [x, y] }; draft.back = null; draft.strokes.push(cur); paint(); };
  cv.onpointermove = e => {
    if (!cur) return; e.preventDefault();
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const ev of evs) { const [x, y] = pt(ev), p = cur.p, lx = p[p.length - 2], ly = p[p.length - 1]; if (Math.hypot(x - lx, y - ly) >= 3 && p.length < 3000) p.push(x, y); }
    paint();
  };
  cv.onpointerup = cv.onpointercancel = () => { if (cur) save(); cur = null; };
  $('#ppdone').onclick = () => { $('#ppdone').disabled = true; send('psub', { step: G.step, d: draft.strokes }); };
}
