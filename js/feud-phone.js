// Khalto Says, phone side: buzzer, one-line answers, the Last Five, and the answer sheet of a person who hosts.
import { $, $$, esc } from './shared.js';
import { ic } from './icons.js';
import { fx } from './fx.js';
import { dupText } from './content-feud.js';

// what is being typed survives screen updates
let draft = { key: '', v: '' }, livePP = null, lastTick = null;
const teamOf = (S, id) => S.teams?.find(t => t.id === S.players.find(p => p.id === id)?.team);

// only what this phone shows, so that other people's moves never redraw it while someone is typing
export function feudKey(S, me, pp) {
  livePP = pp; const G = S.pg, mine = teamOf(S, me.pid)?.id;
  if (G.phase === 'fplay') return [G.fp[G.fk] === me.pid ? !!pp?.fq : 'watch', G.fk].join();
  return [G.host, G.qn, G.ans, G.side, G.strikes, (G.facers || []).join(), (G.bz || []).includes(me.pid), G.ans === me.pid ? G.dup?.n : '', (G.sent || []).includes(mine), G.beat?.kind, G.beat?.pid, G.win, G.fr, G.fk, me.pid === G.host ? G.at + JSON.stringify(pp) : ''].join('|');
}
// runs four times a second with the time left: sends what was typed when the clock runs out
export const feudTick = ms => lastTick?.(ms);

export function vFeud({ S, me, pp, G, head, clock, pill, need }) {
  lastTick = null;
  const mine = teamOf(S, me.pid), team = id => S.teams.find(t => t.id === id), isHost = G.host === me.pid, up = G.ans === me.pid;
  const q = G.text ? `<p class="fdq">${esc(G.text)}</p>` : '', watch = (t, s = '') => `${head(G.sd ? 'Sudden death' : `Question ${G.qn}`)}${q}<div class="center"><h1 class="ptitle">${t}</h1>${s ? `<p class="muted">${s}</p>` : ''}</div>`;
  // the phone's own keyboard (Alaa's choice for this game): the question and the box stay at the top, above it
  const box = (id, hint, k = '') => `<form class="fdform" id="${id}" data-k="${k}"><input class="ppin" id="fdin" maxlength="40" placeholder="${hint}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="send" aria-label="Your answer"><button class="btn big">${ic('send')}Send</button></form>`;
  const type = (t, sub, k) => `${clock}${q}${box('fdform', 'Your answer', k)}<h1 class="ptitle center">${t}</h1>${sub ? `<p class="center fdsub">${sub}</p>` : ''}`;
  if (isHost) return hostView({ G, pp, head, clock, q, pill, need, team });
  if (G.phase === 'intro') return `${head()}<div class="center"><span class="pgbadge">${ic('megaphone')}</span><h1 class="ptitle">Guess the popular answers</h1><p class="muted">What would most people say? ${G.host ? 'Say your answers out loud.' : 'You type your answers here.'}</p></div>`;
  if (G.phase === 'read' || G.phase === 'buzz') {
    if (!G.facers.includes(me.pid)) return watch(G.phase === 'buzz' ? 'Who buzzes first?' : 'Listen to the question', `${G.facers.map(pill).join(' ')}`);
    return `${head('You are up!')}${q}<button class="fdbuzz" id="fdbuzz" ${G.phase === 'buzz' ? '' : 'disabled'}>${G.phase === 'buzz' ? 'BUZZ!' : 'Wait…'}</button><p class="center muted">${G.phase === 'buzz' ? 'Tap it first!' : 'It lights up when the question has been read.'}</p>`;
  }
  if (G.phase === 'face') {
    if (up) return G.host ? watch('Say your answer!', 'Out loud, right now.') : type('Your answer, quick!', G.dup ? dupText(G.dup, 'is already on the board.') : '', 'f' + G.qn);
    return G.facers.includes(me.pid) ? watch('Get ready', 'If it is not the number one answer, you can beat it.') : watch(`${pill(G.ans)}`, 'is answering. No helping!');
  }
  if (G.phase === 'choose') return up ? `${head()}${clock}${q}<h1 class="ptitle center">You won the board!</h1><button class="btn big full" data-fdplay="0">${ic('play')}Play it</button><button class="btn big full ghost" data-fdplay="1">${ic('skip-forward')}Pass it to the others</button><p class="center muted small">Play: your team finds the answers. Pass: they have to.</p>` : watch('Play or pass?', `${pill(G.ans)} is deciding. Shout at them!`);
  if (G.phase === 'play') {
    if (up) { const dup = G.dup ? dupText(G.dup, 'is already on the board.') : G.strikes === 2 ? 'Two strikes. Careful!' : ''; return G.host ? watch('Your turn! Say it out loud', dup) : type('Your turn!', dup, 'p' + G.qn + G.strikes + G.n); }
    return mine?.id === G.side ? watch(`${pill(G.ans)}`, 'is answering. Think of yours, and no helping!') : watch(`${pill(G.ans)}`, `Strike ${Math.min(3, G.strikes + 1)} ${G.strikes === 2 ? 'and you can steal! Agree on your answer, quietly.' : 'is coming. Get your steal ready, quietly.'}`);
  }
  if (G.phase === 'steal') {
    const s = G.sq.find(x => x.t === mine?.id);
    if (!s) return watch('Cross your fingers', 'They are trying to steal your points.');
    if (G.host) return G.ans === me.pid ? watch('Steal it! Say one answer', 'Ask your team first.') : watch(G.ans === s.pid ? 'Help your team!' : 'Wait for your turn', `${pill(s.pid)} answers for your team.`);
    if (G.sent.includes(s.t)) return watch('Answer sent', 'Keep it secret.');
    return s.pid === me.pid ? type('Steal it!', 'One answer for your whole team. Ask them, quietly.', 's' + G.qn) : watch('Whisper your answer', `${pill(s.pid)} types one answer for your team.`);
  }
  if (G.phase === 'beat') {
    const b = G.beat || {};
    if (b.kind === 'steal') return watch(b.t ? b.t === mine?.id ? 'You stole it!' : 'Stolen!' : 'No steal!');
    return watch(b.kind === 'hit' ? `+${b.pts}` : b.n ? `Strike ${b.n}` : 'Not on the board', `${pill(b.pid)}${b.text ? ` said <b>${esc(b.text)}</b>` : ''}`);
  }
  if (G.phase === 'round') return watch(G.champ ? G.champ === mine?.id ? 'Your team wins the game!' : `${esc(team(G.champ)?.name || '')} wins the game` : G.win === mine?.id ? `Your team wins ${G.won}!` : G.win ? `${esc(team(G.win)?.name)} wins ${G.won}` : 'Nobody got it', { steal: 'They stole it, and the winner takes all the points.', hold: 'Nobody stole it, and the winner takes all the points.', sweep: 'Every answer was found.', sudden: 'Sudden death, number one answer.' }[G.why] || 'See every answer on the TV.');
  if (G.phase === 'fintro') {
    const now = G.fp[G.fk] === me.pid, later = !G.fk && G.fp[1] === me.pid;
    return `${head('The Last Five')}<div class="center"><span class="pgbadge">${ic('timer')}</span><h1 class="ptitle">${now ? 'You are up!' : later ? 'Leave the room!' : 'Watch the TV'}</h1><p class="muted">${now ? `Five quick questions, ${G.fk ? 50 : 45} seconds. Type the most popular answer you can think of.` : later ? 'No listening, no peeking. You answer the same questions next.' : `Only the winning team plays, and they need 200 points. ${pill(G.fp[G.fk])} goes ${G.fk ? 'next' : 'first'}.`}</p></div>`;
  }
  if (G.phase === 'fplay') {
    if (G.fp[G.fk] !== me.pid) return `${head('The Last Five')}${clock}<div class="center"><h1 class="ptitle">${!G.fk && G.fp[1] === me.pid ? 'Stay out of the room!' : 'Shh!'}</h1><p class="muted">${!G.fk && G.fp[1] === me.pid ? 'You are next. No listening!' : `${pill(G.fp[G.fk])} is typing. No helping!`}</p></div>`;
    if (!pp?.fq) { need(); return `${head()}<p class="muted center">Getting your questions…</p>`; }
    return `${clock}<div class="fddots" id="fddots"></div><p class="fdq" id="fdfq"></p>${box('fdfast', 'First thing you think of')}<p class="center fdsub" id="fdnote"></p><button class="btn small ghost fdskip" id="fdskip">Skip, come back later</button>`;
  }
  return `${head('The Last Five')}<div class="center"><h1 class="ptitle">${G.fr >= G.steps && !G.more ? `${G.total} points${G.total >= 200 ? '. Legends!' : ''}` : 'Watch the TV'}</h1></div>`;
}

// the person hosting: question to read out, every answer with a button, and one button for a strike
function hostView({ G, pp, head, q, pill, need, team }) {
  const next = t => `<button class="btn big full" data-fdh="next">${t}</button>`, undo = pp?.undo ? `<button class="btn ghost full" data-fdh="undo">${ic('undo-2')}Undo last call</button>` : '';
  const top = head('You are the host'), secret = `<p class="center muted small">${ic('eye-off')} Keep this screen to yourself.</p>`;
  if (G.phase === 'intro') return `${top}<h1 class="ptitle center">You run the show</h1><p class="center">You read the questions and you see all the answers. Players say theirs out loud. Tap the one you hear, or tap Strike.</p>${next('First question')}`;
  if (G.phase === 'end') return '';
  if (G.phase === 'fintro') return `${top}<h1 class="ptitle center">The Last Five</h1><p class="center">${G.fk ? `Call ${pill(G.fp[1])} back. Same questions, no repeating.` : `${pill(G.fp[0])} goes first and types on their phone. ${G.fp[1] ? `Send ${pill(G.fp[1])} out of the room.` : ''}`}</p>${next('Start the clock')}`;
  if (G.phase === 'fplay') return `${top}<h1 class="ptitle center">${pill(G.fp[G.fk])} is typing</h1><p class="center muted">You show the answers one by one after this.</p>`;
  if (G.phase === 'frev') return `${top}<h1 class="ptitle center">${G.total} points</h1>${next(G.fr < G.steps ? 'Show next answer' : G.more ? 'Bring back the second player' : 'Final scores')}`;
  if (!pp?.a || pp.qn !== G.qn) { need(); return `${top}<p class="muted center">Getting the answers…</p>`; }
  const live = ['face', 'play', 'steal'].includes(G.phase);
  const sheet = `<div class="fdsheet">${pp.a.map(([t, p, on], i) => `<button data-fdhit="${i}" ${on || !live ? 'disabled' : ''} class="${on ? 'on' : ''}"><b>${esc(t)}</b><span>${on ? ic('check') : p}</span></button>`).join('')}</div>`;
  const say = { read: 'Read the question out loud', buzz: 'Waiting for a buzz…', face: `${pill(G.ans)} buzzed. What did they say?`, choose: `${pill(G.ans)}: play or pass?`, play: `${pill(G.ans)} is answering`, steal: `${pill(G.ans)} can steal for ${esc(team(G.sq?.find(x => x.pid === G.ans)?.t)?.name || 'their team')}`, beat: '', round: `${esc(team(G.win)?.name || 'Nobody')} wins ${G.won}` }[G.phase];
  const act = G.phase === 'read' ? next(`${ic('bell')}Open the buzzers`) : G.phase === 'choose' ? `<div class="ppacts"><button class="btn big" data-fdplay="0">Play</button><button class="btn big ghost" data-fdplay="1">Pass</button></div>`
    : live ? `<button class="btn big bad full" data-fdh="miss">${ic('x')}${G.phase === 'play' ? `Strike ${G.strikes + 1}` : 'Not on the board'}</button>` : G.phase === 'round' ? next(G.champ ? G.fast ? 'The Last Five' : 'Final scores' : 'Next question') : '';
  return `${top}${q}<p class="center fdsub">${say}</p>${sheet}${act}${undo}${secret}`;
}

export function wireFeud({ G, pp, send, me }) {
  const S = (k, x = {}) => send('pfd', { k, at: G.at, ...x });
  const bz = $('#fdbuzz'); if (bz) bz.onpointerdown = () => { if (bz.disabled) return; bz.disabled = true; bz.textContent = 'Buzzed!'; navigator.vibrate?.(60); S('buzz'); };
  $$('[data-fdplay]').forEach(b => b.onclick = () => { $$('[data-fdplay]').forEach(x => x.disabled = true); S('play', { pass: b.dataset.fdplay === '1' }); });
  const once = (b, f) => b.onclick = () => { $$('[data-fdh],[data-fdhit]').forEach(x => x.disabled = true); navigator.vibrate?.(20); f(); setTimeout(() => b.isConnected && $$('[data-fdh],[data-fdhit]:not(.on)').forEach(x => x.disabled = false), 2500); };
  $$('[data-fdh]').forEach(b => once(b, () => S(b.dataset.fdh)));
  $$('[data-fdhit]').forEach(b => once(b, () => S('hit', { i: +b.dataset.fdhit })));
  if ($('#fdform')) typing(S, G); if ($('#fdfast')) fast(S);
  if (G.ans === me.pid && ['face', 'play'].includes(G.phase)) navigator.vibrate?.([40, 40, 40]);
}
// some phones scroll the page when the keyboard opens: put it back, so the question stays in view
function hold(i) { const up = () => { if (document.activeElement === i) window.scrollTo(0, 0); }, v = window.visualViewport; i.addEventListener('focus', () => [60, 300, 600].forEach(t => setTimeout(up, t))); const f = () => i.isConnected ? up() : v.removeEventListener('resize', f); v?.addEventListener('resize', f); }
function typing(S, G) {
  const f = $('#fdform'), i = $('#fdin'), key = f.dataset.k;
  if (draft.key === key && !G.dup) i.value = draft.v;
  i.oninput = () => draft = { key, v: i.value }; hold(i);
  const go = () => { const v = i.value.trim(); if (!v) return false; draft = { key: '', v: '' }; S('a', { v }); f.querySelector('button').disabled = true; setTimeout(() => { const b = f.isConnected && f.querySelector('button'); if (b) b.disabled = false; }, 2500); return true; };
  f.onsubmit = e => { e.preventDefault(); if (!go()) i.focus(); };
  i.focus({ preventScroll: true });
  let gone = false; lastTick = ms => { if (ms <= 60 && !gone) { gone = true; go(); } };
}
// the Last Five never redraws between questions, so the phone keyboard stays where it is
function fast(S) {
  const i = $('#fdin'), done = [...livePP.done], qs = livePP.fq; let n = 0, dupSeen = livePP.dup?.c || 0;
  const show = () => { $('#fdfq').textContent = qs[n]; $('#fddots').innerHTML = qs.map((_, k) => `<i class="${done[k] ? 'd' : k === n ? 'n' : ''}"></i>`).join(''); };
  const step = () => { if (done.every(Boolean)) { $('#fdfast').hidden = $('#fdskip').hidden = true; $('#fdfq').textContent = 'All five are in!'; $('#fdnote').textContent = 'Look at the TV.'; $('#fddots').innerHTML = ''; i.blur(); return; } do { n = (n + 1) % 5; } while (done[n]); show(); };
  const go = () => { const v = i.value.trim(); if (!v || done[n]) return; S('fa', { n, v }); done[n] = 1; i.value = ''; $('#fdnote').textContent = ''; step(); };
  hold(i); if (done[0]) step(); else show();
  $('#fdfast').onsubmit = e => { e.preventDefault(); go(); i.focus(); };
  $('#fdskip').onclick = () => { i.value = ''; step(); i.focus(); };
  i.focus({ preventScroll: true });
  let gone = false; lastTick = ms => {
    const d = livePP?.dup; if (d && d.c > dupSeen) { dupSeen = d.c; done[d.n] = 0; n = d.n; $('#fdfast').hidden = $('#fdskip').hidden = false; i.value = ''; show(); $('#fdnote').textContent = 'Your partner already said that. Try another!'; i.focus(); fx.sound('wrong'); }
    if (ms <= 60 && !gone) { gone = true; go(); }
  };
}
