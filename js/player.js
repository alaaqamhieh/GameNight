// Phone controller
import { connectPhone, LOCAL, CAP, setPro, slowShare } from './net.js';
import { directPhone } from './direct.js';
import { tapMeter, meterHTML } from './taps.js';
import { pongPad } from './pong-phone.js';
import { $, $$, esc, shuffle, uid, fmt, unhide, AVATARS, ROUNDS, badge, lockEval, matches, SONG_CLIPS, teamRule, swapText, NAME_MAX, koWay, partsHTML } from './shared.js';
import { VALID5 } from './words.js';
import { MAP } from './world.js';
import { fx } from './fx.js';
import { playLine } from './narrator.js';
import { applyOp, miniLayout } from './puzzles.js';
import { ARCADE, isArcade, mountArcade } from './arcade.js';
import { HOWTO, howHTML } from './howto.js';
import { mostTxt } from './most.js';
import { mountDemo, LIKE } from './demo.js';
import { LIVE, isLive , MIRROR, createLive} from './live-host.js';
import { ic, avi } from './icons.js';
import { mountWalk } from './walk.js';
import { mountGSV, mountGPin, gKey, keyReady } from './gmaps.js';
import { LABELS } from './world-labels.js';
import { vMafia, mafiaKey, mafiaClock } from './mafia-phone.js';
import { vParty, partyKey, partyClock } from './party-phone.js';
import { vConquest, conquestKey, conquestClock, conquestMission } from './conquest-phone.js';
import { vShowdown, sdKey, sdClock, sdShove } from './showdown-phone.js';
import { mountLook } from './look.js';
import { buddy } from './juice.js';
import { castNo } from './cast.js';
import { crowdDock } from './crowd.js';
import { FREEZE_S } from './powers.js';
import { aboutHTML, wireAbout } from './about-phone.js';
import { newBoard, apply as tbApply, lockWait, lastTxt } from './team-board.js';
import { songPick } from './song-pick.js';
import { fieldHTML, padHTML, wireKeys, wobble, fitSheets } from './keys.js';
import { browseHTML, wireBrowse, rowsHTML, openGame, closeBrowse } from './browse-phone.js';

const app = $('#app');
const ME_KEY = 'mr-player' + (LOCAL ? (new URLSearchParams(location.search).get('p') || '') : '');
let me = (() => { try { return JSON.parse(localStorage.getItem(ME_KEY)) || {}; } catch { return {}; } })();
if (!me.pid) me.pid = uid(10);
const saveMe = () => { try { localStorage.setItem(ME_KEY, JSON.stringify(me)); } catch {} };
let mp = null, mpRaw = '', pp = null, ppRaw = '', cpRaw = '', pWalk = null, net = null, S = null, joined = false, viewKey = '', localEnd = 0, endFor = '', local = {}, barRAF = 0, arcGame = null, ghostsIn = {}, ghostAt = 0;
const valid5 = new Set(VALID5.split(' '));

export function startPlayer(code) {
  fx.phoneMode(); fitSheets();
  code = (code || me.code || '').toUpperCase();
  renderJoin(code, true);
}

function renderJoin(code, auto) {
  app.innerHTML = `<main class="phone join">
    <div class="phone-brand"><span class="mark"></span>Midnight Rounds</div>
    <form id="jf" class="joinform" autocomplete="off">
      <label>Room<input id="jcode" maxlength="4" inputmode="text" autocapitalize="characters" value="${esc(code)}" placeholder="ABCD" required></label>
      <label>Name<input id="jname" maxlength="16" value="${esc(me.name || '')}" placeholder="Your name" required></label>
      <button class="btn big full" type="submit">Join</button>
      <p class="muted small" id="jmsg"></p>
    </form></main>`;
  $('#jf').onsubmit = e => {
    e.preventDefault();
    const c = $('#jcode').value.trim().toUpperCase().replace(/[^A-Z]/g, ''), n = $('#jname').value.trim();
    if (c.length !== 4 || !n) { $('#jmsg').textContent = 'Code and name, please.'; return; }
    Object.assign(me, { code: c, name: n.slice(0, 16), av: castNo(me.av) >= 0 ? me.av : null }); saveMe();
    rejoin = true; bye = false; go(c); // typing your name and tapping Join always lets you in
  };
  if (auto && code && me.name && me.code === code) go(code);
}

function go(code) {
  app.innerHTML = `<main class="phone wait"><div class="spinner"></div><p>Connecting to <b>${esc(code)}</b>…</p></main>`;
  net?.close?.();
  const slow = connectPhone(code, me.pid, onMsg, ok => { if (ok) { sendJoin(); setTimeout(() => D?.dial(), 600 + Math.random() * 2500); } });
  D?.close(); D = directPhone(m => slow.send({ ...m, pid: me.pid }), onMsg);
  // steering takes the direct link when there is one; everything else always goes through the service
  net = { send: m => { if (bye && m.t !== 'join' && m.t !== 'hi') return; if ((m.t === 'in' || m.t === 'gp' || (m.t === 'sd' && (m.k === 'mv' || m.k === 'tap'))) && D.send(m, m.t === 'in')) return; slow.send(m); }, close: () => { D.close(); slow.close(); } };
  if (!go.hb) go.hb = setInterval(() => net?.send({ t: 'hi', pid: me.pid }), 7000);
  setTimeout(() => { if (!S && !bye) app.innerHTML = `<main class="phone wait"><p>Can't find game <b>${esc(code)}</b> yet.</p><p class="muted">Check the code on the TV. The host screen has to be open.</p><button class="btn" id="back">Change code</button></main>`, $('#back') && ($('#back').onclick = () => renderJoin(code, false)); }, 9000);
  history.replaceState(null, '', '?r=' + code + (LOCAL ? '&local=1&p=' + (new URLSearchParams(location.search).get('p') || '') : ''));
}
let D = null, pongP = null, LM = null, LC = null; window.__direct = () => !!D?.open;
// The host took this player out (they went home, or the phone went quiet). One tap brings them back in.
let bye = false, rejoin = false;
function vBye() {
  if (bye && $('#byeback')) return; bye = true; rejoin = false; viewKey = 'bye'; cancelAnimationFrame(barRAF); arcGame?.stop(); arcGame = null; LM?.stop(); LM = null; pDemoStop?.(); pDemoStop = null; closeBrowse(); crowdDock(false); $('#namesheet')?.remove();
  app.innerHTML = `<main class="phone wait"><h1 class="ptitle">You're out of the game</h1><p>The host took you out, so nobody waits for your phone. Still here?</p><button class="btn big" id="byeback">Rejoin</button></main>`;
  $('#byeback').onclick = e => { e.target.disabled = true; e.target.textContent = 'Joining…'; rejoin = true; sendJoin(); setTimeout(() => { if (bye && $('#byeback')) { $('#byeback').disabled = false; $('#byeback').textContent = 'Rejoin'; } }, 4000); };
}
function sendJoin(team) { net.send({ t: 'join', pid: me.pid, name: me.name, av: me.av, team: team ?? me.team, back: rejoin ? 1 : undefined }); }
const send = (t, extra = {}) => net.send({ t, pid: me.pid, qi: S?.q?.i, ...extra });
// steering and live scores go only to the TV, a few times a second, so the game stays under the message limit
const slowAt = {};
function fastSend(t, extra, slowMs = 250, must = false) { const m = { t, pid: me.pid, qi: S?.q?.i, ...extra }; if (!must && Date.now() - (slowAt[t] || 0) < slowMs) return false; slowAt[t] = Date.now(); net.send(m); return true; }

function onMsg(m) {
  if (!m) return;
  if (m.t === 'who' && m.pid === me.pid) return sendJoin();
  if (m.t === 'bye') { if (m.to === me.pid) vBye(); return; }
  if (m.t === 'rtc') { if (m.to === me.pid) D?.answer(m); return; }
  if (m.t === 'lv' || m.t === 'le') { LM?.feed(m); return; }
  if (m.t === 'pg') { if (m.to === me.pid) pongP?.feed({ ...m, lead: D?.open ? .04 : .22 }); return; }
  if (m.t === 'shove') { if (m.to === me.pid) sdShove(); return; }
  if (m.t === 'midnight') return midnightPhone(m.at);
  if (m.t === 'ghosts') { if (m.d && typeof m.d === 'object') { for (const [id, v] of Object.entries(m.d)) { const o = ghostsIn[id]; ghostsIn[id] = { v, prev: o?.v, dt: o ? (Date.now() - o.at) / 1000 : 0, at: Date.now() }; } ghostAt = Date.now(); } return; }
  if (m.t === 'cpriv') { if (m.to !== me.pid || m.d === cpRaw) return; cpRaw = m.d; try { conquestMission(unhide(m.d)); } catch {} if (S?.phase === 'conquest') render(); return; }
  if (m.t === 'ppriv') { if (m.to !== me.pid || m.d === ppRaw) return; ppRaw = m.d; try { pp = unhide(m.d); } catch { pp = null; } if (S?.phase === 'party') render(); return; }
  if (m.t === 'mpriv') { if (m.to !== me.pid || m.d === mpRaw) return; mpRaw = m.d; try { mp = unhide(m.d); } catch { mp = null; } if (S?.phase === 'mafia') render(); return; }
  if (m.t !== 'state' || !m.s) return;
  const s = m.s;
  if (S && s.v < S.v && s.code === S.code) return;
  if (S?.teams && s.teams) for (const t of s.teams) { const o = S.teams.find(x => x.id === t.id); if (o && o.name !== t.name) swapText(app, o.name, t.name); }
  S = s; setPro(!!s.pro);
  const mine = S.players.find(p => p.id === me.pid);
  if (!mine || mine.left) { if (!bye) sendJoin(); return; }
  rejoin = false; if (bye) { bye = false; viewKey = ''; }
  joined = true;
  if (mine.av !== me.av && castNo(mine.av) >= 0 && Date.now() - lookAt > 3500) { me.av = mine.av; saveMe(); }
  if (S.phase === 'lobby' && $('#lookbox')) lookSync?.(me.av);
  if (S.phase !== 'lobby' && mine.team && me.team !== mine.team) { me.team = mine.team; saveMe(); }
  if (S.phase === 'sd') sdClock(S, me);
  if (LOCAL) window.__player = { S, unhide };
  if (S.phase === 'conquest') conquestClock(S.cq);
  if (S.phase === 'party') partyClock(S.pg); else if (pp && S.phase === 'lobby') { pp = null; ppRaw = ''; }
  if (S.phase === 'mafia') mafiaClock(S.maf); else if (mp && S.phase === 'lobby') { mp = null; mpRaw = ''; }
  if (S.q) { const k = S.round?.n + ':' + S.q.i; if (endFor !== k) { endFor = k; localEnd = S.q.dur ? Date.now() + S.q.leftMs : 0; local = {}; if (S.ice && S.ice === mine.team) iced(); } }
  render();
  crowdNow();
}

function myState() { return S.players.find(p => p.id === me.pid) || {}; }
function rankOf() {
  if (S.mode === 'teams') { const t = myState().team; const order = S.teams.map(x => ({ id: x.id, s: S.teamPts[x.id] || 0 })).sort((a, b) => b.s - a.s); return { rank: order.findIndex(x => x.id === t) + 1, of: order.length }; }
  const order = S.players.slice().sort((a, b) => b.score - a.score); return { rank: order.findIndex(p => p.id === me.pid) + 1, of: order.length };
}
// Ice Age, a power card: this phone is frozen for the first seconds of the question
function iced() {
  document.getElementById('iced')?.remove(); const el = document.createElement('div'); el.id = 'iced'; el.innerHTML = `${ic('snowflake')}<b>${FREEZE_S}</b><p>Your team is frozen!</p>`; document.body.append(el); navigator.vibrate?.([80, 60, 80]); fx.sound('hold');
  let n = FREEZE_S; const iv = setInterval(() => { n--; if (n <= 0 || S.phase !== 'q') { clearInterval(iv); el.remove(); return; } el.querySelector('b').textContent = n; }, 1000);
}
// the reaction bar: whenever this phone has nothing to do. Typing is off while a question or a secret is open
function crowdNow() {
  const ph = S.phase, d = S.sd, quiz = ph === 'q' && !isLive(S.q?.type) && !isArcade(S.q?.type), busy = !!document.querySelector('.sdphone [data-v],.sdphone [data-shove],.sdphone [data-fword],#sdtake,#sdgo,#cgbox,#sdtap,#bzpad,.bzopts,.bzgrid,.sdphone input,.sdphone textarea');
  const on = !S.quiet && (['lobby', 'intro', 'reveal', 'board', 'final'].includes(ph) || (ph === 'pick' && !document.querySelector('[data-pick]')) || (quiz && !!document.querySelector('.phone.locked,.lockedin,#locked')) || (ph === 'q' && S.live?.playing && !S.live.playing.includes(me.pid)) || (ph === 'sd' && !busy));
  crowdDock(on, { type: !quiz && !(ph === 'sd' && ['faker', 'blitz'].includes(d?.kind) && d.step !== 'result'), people: S.players.length, onSend: x => net.send({ t: 'crowd', pid: me.pid, ...x }) });
}
function render() {
  const answered = S.answered.includes(me.pid);
  const key = S.phase === 'final' && S.aw ? 'aw' + S.aw.join() : S.phase === 'sd' ? sdKey(S, me) : S.phase === 'party' ? partyKey(S, me, pp) : S.phase === 'conquest' ? conquestKey(S, me) : S.phase === 'mafia' ? mafiaKey(S, me, mp) : [S.phase, S.round?.n, S.q?.i, hud() ? 'hud' : answered, S.buzz?.winner, S.buzz?.open, (S.buzz?.out || []).includes(me.pid), S.phase === 'lobby' ? (S.game || '') + S.mode + (S.drafting || '') + S.teams.map(t => t.id + t.name).join() + (myState().team || '') + myState().fact : '', S.phase === 'pick' ? S.pick?.team + S.pick?.n + (myState().team || '') : '', S.mode === 'teams' && ['reveal', 'board'].includes(S.phase) ? JSON.stringify(S.teamPts) : ''].join('|'); // a host correction updates the whole team's phones
  if (key === viewKey) { if (S.phase === 'lobby') lobbyCount(); if (S.phase === 'intro' && S.round?.most) { const m = $('.hmost>span'); if (m) m.innerHTML = mostTxt(S.round.type, S.round.most); } if (hud()) hudShow(); if (tbOn()) tbSync(); if (S.phase === 'q') updateStage(); if (S.phase === 'q' && isLive(S.q?.type)) liveStatus(); return; }
  viewKey = key; try { pWalk?.destroy(); } catch {} pWalk = null; arcGame?.stop(); arcGame = null; pDemoStop?.(); pDemoStop = null; closeBrowse();
  cancelAnimationFrame(barRAF);
  if (S.phase === 'conquest') return vConquest({ S, me, send: (t, extra = {}) => net.send({ t, pid: me.pid, ...extra }), frame, app });
  if (S.phase === 'sd') return vShowdown({ S, me, send: (t, extra = {}) => net.send({ t, pid: me.pid, ...extra }), frame, app });
  if (S.phase === 'party') return vParty({ S, me, pp, send: (t, extra = {}) => net.send({ t, pid: me.pid, ...extra }), frame, app });
  if (S.phase === 'mafia') return vMafia({ S, me, mp, send: (t, extra = {}) => net.send({ t, pid: me.pid, ...extra }), frame, app });
  const v = { lobby: vLobby, pick: vPick, intro: vIntro, q: S.q && answered && !hud() && !['lock', 'groups', 'wheel', 'sudoku', 'trail', 'mini'].includes(S.q.type) && !isArcade(S.q.type) && !isLive(S.q.type) ? vLocked : vQ, reveal: vReveal, board: vBoard, final: vFinal }[S.phase];
  v && v();
}
// Full screen on phones. Android and most browsers allow it after a tap; iPhone Safari does not,
// so there the lobby suggests adding the game to the home screen, which opens it full screen.
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
const canFull = () => !!document.fullscreenEnabled && !standalone();
const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let autoFull = false;
function toggleFull() { (document.fullscreenElement ? document.exitFullscreen?.() : document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }))?.catch?.(() => {}); }
document.addEventListener('click', e => { if (e.target.closest('#pfs, [data-fs]')) { e.preventDefault(); toggleFull(); } });
document.addEventListener('fullscreenchange', () => { const b = document.getElementById('pfs'); if (b) { b.innerHTML = ic(document.fullscreenElement ? 'minimize-2' : 'maximize-2'); b.setAttribute('aria-label', document.fullscreenElement ? 'Leave full screen' : 'Full screen'); } });
// once a game is on, the first tap anywhere goes full screen (only once, so leaving it sticks)
document.addEventListener('pointerup', e => { if (autoFull || !canFull() || !document.body.classList.contains('is-phone') || !S || S.phase === 'lobby' || document.fullscreenElement || e.target.closest('#pfs')) return; autoFull = true; toggleFull(); }, true);
function frame(inner, cls = '') {
  const p = myState(), team = S.drafting ? null : S.teams.find(t => t.id === p.team);
  return `<main class="phone ${cls}"><header class="pbar"><span class="av bdy">${buddy({ ...me, id: me.pid, tint: S.mode === 'teams' ? team?.color : null })}</span><span class="nm">${esc(p.name)}</span>${team ? `${team.cap === p.id && S.phase !== 'lobby' && team.id !== 'fallen' ? `<button class="tpill capname" data-tname aria-label="Rename your team" style="--tc:${team.color}">${esc(team.name)}${ic('pencil')}</button>` : `<span class="tpill" style="--tc:${team.color}">${team.cap === p.id ? ic('crown') : ''}${esc(team.name)}</span>`}` : ''}${p.out ? '<span class="tpill cutpill">Out</span>' : ''}<span class="sc">${fmt((team ? S.teamPts?.[team.id] : p.score) || 0)}</span>${canFull() ? `<button class="pfs" id="pfs" aria-label="${document.fullscreenElement ? 'Leave full screen' : 'Full screen'}">${ic(document.fullscreenElement ? 'minimize-2' : 'maximize-2')}</button>` : ''}</header>${S.q?.dur && S.phase === 'q' ? '<div class="tbar"><i id="tbar"></i></div>' : ''}${p.out && ['intro', 'q', 'board'].includes(S.phase) && S.mode === 'teams' ? `<p class="koline"><b>You're knocked out.</b> ${koWay(S.phase === 'board' ? '' : S.round?.type)}</p>` : ''}${inner}</main>`;
}
// the captain can rename the team at any point in the game
function renameSheet() {
  const t = S?.teams.find(t => t.cap === me.pid); if (!t || $('#namesheet')) return;
  const el = document.createElement('div'); el.className = 'modal'; el.id = 'namesheet';
  el.innerHTML = `<form class="nmbox"><h2>Name your team</h2><input id="nmin" maxlength="${NAME_MAX}" value="${esc(t.name)}" autocomplete="off" enterkeyhint="done" aria-label="Team name"><p class="muted small" id="nmerr">Everyone sees it on the TV.</p><button class="btn full">Save</button><button type="button" class="linkbtn">Cancel</button></form>`;
  document.body.append(el); const i = $('#nmin'); i.focus(); i.select();
  el.onclick = e => { if (e.target === el || e.target.closest('.linkbtn')) el.remove(); };
  el.firstChild.onsubmit = e => { e.preventDefault(); const name = i.value.trim(); if (!name) return; if (S.teams.some(x => x.id !== t.id && x.name.toLowerCase() === name.toLowerCase())) { $('#nmerr').textContent = 'Another team has that name.'; return; } net.send({ t: 'tname', pid: me.pid, name }); el.remove(); };
}
document.addEventListener('click', e => { if (e.target.closest('[data-tname]')) renameSheet(); });
function runBar() {
  const el = $('#tbar'); if (!el || !localEnd) return;
  const dur = S.q.dur * 1000;
  const f = () => { const left = Math.max(0, localEnd - Date.now()); el.style.transform = `scaleX(${left / dur})`; el.classList.toggle('hurry', left < 5000); if (left > 0 && S.phase === 'q') barRAF = requestAnimationFrame(f); };
  f();
}

let lookT = 0, lookAt = 0, lookSync = null;
function vLobby() {
  const p = myState();
  app.innerHTML = frame(`<section class="pbody center">
    <h1 class="ptitle">You're in!</h1><p class="muted">Watch the TV. The game starts soon.</p><p class="muted small" id="lcount"></p>
    ${S.drafting ? '<p class="dnote"><b>The captains will pick the teams.</b><br>Look like a winner.</p>' : S.mode === 'teams' ? `<div class="teampick"><p><b>Pick your team</b></p>${S.teams.map(t => `<button class="tbtn ${p.team === t.id ? 'on' : ''}" style="--tc:${t.color}" data-team="${t.id}">${esc(t.name)}</button>`).join('')}</div>` : ''}
    <div class="lkcard"><p><b>Your character</b></p><div id="lookbox"></div></div>
    ${S.wantFacts ? `<div id="aboutbox">${aboutHTML(me)}</div>` : ''}
    ${canFull() ? `<button class="btn ghost fsbtn" data-fs>${ic('maximize-2')}Play in full screen</button>` : ''}
    ${isIOS() && !standalone() && !canFull() ? `<p class="iostip">${ic('smartphone')}<span>For full screen on iPhone: tap Share, then <b>Add to Home Screen</b>. Open Game Night from your home screen and join with the code if it asks.</span></p>` : ''}
    ${S.game === 'night' ? browseHTML() : ''}
    <button class="linkbtn" id="rename">Change name</button></section>`, 'lobbyv');
  wireBrowse(app, { color: myColor(), soft: !!S.soft });
  $$('[data-team]').forEach(b => b.onclick = () => { me.team = b.dataset.team; saveMe(); send('team', { team: b.dataset.team }); $$('[data-team]').forEach(x => x.classList.toggle('on', x === b)); });
  { const st = { av: me.av }, tint = () => S.mode === 'teams' && !S.drafting ? S.teams.find(t => t.id === myState().team)?.color : null;
    lookSync = mountLook($('#lookbox'), st, { id: me.pid, tint, taken: () => S.players.filter(p => p.id !== me.pid && !p.gone).map(p => p.av), onChange: () => { lookAt = Date.now(); Object.assign(me, st); saveMe(); const h = $('.pbar .bdy'); if (h) h.innerHTML = buddy({ ...me, id: me.pid, tint: tint() }); clearTimeout(lookT); lookT = setTimeout(() => net.send({ t: 'look', pid: me.pid, av: me.av }), 500); } }); }
  if ($('#aboutbox')) wireAbout($('#aboutbox'), me, send);
  $('#rename').onclick = () => { viewKey = ''; renderJoin(me.code, false); };
  lobbyCount();
}
const myColor = () => { const pal = S.pal || ['#d9b25f'], idx = S.players.findIndex(p => p.id === me.pid); return pal[Math.max(0, idx) % pal.length]; };
// a team's turn to choose the next game: that team picks here, everyone else can look through the games
function vPick() {
  const P = S.pick; if (!P) return;
  const mine = myState().team === P.team;
  app.innerHTML = frame(`<section class="pbody"><p class="kicker">Pick ${P.n} of ${P.of}</p>
    <h1 class="ptitle">${mine ? 'Your team picks the next game' : `${esc(P.name)} is picking`}</h1>
    <p class="muted">${mine ? 'Tap a game to see how it plays, then pick it. Anyone on your team can pick.' : 'While you wait, look through the games and practise.'}</p>
    <div class="browse open">${mine ? rowsHTML('data-tp', P.options) : rowsHTML('data-look')}</div></section>`, 'pickv');
  if (mine) $$('[data-tp]').forEach(b => b.onclick = () => openGame(b.dataset.tp, { color: myColor(), soft: !!S.soft, pick: k => send('tpick', { type: k }) }));
  else wireBrowse(app, { color: myColor(), soft: !!S.soft });
}
function lobbyCount() { const el = $('#lcount'); if (el) el.textContent = `${S.players.length} player${S.players.length === 1 ? '' : 's'} here`; }
let pDemoStop = null;
function vIntro() {
  const r = S.round, like = LIKE[r.type], practice = isArcade(r.type);
  pDemoStop?.(); pDemoStop = null; arcGame?.stop(); arcGame = null;
  app.innerHTML = frame(`<section class="pbody center intro-p">${badge(r.type, 48)}<p class="kicker">Round ${r.n} of ${r.of}</p><h1 class="ptitle">${esc(r.name)}</h1>
    ${like ? `<p class="i2-like sm">${esc(like)}</p>` : `<p>${esc(r.blurb)}</p>`}
    ${practice ? `<div class="practice"><p class="kicker">Practice run, it doesn't count</p><canvas id="parc" class="arc" aria-label="Practice ${esc(r.name)}"></canvas></div>` : like ? `<div class="i2-demo sm" id="pdemo"></div>` : ''}
    ${HOWTO[r.type] ? howHTML(r.type, true, S.soft, r.most) : r.how ? `<p class="muted small phow">${esc(r.how)}</p>` : ''}
    ${S.mode === 'teams' ? `<p class="tnote">${ic('users-round')}<span>${esc(teamRule(r.type, S.lockBy, S.soft))}</span></p>` : ''}</section>`, 'tint-' + r.type);
  if (practice) { const pal = S.pal || ['#d9b25f'], idx = S.players.findIndex(p => p.id === me.pid); arcGame = mountArcade(r.type, $('#parc'), { seed: 99, color: pal[Math.max(0, idx) % pal.length] }); }
  else if (like) pDemoStop = mountDemo(r.type, $('#pdemo'), { small: true });
}
// ---------- team picks: teammates' choices show up live, anyone can switch. Everyone can lock in; more than half on the same answer, or the captain, locks it for the team ----------
const hud = () => S.phase === 'q' && !!S.q?.hud;
function hudPick(a) {
  const t = myState().team; if (S.tl?.[t] && !myState().out || local.pick === a) return;
  local.pick = a; local.lk = null; local.pickAt = Date.now(); send('ans', { a }); navigator.vibrate?.(30); hudShow();
}
function hudShow() {
  const bar = $('#hudbar'); if (!bar) return;
  const t = myState().team, ko = !!myState().out, L = !ko && S.tl?.[t], picks = { ...S.picks };
  if (!L && local.pick != null && picks[me.pid] !== local.pick) { if (Date.now() - local.pickAt < 4000) picks[me.pid] = local.pick; else if (picks[me.pid] == null) { local.pickAt = Date.now(); send('ans', { a: local.pick }); picks[me.pid] = local.pick; } else local.pick = picks[me.pid]; } // my own tap shows at once, and is sent again if it got lost
  const mates = S.players.filter(p => ko ? p.id === me.pid : p.team === t && !p.out), n = {}; // knocked out: I answer alone
  mates.forEach(p => { if (picks[p.id] != null) n[picks[p.id]] = (n[picks[p.id]] || 0) + 1; });
  const lk = id => !!S.locked?.includes(id) && (id !== me.pid || S.picks?.[id] === local.pick) || id === me.pid && local.pick != null && local.lk === local.pick && Date.now() - local.lkAt < 4000; // my own lock shows at once; if it got lost, the button comes back
  $$('[data-a]').forEach(b => { const v = b.dataset.a, on = mates.filter(p => String(picks[p.id]) === v);
    b.classList.toggle('mine', String(picks[me.pid]) === v); b.classList.toggle('won', !!L && String(L.a) === v); b.classList.toggle('lost', !!L && String(L.a) !== v); b.disabled = !!L;
    let c = b.querySelector('.hudc'); if (!c) { c = document.createElement('span'); c.className = 'hudc'; b.append(c); }
    const h = on.map(p => `<i class="${p.id === me.pid ? 'me' : ''}${lk(p.id) ? ' lk' : ''}">${buddy(p)}${lk(p.id) ? ic('lock') : ''}<em>${p.id === me.pid ? 'You' : esc(p.name)}</em></i>`).join(''); if (c.dataset.h !== h) { c.dataset.h = h; c.innerHTML = h; } });
  const need = S.need?.[t] || 1, cap = S.caps?.[t], iCap = cap === me.pid, mine = lk(me.pid), label = v => (document.querySelector(`[data-a="${CSS.escape(String(v))}"] > span:not(.hudc):not(.shape):not(.av)`)?.textContent || document.querySelector(`[data-a="${CSS.escape(String(v))}"]`)?.dataset.shown || 'this');
  const capName = cap && esc(S.players.find(p => p.id === cap)?.name || 'your captain'), orCap = cap ? `, or ${capName} decides` : '';
  const more = Math.max(1, need - mates.filter(p => lk(p.id) && String(picks[p.id]) === String(picks[me.pid])).length);
  const rule = need === 1 ? '' : mates.length === 2 ? `You both must lock the same answer${orCap}` : `${need} of ${mates.length} must lock the same answer${orCap}`;
  const txt = ko ? (local.pick == null ? `<b>Answer on your own.</b> ${koWay(S.q.type)}` : '<b>Picked!</b> You can still switch')
    : L ? `${ic('lock')}<b>Locked in!</b> ${L.n} of ${L.of} picked it`
    : mine ? `${ic('lock')}You locked in. <b>${more} more</b> must lock the same answer${orCap}. You can still switch`
    : iCap ? "<b>You're the captain.</b> Your lock decides for the team"
    : local.pick == null ? `<b>Pick, then lock in.</b> ${rule}` : `<b>Sure? Lock it in.</b> ${rule}`;
  if (bar.dataset.h !== txt) { bar.dataset.h = txt; bar.innerHTML = txt; bar.classList.toggle('in', !!L); if (L && !local.lockBuzz) { local.lockBuzz = 1; navigator.vibrate?.([40, 40, 80]); } }
  const btn = $('#hudlock'); if (btn) { btn.hidden = ko || !!L || !S.need; btn.disabled = mine || local.pick == null || S.picks?.[me.pid] !== local.pick; btn.classList.toggle('done', mine); btn.querySelector('span').textContent = local.pick == null ? 'Pick an answer first' : mine ? `You locked in ${label(local.pick)}` : `Lock in ${label(local.pick)}`; }
}
function vLocked() {
  app.innerHTML = frame(`<section class="pbody center"><div class="lockedin"><div class="check"></div><h2>Locked in</h2>${local.shown ? `<p class="muted">${esc(local.shown)}</p>` : ''}<p class="muted small">Eyes on the TV.</p><button class="btn ghost" id="unlock">Change my answer</button></div></section>`, 'tint-' + S.q.type);
  $('#unlock').onclick = e => { e.currentTarget.disabled = true; local.shown = ''; send('unans'); };
  runBar();
}

const KEYED = ['ballpark', 'emoji', 'gibberish', 'clues', 'song', 'spell', 'lock']; // rounds answered on the game's own keyboard
function vQ() {
  const q = S.q, t = q.type;
  const answer = (a, shown) => { local.shown = shown; send('ans', { a }); viewKey = ''; if (navigator.vibrate) navigator.vibrate(30); };
  if (q.tb) tbFill();
  let body = '';
  if (t === 'trivia') body = `<p class="pq">${esc(q.text)}</p><div class="pchoices">${q.choices.map((c, i) => `<button class="pch c${i}" data-a="${i}"><span class="shape s${i}"></span><span>${esc(c)}</span></button>`).join('')}</div>`;
  if (t === 'hilo') body = `<p class="pq">${esc(q.prompt)}</p><div class="pvs"><button class="pch c0 ${q.ai ? 'pic' : ''}" data-a="0" ${q.ai ? `style="--img:url('${esc(new URL(q.ai, document.baseURI).href)}')"` : ''}><span>${esc(q.a)}</span></button><span class="vs">or</span><button class="pch c1 ${q.bi ? 'pic' : ''}" data-a="1" ${q.bi ? `style="--img:url('${esc(new URL(q.bi, document.baseURI).href)}')"` : ''}><span>${esc(q.b)}</span></button></div>`;
  if (t === 'ballpark') body = `<div class="kq"><p class="pq">${esc(q.text)}</p></div>${q.unit ? `<p class="kunit">${esc(q.unit)}</p>` : ''}${fieldHTML('Your guess', 'Tap the numbers')}${padHTML({ layout: 'number' })}`;
  if (t === 'emoji') body = `<div class="kq"><div class="pemoji">${esc(q.emo)}</div>${q.hint ? `<p class="muted center">It's a ${esc(q.hint.toLowerCase())}</p>` : ''}</div>${fieldHTML('Your answer')}${padHTML({ ar: true })}`;
  if (t === 'gibberish') body = `<div class="kq"><p class="kicker center">Say it out loud</p><p class="pgib">${esc(q.gib)}</p></div>${fieldHTML('Your answer')}${padHTML({ digits: false })}`;
  if (t === 'pin') body = `<p class="pq">${esc(q.clue)}</p>${mapWrap()}`;
  if (t === 'whos') {
    if (q.hud && q.author !== me.pid && S.players.find(p => p.id === q.author)?.team === myState().team) body = `<div class="center"><h2>It's about someone on your team!</h2><p>Act natural. Your team gets 100 points for everyone you fool.</p></div>`;
    else if (q.author === me.pid) body = `<div class="center"><h2>This one's about you!</h2><p>Keep a straight face. You get 100 points for everyone you fool.</p></div>`;
    else if (q.kind === 'tt') body = `<p class="kicker center">${esc(q.name)}: two truths and a lie</p><p class="pq">Which one is the lie?</p><div class="plist">${q.opts.map((o, i) => `<button class="pname tt" data-a="${i}" data-shown="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
    else body = `${q.kind === 'profile' ? `<p class="kicker center">Who is this?</p><ul class="whos-lines ph">${q.lines.map(l => `<li>${esc(l)}</li>`).join('')}</ul>` : `<p class="pq">“${esc(q.fact)}”</p>`}<div class="plist">${S.players.filter(p => p.id !== me.pid).map(p => `<button class="pname" data-a="${esc(p.id)}" data-shown="${esc(p.name)}"><span class="av">${avi(p.av)}</span>${esc(p.name)}</button>`).join('')}</div>`;
  }
  if (t === 'buzz') {
    const out = (S.buzz?.out || []).includes(me.pid), w = S.buzz?.winner && S.players.find(p => p.id === S.buzz.winner);
    body = w ? `<div class="center"><span class="av huge">${avi(w.av)}</span><h2>${w.id === me.pid ? 'You buzzed! Answer out loud.' : esc(w.name) + ' buzzed'}</h2></div>`
      : out ? `<div class="center"><h2>You're out for this one</h2><p class="muted">Wait for the next prompt.</p></div>`
      : `<p class="pq center">${esc(q.prompt)}</p><button class="buzzer" id="buzzer" aria-label="Buzz">BUZZ</button>`;
  }
  if (t === 'clues') body = `<div class="kq"><p class="kicker">What am I?</p><ol class="phints" id="phints"></ol></div><p class="lmsg" id="gmsg2"></p>${fieldHTML('Your guess')}${padHTML({ enter: 'Guess', ar: true })}`;
  if (t === 'song') body = `<p class="kicker center ksm">Song ${q.i + 1} of ${q.of}</p><div class="pclip" id="pclip"></div>${q.hard ? '<div class="kq"><p class="muted center">Hard mode: type the title yourself, no list.</p></div><p class="lmsg" id="gmsg2"></p>' : ''}${fieldHTML('Your guess', q.hard ? 'Type the song title' : 'Type a song or an artist')}
    ${q.hard ? '' : `<p class="lmsg" id="gmsg2"></p><div class="sgbar"><span id="sgcount">Search the songs</span><button type="button" class="sghide" id="sghide">${ic('keyboard')}<span>Hide keys</span></button></div><div class="sglist" id="gsug"></div>`}${padHTML({ enter: 'Guess', ar: true })}`;
  if (t === 'culture') body = `<ol class="phints" id="phints"></ol>${mapWrap()}`;
  if (t === 'street') body = `<div class="svfull" id="svfull">
      <div id="pwalk" class="svview"></div>
      <div class="svtop"><span class="row gap"><span class="svtitle">Where are you?</span><span class="svclock" aria-label="Time left"></span></span><span class="row gap">${canFull() ? `<button class="svbtn" id="svfs" aria-label="Full screen">${ic('maximize-2')}</button>` : ''}<button class="svbtn" id="svhome">${ic('rotate-ccw')}Start</button></span></div>
      ${q.g ? '<p class="svhint" id="svhint">Drag to look around. Tap the arrows to walk.</p>' : ''}
      <button class="btn big svguess" id="svguess">${ic('map-pin')}Guess</button>
      <div class="svmap" id="svmap" hidden>
        <div class="lmap" id="lmap"></div>
        <div class="svmaphead"><button class="svbtn" id="svback">${ic('eye')}Back to street</button><span class="svclock" aria-label="Time left"></span></div>
        <p class="svpinhelp" id="pinhelp">Tap the map to drop your pin. Closer is more points, so aim for the street.</p>
        <button class="btn big svlock" id="lockpin" disabled>${ic('map-pin')}Lock in pin</button>
      </div></div>`;
  if (t === 'lock') body = lockUI();
  if (t === 'spell') body = spellUI(q);
  if (t === 'groups') body = groupsUI();
  if (t === 'wheel') body = wheelUI();
  if (t === 'sudoku') body = sudokuUI(q);
  if (t === 'mini') body = miniUI(q);
  if (t === 'trail') body = trailUI(q);
  if (isLive(t)) body = liveUI(t);
  if (isArcade(t)) body = `<div class="arcwrap"><div class="arctop"><b>${esc(ARCADE[t].name)}</b><span id="arcclock" class="arcclock"></span><span id="arcbest">${local.arc?.best != null ? `Best: ${fmt(local.arc.best)} ${ARCADE[t].unit}` : 'Best run counts'}</span></div><canvas id="arc" class="arc" aria-label="${esc(ARCADE[t].name)}"></canvas></div>`;
  if (t === 'target') body = targetUI(q);
  try { pWalk?.destroy(); } catch {} pWalk = null;
  if (q.hud && body.includes('data-a=')) body = `<p class="hudbar" id="hudbar" aria-live="polite"></p>${body}<button class="btn big full" id="hudlock" hidden>${ic('lock')}<span></span></button>`;
  app.innerHTML = frame(`${q.tb ? '<p class="tbbar" id="tbbar" aria-live="polite"></p>' : ''}<section class="pbody">${body}</section>`, 'tint-' + t + ' qv' + (q.hud ? ' hud' : '') + (KEYED.includes(t) && !q.tb ? ' kphone' : '') + (q.tb ? ' tb' : ''));
  if (q.tb) tbBar();
  runBar();
  if (q.hud) { $$('[data-a]').forEach(b => b.onclick = () => hudPick(t === 'whos' && q.kind !== 'tt' ? b.dataset.a : +b.dataset.a)); $('#hudlock') && ($('#hudlock').onclick = () => { local.lk = local.pick; local.lkAt = Date.now(); send('tlock', { a: local.pick }); navigator.vibrate?.(40); hudShow(); setTimeout(hudShow, 4100); }); hudShow(); }
  else $$('[data-a]').forEach(b => b.onclick = () => answer(t === 'whos' && S.q.kind !== 'tt' ? b.dataset.a : +b.dataset.a, b.dataset.shown || b.textContent.trim()));
  const typed = local.typed ||= { v: '' };
  if (t === 'ballpark') wireKeys(typed, { max: 15, onEnter: x => { const v = parseFloat(x); if (isFinite(v)) answer(v, fmt(v) + ' ' + q.unit); } });
  if (t === 'emoji' || t === 'gibberish') wireKeys(typed, { onEnter: v => v && answer(v, v) });
  $('#buzzer') && ($('#buzzer').onpointerdown = () => { send('buzz'); $('#buzzer').classList.add('hit'); if (navigator.vibrate) navigator.vibrate(80); });
  if (t === 'pin' || t === 'culture') pinUI(answer);
  if (t === 'street') streetPin(answer, q);
  if (t === 'clues' || t === 'song') {
    const ans = unhide(q.k);
    const guess = g => { if (!g) return;
      if (matches(g, ans)) { answer({ ok: true }, `You got it: ${ans[0]}`); fx.burst(); }
      else { $('#gmsg2').textContent = `Not ${g}. Keep guessing!`; kb.clear(); wobble($('#kfield')); } };
    const sp = $('#gsug') && songPick($('#gsug'), q.own, () => typed.v, guess);
    const kb = wireKeys(typed, { onEnter: guess, onInput: v => { if (v) $('#gmsg2').textContent = ''; sp?.show(); } });
    // more room for the list: put the keys away, and bring them back with the same button or by tapping the answer line
    const keysAway = off => { $('#kpad').hidden = off; $('#sghide span').textContent = off ? 'Show keys' : 'Hide keys'; };
    if (sp) { $('#sghide').onclick = () => keysAway(!$('#kpad').hidden); $('#kfield').onclick = () => keysAway(false); }
  }
  if (t === 'street' && $('#pwalk')) streetWire(q);
  updateStage();
  if (t === 'lock') lockWire();
  if (t === 'spell') spellWire(q, answer);
  if (t === 'groups') groupsWire();
  if (t === 'wheel') wheelWire();
  if (t === 'sudoku') sudokuWire(q);
  if (t === 'mini') miniWire(q);
  if (t === 'trail') trailWire(q);
  if (isArcade(t)) arcadeWire(t);
  if (isLive(t)) liveWire(t);
  if (t === 'target') targetWire(q, answer);
}

function mapWrap() {
  return `<div class="pmapwrap"><div class="pmap wmapbox" id="pmap"></div><p class="svpinhelp" id="pinhelp">Pinch to zoom, tap to drop your pin</p><div class="pmapbar"><button class="svbtn" id="zout" aria-label="Whole map">${ic('zoom-out')}</button><button class="btn big" id="lockpin" disabled>${ic('map-pin')}Lock in pin</button></div></div>`;
}
function updateStage() {
  const q = S.q; if (!q) return;
  const h = $('#phints'); if (h && q.shown) h.innerHTML = q.shown.map((x, i) => `<li class="${i === q.shown.length - 1 ? 'new' : ''}">${esc(x)}</li>`).join('');
  const kq = h?.closest('.kq'); if (kq) kq.scrollTop = kq.scrollHeight; // the newest clue is the one to see
  const c = $('#pclip'); if (c && q.type === 'song') c.innerHTML = SONG_CLIPS.map((s, i) => `<span class="${i < q.stage ? 'past' : i === q.stage ? 'now' : ''}">${s}s</span>`).join('');
}

// ---------- Street Scout: full-screen street view, GeoGuessr style ----------
function streetWire(q) {
  if (q.g) {
    const p = mountGSV($('#pwalk'), q, {});
    let ctl = null; p.then(x => { ctl = x; if (!x && $('#pwalk')) $('#pwalk').innerHTML = '<p class="center muted" style="padding:40px 16px">Street view did not load. Open the map and take your best guess.</p>'; });
    pWalk = { destroy: () => p.then(x => x?.destroy()) };
    $('#svhome').onclick = () => ctl?.home();
    setTimeout(() => { const h = $('#svhint'); if (h) h.hidden = true; }, 5000);
  } else {
    const w = mountWalk($('#pwalk'), q, { controls: true }); pWalk = w;
    $('#svhome').hidden = true;
  }
  const showMap = on => { $('#svmap').hidden = !on; $('#svguess').hidden = on; if (on) setTimeout(() => lmap?.invalidateSize(), 60); };
  $('#svguess').onclick = () => showMap(true);
  $('#svback').onclick = () => showMap(false);
  $('#svfs') && ($('#svfs').onclick = toggleFull);
  // a small clock on top of the street view and the map, since the timer bar is hidden under them
  clearInterval(svT);
  const tick = () => { const els = $$('.svclock'); if (!els.length) return clearInterval(svT); if (!localEnd) { els.forEach(e => e.hidden = true); return; } const s = Math.max(0, Math.ceil((localEnd - Date.now()) / 1000)); els.forEach(e => { e.hidden = false; e.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; e.classList.toggle('hurry', s <= 10); }); };
  tick(); svT = setInterval(tick, 500);
}
let svT = 0;

// ---------- real map pin (Leaflet + OpenStreetMap) ----------
let lfLoad = null, lmap = null;
function loadLeaflet() {
  if (window.L) return Promise.resolve(window.L);
  return lfLoad ||= new Promise(res => {
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'vendor/leaflet.css'; document.head.append(l);
    const sc = document.createElement('script'); sc.src = 'vendor/leaflet.js'; sc.onload = () => res(window.L || null); sc.onerror = () => res(null); document.head.append(sc);
  });
}
// Street Scout's guessing map, always in English: Google Maps when the host has a key,
// otherwise our own world map with English country names that grow in as you zoom.
async function streetPin(answer, q) {
  const box = $('#lmap'); if (!box) return;
  let pt = null;
  if (!q.gk) await keyReady;
  const key = q.gk || gKey();
  if (key) {
    const g = await mountGPin(box, key, p => { pt = p; $('#lockpin').disabled = false; });
    if (g) { lmap = null; $('#lockpin').onclick = () => { if (pt) answer(pt, 'Pin dropped'); }; return; }
  }
  const L = await loadLeaflet(); if (!L || !$('#lmap')) return;
  try { lmap?.remove(); } catch {}
  const W = MAP.W, H = MAP.H, bounds = [[0, 0], [H, W]];
  lmap = L.map(box, { crs: L.CRS.Simple, minZoom: -6, maxZoom: 7, zoomControl: true, attributionControl: false, doubleClickZoom: false, boxZoom: false, zoomSnap: 0.25, zoomDelta: 0.5, maxBoundsViscosity: 0.9, inertia: true });
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.classList.add('wlab');
  svg.innerHTML = `<rect width="${W}" height="${H}" class="sea"/><path d="${MAP.d}" class="land"/><g class="wl">${LABELS.map(([n, x, y]) => `<text x="${x}" y="${y}">${esc(n)}</text>`).join('')}</g>`;
  L.svgOverlay(svg, bounds, { interactive: false }).addTo(lmap);
  const texts = [...svg.querySelectorAll('.wl text')];
  // keep names the same size on screen, and show a country's name once it is wide enough to hold it
  const relabel = () => { const k = 2 ** lmap.getZoom(); svg.style.setProperty('--fs', (11 / k).toFixed(3)); texts.forEach((t, i) => { const [n, , , size] = LABELS[i]; t.style.display = size / 4 * k > n.length * 6.2 ? '' : 'none'; }); };
  const fit = () => { lmap.invalidateSize(); lmap.fitBounds(bounds, { animate: false }); };
  // the map starts hidden behind the street view, so fit it to the world the first time it has a size
  let ready = false; const m = lmap;
  const setup = () => { if (ready || m !== lmap || !box.clientWidth) return; ready = true; fit(); const z0 = m.getZoom(); m.setMinZoom(z0); m.setMaxZoom(z0 + 7); m.setMaxBounds([[-H * 1.2, -W * .1], [H * 2.2, W * 1.1]]); relabel(); };
  new ResizeObserver(setup).observe(box); setup();
  lmap.on('zoomend', relabel);
  const icon = L.divIcon({ className: 'lpin', html: '<span></span>', iconSize: [26, 26], iconAnchor: [13, 26] });
  let mk = null;
  lmap.on('click', e => {
    const x = Math.min(W, Math.max(0, e.latlng.lng)), y = Math.min(H, Math.max(0, H - e.latlng.lat));
    pt = { x, y }; if (mk) mk.setLatLng(e.latlng); else mk = L.marker(e.latlng, { icon, interactive: false }).addTo(lmap);
    $('#lockpin').disabled = false;
  });
  $$('.wtab').forEach(x => x.addEventListener('click', () => setTimeout(() => lmap?.invalidateSize(), 60)));
  $('#lockpin').onclick = () => { if (!pt) return; const lon = pt.x / W * 360 - 180, lat = MAP.LAT0 - pt.y / H * (MAP.LAT0 - MAP.LAT1); answer({ lat: +lat.toFixed(3), lon: +lon.toFixed(3) }, 'Pin dropped'); };
  setTimeout(() => { if (lmap === m && box.isConnected) { lmap.invalidateSize(); setup(); } }, 150);
}
async function leafletPin(answer) {
  const L = await loadLeaflet(), box = $('#lmap'); if (!box) return;
  if (!L) { box.outerHTML = '<div class="pmap" id="pmap"></div><button class="btn ghost" id="zout">Whole map</button>'; return svgPin(answer); }
  try { lmap?.remove(); } catch {}
  lmap = L.map(box, { worldCopyJump: true, zoomControl: true, attributionControl: true, minZoom: 1, doubleClickZoom: false, boxZoom: false }).setView([25, 10], 1);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '© OpenStreetMap contributors' }).addTo(lmap);
  let mk = null, pt = null;
  const icon = L.divIcon({ className: 'lpin', html: '<span></span>', iconSize: [26, 26], iconAnchor: [13, 26] });
  lmap.on('click', e => { pt = e.latlng.wrap(); if (mk) mk.setLatLng(e.latlng); else mk = L.marker(e.latlng, { icon }).addTo(lmap); $('#lockpin').disabled = false; });
  $$('.wtab').forEach(x => x.addEventListener('click', () => setTimeout(() => lmap?.invalidateSize(), 60)));
  $('#lockpin').onclick = () => { if (!pt) return; answer({ lat: +pt.lat.toFixed(4), lon: +pt.lng.toFixed(4) }, 'Pin dropped'); };
}

// ---------- pin (blank world map, no place names) ----------
// Leaflet gives real pinch-zoom and drag-to-pan; the map itself is our own country shapes, so no labels give it away.
async function pinUI(answer) {
  const box = $('#pmap'); if (!box) return;
  const L = await loadLeaflet();
  if (!L || !$('#pmap')) return svgPin(answer);
  try { lmap?.remove(); } catch {}
  const W = MAP.W, H = MAP.H, bounds = [[0, 0], [H, W]];
  lmap = L.map(box, { crs: L.CRS.Simple, minZoom: -6, maxZoom: 6, zoomControl: true, attributionControl: false, doubleClickZoom: false, boxZoom: false, zoomSnap: 0.25, zoomDelta: 0.5, maxBoundsViscosity: 0.9, inertia: true });
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.innerHTML = `<rect width="${W}" height="${H}" class="sea"/><path d="${MAP.d}" class="land"/>`;
  L.svgOverlay(svg, bounds, { interactive: false }).addTo(lmap);
  const fit = () => { lmap.invalidateSize(); lmap.fitBounds(bounds, { animate: false }); };
  fit(); const z0 = lmap.getZoom();
  lmap.setMinZoom(z0); lmap.setMaxZoom(z0 + 6); lmap.setMaxBounds([[-H * 1.2, -W * .1], [H * 2.2, W * 1.1]]);
  const icon = L.divIcon({ className: 'lpin', html: '<span></span>', iconSize: [26, 26], iconAnchor: [13, 26] });
  let mk = null, pt = null;
  lmap.on('click', e => {
    const x = Math.min(W, Math.max(0, e.latlng.lng)), y = Math.min(H, Math.max(0, H - e.latlng.lat));
    pt = { x, y };
    if (mk) mk.setLatLng(e.latlng); else mk = L.marker(e.latlng, { icon, interactive: false }).addTo(lmap);
    $('#lockpin').disabled = false; $('#pinhelp').textContent = 'Tap again to move it, then lock it in.';
  });
  $('#zout').onclick = () => lmap.flyToBounds(bounds, { duration: .35 });
  $('#lockpin').onclick = () => { if (!pt) return; const lon = pt.x / W * 360 - 180, lat = MAP.LAT0 - pt.y / H * (MAP.LAT0 - MAP.LAT1); answer({ lat: +lat.toFixed(3), lon: +lon.toFixed(3) }, 'Pin dropped'); };
  setTimeout(() => lmap && box.isConnected && lmap.invalidateSize(), 120);
}
// Fallback if the map library can't load: plain tap-to-pin on the whole map.
function svgPin(answer) {
  const box = $('#pmap'); if (!box) return;
  box.innerHTML = `<svg viewBox="0 0 ${MAP.W} ${MAP.H}" id="psvg"><rect width="${MAP.W}" height="${MAP.H}" class="sea"/><path d="${MAP.d}" class="land"/><g id="mypin" style="display:none"><circle r="7" stroke-width="2.5" class="pinc"/></g></svg>`;
  const svg = $('#psvg'); let pt = null;
  svg.addEventListener('click', e => {
    const r = svg.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width * MAP.W, y = (e.clientY - r.top) / r.height * MAP.H;
    pt = { x, y }; const g = $('#mypin'); g.style.display = ''; g.setAttribute('transform', `translate(${x},${y})`); $('#lockpin').disabled = false;
  });
  const z = $('#zout'); if (z) z.hidden = true;
  $('#pinhelp') && ($('#pinhelp').textContent = 'Tap to drop your pin. Tap again to move it.');
  $('#lockpin').onclick = () => { if (!pt) return; const lon = pt.x / MAP.W * 360 - 180, lat = MAP.LAT0 - pt.y / MAP.H * (MAP.LAT0 - MAP.LAT1); answer({ lat: +lat.toFixed(3), lon: +lon.toFixed(3) }, 'Pin dropped'); };
}

// ---------- letter lock ----------
function lockUI() {
  local.lock ||= { rows: [], pats: [], cur: '', done: false, word: unhide(S.q.k) };
  const L = local.lock, rows = [];
  for (let i = 0; i < 6; i++) {
    const g = L.rows[i] || (i === L.rows.length ? L.cur : ''), p = L.pats[i] || '';
    rows.push(`<div class="lrow5 ${i === L.rows.length && !L.done ? 'cur' : ''}">${[0, 1, 2, 3, 4].map(j => `<span class="tile ${p ? 'm-' + p[j] : ''} ${g[j] ? 'filled' : ''}" style="--j:${j}">${esc((g[j] || '').toUpperCase())}</span>`).join('')}</div>`);
  }
  const used = {}; L.rows.forEach((r, i) => [...r].forEach((ch, j) => { const m = L.pats[i][j]; if (used[ch] !== 'c') used[ch] = m === 'c' ? 'c' : (used[ch] === 'p' || m === 'p' ? 'p' : 'x'); }));
  const kb = ['qwertyuiop', 'asdfghjkl', '+zxcvbnm-'].map(r => `<div class="krow">${[...r].map(k => k === '+' ? '<button class="key wide" data-k="enter">Enter</button>' : k === '-' ? '<button class="key wide" data-k="del" aria-label="Delete">⌫</button>' : `<button class="key ${used[k] ? 'm-' + used[k] : ''}" data-k="${k}">${k.toUpperCase()}</button>`).join('')}</div>`).join('');
  const msg = L.done ? (L.solved ? `Solved in ${L.rows.length}!` : `The word was ${L.word.toUpperCase()}`) : '';
  return `<div class="lockgrid" id="lockgrid">${rows.join('')}</div><p class="lmsg" id="lmsg">${esc(msg)}</p>${L.done ? `<p class="muted center small">${ic('check')} Done</p>` : `<div class="keyboard">${kb}</div>`}`;
}
function lockWire() {
  const L = local.lock; if (tbOn()) lockTurn();
  const redraw = () => { $('.pbody').innerHTML = lockUI(); lockWire(); };
  const press = k => {
    if (L.done) return;
    if (k === 'del') L.cur = L.cur.slice(0, -1);
    else if (k === 'enter') {
      if (L.cur.length < 5) return flash('Five letters, please');
      if (!valid5.has(L.cur)) return flash('Not in my word list');
      if (tbOn()) { const s = lockLeft(); if (s) return flash(`A teammate goes next. Or wait ${Math.ceil(s / 1000)} s`); const w = L.cur; L.cur = ''; L.sent = [w, L.rows.length]; tbMove(['w', w, L.rows.length]); if (L.solved) fx.burst(); return redraw(); }
      const p = lockEval(L.cur, L.word); L.rows.push(L.cur); L.pats.push(p); L.cur = '';
      L.solved = p === 'ccccc'; L.done = L.solved || L.rows.length >= 6;
      const prog = { rows: L.pats, tries: L.rows.length, solved: L.solved };
      psend(L.done ? 'ans' : 'prog', L.done ? { a: prog } : { p: prog });
      if (L.solved) fx.burst();
    } else if (L.cur.length < 5) L.cur += k;
    redraw();
  };
  const flash = m => { $('#lmsg').textContent = m; $('.lrow5.cur')?.animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], { duration: 240 }); };
  $$('[data-k]').forEach(b => b.onclick = () => press(b.dataset.k));
  document.onkeydown = e => { if (S?.q?.type !== 'lock') return; if (e.key === 'Enter') press('enter'); else if (e.key === 'Backspace') press('del'); else if (/^[a-z]$/i.test(e.key)) press(e.key.toLowerCase()); };
}

// ---------- theme trail ----------
const trAdj = (a, b) => a !== b && Math.abs(a % 6 - b % 6) <= 1 && Math.abs(Math.floor(a / 6) - Math.floor(b / 6)) <= 1;
function trailUI(q) {
  const T = local.tr ||= { words: unhide(q.k), found: [], sel: [], hints: [], msg: '', done: false };
  const own = {}; T.found.forEach(k => T.words[k][1].forEach(i => own[i] = T.words[k][2] ? 'sp' : 'w' + (k % 6)));
  const hint = new Set(T.hints.filter(k => !T.found.includes(k)).flatMap(k => T.words[k][1]));
  const pos = i => [(i % 6) * 60 + 30, Math.floor(i / 6) * 60 + 30];
  const lines = T.found.map(k => `<polyline class="${T.words[k][2] ? 'sp' : 'w'}" points="${T.words[k][1].map(i => pos(i).join(',')).join(' ')}"/>`).join('');
  const spFound = T.found.some(k => T.words[k][2]);
  return `<p class="kicker center">${esc(q.clue)}</p>
    <p class="tr-count">${T.found.length} of ${T.words.length} words${spFound ? ` · ${ic('star')} theme word found` : ''}</p>
    <div class="tr-cur ${T.sel.length ? '' : 'msg'}" id="trcur">${T.sel.length ? esc(T.sel.map(i => q.grid[i]).join('')) : esc(T.msg || (T.done ? 'All found! Eyes on the TV.' : 'Drag across letters, or tap them one by one'))}</div>
    <div class="trg ph" id="trg"><svg viewBox="0 0 360 480" aria-hidden="true"><defs><marker id="trarrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="2.2" markerHeight="2.2" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#d9b25f"/></marker></defs>${lines}</svg>${[...q.grid].map((ch, i) => `<button class="${own[i] || ''} ${T.sel.includes(i) ? 'on' : ''} ${hint.has(i) ? 'hint' : ''}" data-i="${i}" ${own[i] || T.done ? 'disabled' : ''}>${ch}</button>`).join('')}</div>
    ${T.done ? '' : `<div class="row gap"><button class="btn ghost" id="trhint" ${T.hints.length >= 3 ? 'disabled' : ''}>${ic('lightbulb')}Hint (${3 - T.hints.length} left)</button><button class="btn ghost" id="trclr" ${T.sel.length ? '' : 'disabled'}>Clear</button><button class="btn full" id="trok" ${T.sel.length >= 3 ? '' : 'disabled'}>Check</button></div>`}`;
}
function trailWire(q) {
  const T = local.tr, grid = $('#trg'); if (!grid || T.done) return;
  const redraw = () => { $('.pbody').innerHTML = trailUI(q); trailWire(q); };
  const pos = i => [(i % 6) * 60 + 30, Math.floor(i / 6) * 60 + 30];
  // live path: a line through the picked letters with an arrow showing which way the word runs
  const soft = () => {
    $$('[data-i]', grid).forEach(b => { const k = T.sel.indexOf(+b.dataset.i); b.classList.toggle('on', k >= 0); b.classList.toggle('first', k === 0); b.classList.toggle('last', k > 0 && k === T.sel.length - 1); });
    const svg = $('svg', grid); svg.querySelector('.cur')?.remove(); svg.querySelector('.curdot')?.remove();
    if (T.sel.length) { const ns = 'http://www.w3.org/2000/svg';
      const dot = document.createElementNS(ns, 'circle'); const [x0, y0] = pos(T.sel[0]); dot.setAttribute('cx', x0); dot.setAttribute('cy', y0); dot.setAttribute('r', 13); dot.setAttribute('class', 'curdot'); svg.append(dot);
      if (T.sel.length > 1) { const pl = document.createElementNS(ns, 'polyline'); pl.setAttribute('points', T.sel.map(i => pos(i).join(',')).join(' ')); pl.setAttribute('class', 'cur'); pl.setAttribute('marker-end', 'url(#trarrow)'); svg.append(pl); } }
    const c = $('#trcur'); if (c) { c.textContent = T.sel.map(i => q.grid[i]).join('') || ' '; c.classList.remove('msg'); }
  };
  soft();
  const add = i => { if (T.found.some(k => T.words[k][1].includes(i))) return; const last = T.sel[T.sel.length - 1]; if (T.sel[T.sel.length - 2] === i) T.sel.pop(); else if (!T.sel.includes(i) && (last === undefined || trAdj(last, i))) { T.sel.push(i); navigator.vibrate?.(5); } soft(); };
  let dragging = false, moved = false, startI = -1;
  const check = () => {
    const word = T.sel.map(i => q.grid[i]).join(''), k = T.words.findIndex((w, j) => !T.found.includes(j) && w[1].length === T.sel.length && w[1].every((c, x) => c === T.sel[x]));
    if (k >= 0) { T.found.push(k); T.msg = T.words[k][2] ? `${word} is the theme word!` : `Found ${word}`; fx.sound('reveal'); if (T.words[k][2]) fx.burst(); }
    else if (T.words.some(w => w[0] === word)) T.msg = 'Right word, but it runs a different way';
    else { T.msg = word.length < 3 ? '' : `${word} isn't one of the words`; fx.sound('wrong'); }
    T.sel = []; T.done = T.found.length === T.words.length; dragging = false;
    const prog = { found: T.found.length, span: T.found.some(j => T.words[j][2]), hints: T.hints.length };
    if (k >= 0 && tbOn()) { const m = T.msg; tbMove(['f', k]); T.msg = m; }
    if (k >= 0) psend(T.done ? 'ans' : 'prog', T.done ? { a: prog } : { p: prog });
    redraw();
  };
  const cellAt = e => { const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-i]'); return el && grid.contains(el) ? +el.dataset.i : -1; };
  grid.onpointerdown = e => { const i = cellAt(e); if (i < 0) return; e.preventDefault(); dragging = true; moved = false; startI = i; if (!T.sel.length || !trAdj(T.sel[T.sel.length - 1], i) && T.sel[T.sel.length - 2] !== i) { if (!T.sel.includes(i)) T.sel = []; } add(i); };
  grid.onpointermove = e => { if (!dragging) return; const i = cellAt(e); if (i >= 0 && i !== T.sel[T.sel.length - 1]) { moved = true; add(i); } };
  const end = () => { if (!dragging) return; dragging = false; if (moved && T.sel.length >= 3) check(); else redraw(); };
  grid.onpointerup = end; grid.onpointercancel = end; grid.onpointerleave = end;
  $('#trok') && ($('#trok').onclick = check);
  $('#trclr') && ($('#trclr').onclick = () => { T.sel = []; T.msg = ''; redraw(); });
  $('#trhint') && ($('#trhint').onclick = () => { const left = T.words.map((w, j) => j).filter(j => !T.found.includes(j) && !T.hints.includes(j)); const k = left.find(j => !T.words[j][2]) ?? left[0]; if (k === undefined) return; T.hints.push(k); T.msg = 'The dashed letters make one word'; if (tbOn()) tbMove(['h', k]); psend('prog', { p: { found: T.found.length, span: T.found.some(j => T.words[j][2]), hints: T.hints.length } }); redraw(); });
}

// ---------- all-at-once games: the phone is a controller ----------
function liveInfo() {
  const L = S.live || {}, col = L.color?.[me.pid] || '#d9b25f';
  let line = 'Steer here';
  if (L.type === 'guard' && L.lives) line = L.lives[me.pid] > 0 ? `${L.lives[me.pid]} ${L.lives[me.pid] === 1 ? 'life' : 'lives'} left` : "You're out. Cheer the others on!";
  if (L.rounds && LIVE[L.type]?.rounds && L.round) line = `Round ${L.round} of ${L.rounds}`;
  const turns = S.q?.turns, k = turns ? turns.findIndex(t => t.includes(me.pid)) : -1;
  if (L.playing && turns && !L.playing.includes(me.pid)) return { col, line: k > S.q.i ? (k === S.q.i + 1 ? "Get ready, you're up next" : `You play in turn ${k + 1}`) : k < 0 ? 'You play in the last turn' : 'You had your turn. Cheer for someone!' };
  if (L.info?.[me.pid]) line = L.info[me.pid];
  if (L.type === 'soccer' && L.team) line = `You're on the ${L.team[me.pid] === 'A' ? 'red' : 'blue'} team · ${L.score?.A ?? 0} to ${L.score?.B ?? 0}`;
  return { col, line };
}
function liveUI(t) {
  const { col, line } = liveInfo(), G = LIVE[t];
  const pad = G.ctl === 'hold' ? `<button class="lbig hold" id="lhold">${ic('gauge')}<b>${G.hold}</b><small>Let go before the sharp corners</small></button>`
    : G.ctl === 'tap' ? `<button class="lbig tap" id="ltap">${ic('hand')}<b id="ltapn">${G.tap}</b><small id="ltaps">Tap as fast as you can</small></button>${meterHTML}`
    : G.ctl === 'table' ? `<canvas class="ptable" id="ptable"></canvas>`
    : G.ctl === 'slide' ? `<div class="lpad slide" id="lpad"><i class="lknob" id="lknob"></i><span>Slide left and right</span></div>`
    : G.ctl === 'turn' ? `<div class="lturn"><button class="lbtn" data-d="-1" aria-label="${G.left || 'Turn left'}">${ic('arrow-left')}</button><button class="lbtn" data-d="1" aria-label="${G.right || 'Turn right'}">${ic('arrow-right')}</button></div>`
    : G.ctl === 'arrows' ? `<div class="larrows"><div class="ldpad">${[['up', 0, -1, 'arrow-up'], ['left', -1, 0, 'arrow-left'], ['right', 1, 0, 'arrow-right'], ['down', 0, 1, 'arrow-down']].map(([k, x, y, icon]) => `<button class="lbtn ld-${k}" data-ax="${x}" data-ay="${y}" aria-label="Move ${k}">${ic(icon)}</button>`).join('')}</div><button class="lact" id="lact">${G.action}</button></div>`
    // floating stick on the right for the right thumb: it centres wherever that thumb lands; the action button sits on the left for the other thumb,
    // and the whole left side counts as a press, so a thumb that lands next to the circle still works
    : `${MIRROR[t] ? '<canvas class="lview" id="lview"></canvas>' : ''}<div class="lfloat ${G.action ? '' : 'solo'}">${G.action ? `<button class="lactzone" id="lact"><span class="lact">${G.action}</span></button>` : ''}<div class="lzone" id="lpad"><span class="lzhint">Put your thumb anywhere here and drag</span><i class="lbase" id="lbase"><i class="lknob" id="lknob"></i></i></div></div>`;
  // the knob and pad wear your colour on the TV, so you can tell which car is yours at a glance
  return `<div class="lhead"><span class="lsw" style="--c:${col}"></span><b>${esc(G.name)}</b></div><p class="lline" id="lline">${esc(line)}</p><p class="llink" id="llink" hidden></p><div class="lwrap" style="--pc:${col}">${pad}</div>`;
}
function liveStatus() {
  const l = $('#lline'); if (l) l.textContent = liveInfo().line;
  const k = $('#llink'); if (k) { const far = !D?.open && !(S.live?.playing && !S.live.playing.includes(me.pid)) && Date.now() - liveAt > 5000, t = !far ? '' : MIRROR[S.q?.type] && !LM?.on ? "Watch the TV for this one. To see the game here too, join the TV's Wi-Fi." : "Slow link. Join the TV's Wi-Fi for quicker controls."; if (k.textContent !== t) k.textContent = t; k.hidden = !t; }
  if (S.live?.go > 0 && goFrom !== S.v) { goFrom = S.v; goAt = Date.now() + S.live.go; } // tapping starts to count then
  // when only some people play at a time, everyone else's controls fade, and a buzz says it's your turn
  const w = $('.lwrap'), idle = !!S.live?.playing && !S.live.playing.includes(me.pid); if (w && w.classList.contains('idle') !== idle) { w.classList.toggle('idle', idle); if (!idle) navigator.vibrate?.([90, 60, 90]); }
}
let liveAt = 0, goAt = 0, goFrom = 0;
function liveWire(t) {
  liveAt = Date.now(); goAt = 0; D?.kick();
  liveStatus();
  // controls are rounded off and sent when they change. Over a direct link that's up to 30 times a second, and the latest is
  // repeated ten times a second in case one got lost. Without one, the phones in that position share the allowance (slowShare)
  const G = LIVE[t]; let v = G.ctl === 'slide' ? [.5] : G.ctl === 'turn' || G.ctl === 'hold' || G.ctl === 'tap' ? [0] : G.ctl === 'stick' ? [0, 0, 0, 0] : [0, 0, 0], seq = 0, sentAt = 0, sentKey = '', pending = 0;
  // when only a few people play at a time (table tennis), they share the whole allowance, and nobody else sends
  const on = () => !S.live?.playing || S.live.playing.includes(me.pid), n = S.live?.playing && t === 'pong' ? 4 : S.live?.playing?.length || S.players.length;
  const gap0 = () => t === 'pong' ? Math.max(90, n * 3400 / CAP) : slowShare(S.live?.slow ?? n).steer;
  const out = force => {
    if (!on()) return;
    const key = JSON.stringify(v); if (!force && key === sentKey) return;
    const wait = (D?.open ? 33 : gap0()) - (Date.now() - sentAt);
    if (!force && wait > 0) { clearTimeout(pending); pending = setTimeout(() => out(), wait); return; }
    clearTimeout(pending); sentAt = Date.now(); sentKey = key; seq = Math.max(seq + 1, Date.now()); fastSend('in', { v, s: seq }, 0, true);
  };
  const again = setInterval(() => { if (!$('.lhead')) return clearInterval(again); if (D?.open && Date.now() - sentAt > 95) out(true); }, 50);
  const keep = setInterval(() => { if (!$('.lhead')) return clearInterval(keep); if (Date.now() - sentAt > 3000) out(true); liveStatus(); }, 1000);
  const pad = $('#lpad'), knob = $('#lknob');
  LM?.stop(); LM = null;
  if (MIRROR[t] && $('#lview')) { // the same game on your own phone, whenever there is a direct link
    LC ||= createLive({ S: () => ({ mode: S.mode, teams: S.teams, players: Object.fromEntries(S.players.map(p => [p.id, p])) }), direct: () => false });
    LM = LC.mirror($('#lview'), me.pid, () => { const q = { t: 'lvneed', pid: me.pid }; if (!D?.send(q) && on() && slowShare(S.live?.slow ?? n).pic) net.send(q); }, () => v, () => !!D?.open);
    if (LOCAL) window.__lm = LM;
  }
  if (G.ctl === 'table') { v = [-1]; pongP = pongPad($('#ptable'), me.pid, id => S.live?.color?.[id] || '#d9b25f', id => id === 'cpu' ? 'Abu Shanab' : S.players.find(p => p.id === id)?.name || '', x => { v = [x]; out(); }); }
  if (G.ctl === 'slide') {
    const set = e => { const r = pad.getBoundingClientRect(); const u = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); v = [Math.round(u * 20) / 20]; knob.style.left = `${u * 100}%`; out(); };
    pad.onpointerdown = e => { e.preventDefault(); pad.setPointerCapture?.(e.pointerId); set(e); }; pad.onpointermove = e => { if (e.buttons || e.pointerType === 'touch') set(e); };
  }
  if (G.ctl === 'hold') { const b = $('#lhold'), held = new Set();
    b.onpointerdown = e => { e.preventDefault(); try { b.setPointerCapture?.(e.pointerId); } catch {} held.add(e.pointerId); b.classList.add('on'); v = [1]; out(S.players.length <= 10); navigator.vibrate?.(8); };
    b.onpointerup = b.onpointercancel = e => { held.delete(e.pointerId); if (!held.size) { b.classList.remove('on'); v = [0]; out(S.players.length <= 10); } }; }
  if (G.ctl === 'tap') { const b = $('#ltap'); let n = 0; // a running count, so taps sent together are never lost
    const big = $('#ltapn'), small = $('#ltaps'), ready = () => Date.now() >= goAt, M = tapMeter(b, () => on() && ready() && !S.live?.over);
    b.onpointerdown = e => { e.preventDefault(); if (!M.hit(e)) return; n++; v = [n]; out(); big.textContent = n; small.textContent = 'taps'; b.classList.add('pop'); setTimeout(() => b.classList.remove('pop'), 55); };
    b.oncontextmenu = e => e.preventDefault();
    const wait = setInterval(() => { if (!b.isConnected) return clearInterval(wait); const w = !ready() && !S.live?.over; b.classList.toggle('wait', w); if (w) small.textContent = `Get ready: ${Math.ceil((goAt - Date.now()) / 1000)}`; else if (small.textContent.startsWith('Get')) small.textContent = n ? 'taps' : 'Tap as fast as you can'; }, 100); }
  if (G.ctl === 'turn') { const held = []; const apply = () => { v = [held.length ? held[held.length - 1] : 0]; out(); };
    $$('[data-d]').forEach(b => { const d = +b.dataset.d; b.onpointerdown = e => { e.preventDefault(); try { b.setPointerCapture?.(e.pointerId); } catch {} b.classList.add('on'); held.push(d); apply(); navigator.vibrate?.(8); }; b.onpointerup = b.onpointercancel = () => { b.classList.remove('on'); const i = held.lastIndexOf(d); if (i >= 0) held.splice(i, 1); apply(); }; }); }
  if (G.ctl === 'arrows') {
    const held = new Map(); const apply = () => { let x = 0, y = 0; for (const [ax, ay] of held.values()) { x += ax; y += ay; } x = Math.sign(x); y = Math.sign(y); const m = Math.hypot(x, y) || 1; v = [Math.round(x / m * 100) / 100, Math.round(y / m * 100) / 100, v[2]]; out(); };
    $$('[data-ax]').forEach(b => { const d = [+b.dataset.ax, +b.dataset.ay];
      b.onpointerdown = e => { e.preventDefault(); try { b.setPointerCapture?.(e.pointerId); } catch {} b.classList.add('on'); held.set(e.pointerId + ':' + b.className, d); apply(); navigator.vibrate?.(6); };
      b.onpointerup = b.onpointercancel = e => { b.classList.remove('on'); for (const k of [...held.keys()]) if (k.startsWith(e.pointerId + ':')) held.delete(k); apply(); }; });
    const act = $('#lact');
    act.onpointerdown = e => { e.preventDefault(); act.classList.add('on'); v = [v[0], v[1], 1]; out(true); navigator.vibrate?.(15); };
    act.onpointerup = act.onpointercancel = act.onpointerleave = () => { act.classList.remove('on'); if (v[2]) { v = [v[0], v[1], 0]; out(true); } };
  }
  if (G.ctl === 'stick') {
    // floating stick: the base jumps to where the thumb first touches, so there's no need to hit the centre
    const base = $('#lbase'); let cx = 0, cy = 0, rad = 60, owner = null;
    const set = e => { let x = (e.clientX - cx) / rad, y = (e.clientY - cy) / rad; const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; }
      // analog: any direction, and how far you push sets the speed (rounded so small wobbles don't send)
      const mm = Math.hypot(x, y) < .15 ? 0 : 1;
      const q = D?.open ? 50 : 10; v = [Math.round(x * mm * q) / q, Math.round(y * mm * q) / q, v[2], v[3]]; knob.style.transform = `translate(${x * rad}px,${y * rad}px)`; out(); };
    pad.onpointerdown = e => { if (owner !== null) return; e.preventDefault(); owner = e.pointerId; const r = pad.getBoundingClientRect(); rad = Math.max(44, Math.min(80, r.width * .2));
      cx = e.clientX; cy = e.clientY; base.style.left = `${cx - r.left}px`; base.style.top = `${cy - r.top}px`; base.style.setProperty('--rad', `${rad}px`); pad.classList.add('on'); try { pad.setPointerCapture?.(e.pointerId); } catch {} set(e); navigator.vibrate?.(6); };
    pad.onpointermove = e => { if (e.pointerId === owner) set(e); };
    pad.onpointerup = pad.onpointercancel = e => { if (e.pointerId !== owner) return; owner = null; pad.classList.remove('on'); base.style.left = base.style.top = ''; v = [0, 0, v[2], v[3]]; knob.style.transform = ''; out(true); };
    const act = $('#lact');
    if (act) {
      act.onpointerdown = e => { e.preventDefault(); act.classList.add('on'); v = [v[0], v[1], 1, v[3] + 1]; out(true); navigator.vibrate?.(15); };
      act.onpointerup = act.onpointercancel = act.onpointerleave = () => { act.classList.remove('on'); if (v[2]) { v = [v[0], v[1], 0, v[3]]; out(); } };
    }
  }
}

// other players' runs arrive about once a second; move them along smoothly in between
function ghostNow(g) {
  if (!g.prev || !g.dt || g.v.length < 3) return g.v;
  const k = Math.min(1.5, (Date.now() - g.at) / 1000) / g.dt;
  return g.v.map((x, i) => i === g.v.length - 1 || i > 0 ? x : x + (x - g.prev[i]) * k);
}

// ---------- quick reflex games ----------
function arcadeWire(t) {
  const A = local.arc ||= { best: null, runs: 0 }, lower = !!ARCADE[t].lower;
  let lastSend = 0, sendT = 0;
  const push = live => { clearTimeout(sendT); const go = () => { lastSend = Date.now(); fastSend('prog', { p: { best: A.best, runs: A.runs, live } }, 0, true); }; if (Date.now() - lastSend > 900) go(); else sendT = setTimeout(go, 900); };
  const better = v => A.best == null || (lower ? v < A.best : v > A.best);
  arcGame?.stop();
  const ghosty = ['dash', 'dodge'].includes(t) && S.players.length <= 12; // the ghosts are too many messages for a big room
  const pal = S.pal || ['#d9b25f'], myIdx = S.players.findIndex(p => p.id === me.pid), color = pal[Math.max(0, myIdx) % pal.length];
  // a clock on the phone: time left; when time is up, a run already going keeps going
  clearInterval(local.arcClock); local.arcClock = setInterval(() => { const el = $('#arcclock'); if (!el) return clearInterval(local.arcClock);
    if (S?.q?.over && !local.overAt) local.overAt = Date.now();
    const s = Math.max(0, Math.ceil((localEnd - Date.now()) / 1000));
    el.textContent = local.overAt ? (arcGame?.playing ? 'Last run, keep going' : "Time's up") : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} left`; el.classList.toggle('hurry', !local.overAt && s <= 10); }, 250);
  clearInterval(local.arcBeat); local.arcBeat = setInterval(() => { if (!$('#arc')) return clearInterval(local.arcBeat); if (arcGame?.playing) fastSend('prog', { p: { best: A.best, runs: A.runs, live: true } }, 2500); }, 1000);
  arcGame = mountArcade(t, $('#arc'), {
    seed: S.q.seed || 0, color,
    canStart: () => !S?.q?.over,
    ghosts: () => ghosty ? Object.entries(ghostsIn).filter(([id, g]) => id !== me.pid && Date.now() - g.at < 3500).map(([id, g]) => ({ v: ghostNow(g), color: pal[(g.v[g.v.length - 1] || 0) % pal.length], name: S.players.find(p => p.id === id)?.name || '' })) : [],
    onPos: ghosty ? v => fastSend('gp', { v }, 1000) : null,
    best: () => A.best,
    onScore: v => { if (!lower && better(v)) { A.best = v; push(true); } },
    onEnd: v => { A.runs++; if (better(v) && (v > 0 || !lower)) A.best = v; const b = $('#arcbest'); if (b) b.textContent = `Best: ${fmt(A.best)} ${ARCADE[t].unit}`; push(false); }
  });
}

// ---------- mini crossword ----------
function miniState(q) {
  if (local.mx) return local.mx;
  const L = miniLayout(q.shape), sol = unhide(q.k), first = L.across[0]?.cells[0] ?? 0;
  return local.mx = { L, sol, v: Array(L.R * L.C).fill(''), sel: first, dir: 'a', checks: 0, bad: new Set(), done: false, sentAt: 0 };
}
const mxWords = (M, i) => ({ a: M.L.across.find(w => w.cells.includes(i)), d: M.L.down.find(w => w.cells.includes(i)) });
function miniUI(q) {
  const M = miniState(q), C = M.L.C, W = mxWords(M, M.sel), cur = W[M.dir] || W.a || W.d, dir = W[M.dir] ? M.dir : W.a ? 'a' : 'd';
  const clue = cur ? (dir === 'a' ? q.a : q.d).find(x => x[0] === cur.n)?.[1] : '';
  const cells = q.shape.join('').split('').map((ch, i) => ch === '#' ? '<i class="blk"></i>'
    : `<button class="${i === M.sel ? 'sel' : cur?.cells.includes(i) ? 'word' : ''} ${M.bad.has(i) ? 'bad' : ''} ${M.done ? 'ok' : ''} ${fresh(i)}" data-mc="${i}" aria-label="Square ${i + 1}${M.v[i] ? ', ' + M.v[i] : ''}">${M.L.num[i] ? `<sup>${M.L.num[i]}</sup>` : ''}${M.v[i]}</button>`).join('');
  const keys = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'].map((row, k) => `<div class="mx-row">${[...row].map(l => `<button data-mk="${l}">${l}</button>`).join('')}${k === 2 ? `<button class="wide" data-mk="back" aria-label="Delete">${ic('delete')}</button>` : ''}</div>`).join('');
  const filled = M.v.filter(Boolean).length, total = q.shape.join('').replace(/#/g, '').length;
  return `<p class="kicker center">Mini Crossword · ${M.done ? 'solved' : `${filled} of ${total} squares`}</p>
    <div class="mx-grid ph" style="--c:${C}">${cells}</div>
    ${M.done ? `<p class="lmsg center">${ic('check')} Solved! Eyes on the TV.</p>` : `
    <div class="mx-clue"><button data-mnav="-1" aria-label="Previous clue">${ic('chevron-left')}</button><p><b>${cur ? cur.n + (dir === 'a' ? ' Across' : ' Down') : ''}</b> ${esc(clue || '')}</p><button data-mnav="1" aria-label="Next clue">${ic('chevron-right')}</button></div>
    <p class="mx-msg" id="mxmsg">${M.msg || 'Tap a square twice to switch between across and down'}</p>
    <div class="mx-keys">${keys}</div>
    <button class="btn ghost small mx-check" id="mxcheck">${ic('check')}Check my letters</button>`}`;
}
function miniWire(q) {
  const M = local.mx, redraw = () => { $('.pbody').innerHTML = miniUI(q); miniWire(q); };
  const words = () => [...M.L.across.map(w => ['a', w]), ...M.L.down.map(w => ['d', w])];
  const curWord = () => { const W = mxWords(M, M.sel); return W[M.dir] || W.a || W.d; };
  const report = mv => {
    if (tbOn()) { if (mv) tbMove(mv); M.msg = !M.done && M.v.filter(Boolean).length === M.sol.replace(/#/g, '').length ? "Every square is filled, but something isn't right. Tap Check to see which." : ''; if (M.done) { fx.burst(); navigator.vibrate?.([20, 40, 20]); } return; }
    const total = M.sol.replace(/#/g, '').length, filled = M.v.filter(Boolean).length, right = M.v.filter((x, i) => x && x === M.sol[i]).length;
    M.done = right === total;
    const prog = { filled, right, checks: M.checks, solved: M.done };
    if (M.done) { psend('ans', { a: prog }); fx.burst(); navigator.vibrate?.([20, 40, 20]); }
    else if (Date.now() - M.sentAt > 700) { M.sentAt = Date.now(); psend('prog', { p: prog }); }
    M.msg = !M.done && filled === total ? "Every square is filled, but something isn't right. Tap Check to see which." : '';
  };
  const jumpWord = step => { const ws = words(), k = ws.findIndex(([d, w]) => d === M.dir && w === curWord()); const [d, w] = ws[(k + step + ws.length) % ws.length]; M.dir = d; M.sel = w.cells.find(i => !M.v[i]) ?? w.cells[0]; };
  $$('[data-mc]').forEach(b => b.onclick = () => { const i = +b.dataset.mc, W = mxWords(M, i); if (i === M.sel && W.a && W.d) M.dir = M.dir === 'a' ? 'd' : 'a'; else if (!W[M.dir]) M.dir = W.a ? 'a' : 'd'; M.sel = i; redraw(); });
  $$('[data-mnav]').forEach(b => b.onclick = () => { jumpWord(+b.dataset.mnav); redraw(); });
  $$('[data-mk]').forEach(b => b.onclick = () => {
    if (M.done) return; let mv = null; const k = b.dataset.mk, w = curWord(), pos = w ? w.cells.indexOf(M.sel) : -1;
    if (k === 'back') { if (M.v[M.sel]) M.v[M.sel] = ''; else if (pos > 0) { M.sel = w.cells[pos - 1]; M.v[M.sel] = ''; } M.bad.delete(M.sel); mv = ['l', M.sel, ' ']; }
    else { M.v[M.sel] = k; mv = ['l', M.sel, k]; M.bad.delete(M.sel); navigator.vibrate?.(5);
      if (w) { const next = w.cells.slice(pos + 1).find(i => !M.v[i]); if (next != null) M.sel = next; else if (pos < w.cells.length - 1) M.sel = w.cells[pos + 1]; else if (w.cells.some(i => !M.v[i])) M.sel = w.cells.find(i => !M.v[i]); else if (M.v.some((x, i) => !x && M.sol[i] !== '#')) jumpWord(1); } }
    report(mv); redraw();
  });
  $('#mxcheck') && ($('#mxcheck').onclick = () => { M.checks++; M.bad = new Set(M.v.map((x, i) => x && x !== M.sol[i] ? i : -1).filter(i => i >= 0)); M.msg = M.bad.size ? `${M.bad.size} letter${M.bad.size > 1 ? 's are' : ' is'} wrong, shown in red` : 'Every letter so far is right'; M.sentAt = 0; report(['c']); if (M.bad.size) M.msg = `${M.bad.size} letter${M.bad.size > 1 ? 's are' : ' is'} wrong, shown in red`; redraw(); });
}

// ---------- sudoku ----------
function sudokuUI(q) {
  const n = q.n, [br, bc] = n === 6 ? [2, 3] : [3, 3];
  const D = local.su ||= { g: [...q.puz].map(Number), sel: -1, mistakes: 0, done: false, sol: [...unhide(q.k)].map(Number), bad: -1 };
  const left = d => n - D.g.filter(v => v === d).length;
  const selV = D.sel >= 0 ? D.g[D.sel] : 0, sr = Math.floor(D.sel / n), sc = D.sel % n;
  const box = i => Math.floor(Math.floor(i / n) / br) * 10 + Math.floor((i % n) / bc);
  const cells = D.g.map((v, i) => {
    const r = Math.floor(i / n), c = i % n, given = q.puz[i] !== '0';
    const peer = D.sel >= 0 && (r === sr || c === sc || box(i) === box(D.sel));
    const cls = [given ? 'gv' : v ? 'fl' : '', i === D.sel ? 'sel' : '', peer && i !== D.sel ? 'peer' : '', selV && v === selV ? 'same' : '', i === D.bad ? 'bad' : '', fresh(i), (c + 1) % bc === 0 && c < n - 1 ? 'br' : '', (r + 1) % br === 0 && r < n - 1 ? 'bb' : ''].filter(Boolean).join(' ');
    return `<button class="${cls}" data-c="${i}" aria-label="Row ${r + 1} column ${c + 1}${v ? ', ' + v : ', empty'}">${v || ''}</button>`;
  }).join('');
  const pad = Array.from({ length: n }, (_, k) => k + 1).map(d => `<button class="sdkey" data-d="${d}" ${left(d) ? '' : 'disabled'}><b>${d}</b><small>${left(d) || ''}</small></button>`).join('');
  const empty = D.g.filter(v => !v).length;
  return `<p class="kicker center">Sudoku · ${empty ? `${empty} to go` : 'solved'}${D.mistakes ? ` · ${D.mistakes} slip${D.mistakes > 1 ? 's' : ''}` : ''}</p>
    <div class="sdk ph n${n}" style="--n:${n}">${cells}</div>
    ${D.done ? `<p class="lmsg center">${ic('check')} Solved! Eyes on the TV.</p>` : `<p class="lmsg center" id="sdmsg">${D.sel < 0 ? 'Tap an empty square' : D.g[D.sel] ? 'Pick an empty square' : 'Now tap a number'}</p><div class="sdpad" style="--n:${n}">${pad}</div>`}`;
}
function sudokuWire(q) {
  const D = local.su, redraw = () => { $('.pbody').innerHTML = sudokuUI(q); sudokuWire(q); };
  $$('[data-c]').forEach(b => b.onclick = () => { D.sel = +b.dataset.c; D.bad = -1; redraw(); });
  $$('[data-d]').forEach(b => b.onclick = () => {
    if (D.done || D.sel < 0 || D.g[D.sel]) return;
    const d = +b.dataset.d;
    if (D.sol[D.sel] === d) { D.g[D.sel] = d; D.bad = -1; navigator.vibrate?.(8); }
    else { D.mistakes++; D.bad = D.sel; fx.sound('wrong'); navigator.vibrate?.([40, 40, 40]); }
    if (tbOn()) tbMove(['d', D.sel, d]);
    const filled = D.g.filter((v, i) => v && q.puz[i] === '0').length;
    D.done = D.g.every(Boolean);
    const prog = { filled, mistakes: D.mistakes, solved: D.done };
    psend(D.done ? 'ans' : 'prog', D.done ? { a: prog } : { p: prog });
    if (D.done) fx.burst();
    redraw();
    if (D.bad >= 0) { const m = $('#sdmsg'); if (m) m.textContent = `${d} doesn't go there`; }
  });
}

// ---------- number target ----------
function targetUI(q) {
  const T = local.tg ||= { tiles: q.nums.map((v, i) => ({ v, id: i })), sel: null, op: null, hist: [], steps: [], msg: '', nid: 100 };
  const best = T.tiles.reduce((b, t) => Math.abs(t.v - q.target) < Math.abs(b.v - q.target) ? t : b, T.tiles[0]);
  const d = Math.abs(best.v - q.target);
  return `<p class="kicker center">Make this number</p><p class="tg-target ph">${q.target}</p>
    <div class="tg-tiles">${T.tiles.map(t => `<button class="tg-tile ${T.sel === t.id ? 'on' : ''} ${t.id >= 100 ? 'made' : ''}" data-t="${t.id}">${t.v}</button>`).join('')}</div>
    <div class="tg-ops">${['+', '-', '×', '÷'].map(o => `<button class="tg-op ${T.op === o ? 'on' : ''}" data-op="${o}" ${T.sel === null ? 'disabled' : ''} aria-label="${{ '+': 'plus', '-': 'minus', '×': 'times', '÷': 'divided by' }[o]}">${o === '-' ? '−' : o}</button>`).join('')}</div>
    <p class="lmsg center" id="tgmsg">${esc(T.msg || (T.sel === null ? 'Tap a number to start' : T.op ? 'Now tap another number' : 'Now tap a sign'))}</p>
    ${T.steps.length ? `<ol class="tg-steps ph">${T.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>` : ''}
    <div class="row gap"><button class="btn ghost" id="tgundo" ${T.hist.length ? '' : 'disabled'}>${ic('undo-2')}Undo</button><button class="btn ghost" id="tgreset" ${T.hist.length ? '' : 'disabled'}>Start over</button></div>
    <button class="btn big full" id="tglock">${ic('check')}Lock in ${best.v}${d ? ` (${d} away)` : ''}</button>`;
}
function targetWire(q, answer) {
  const T = local.tg, redraw = () => { $('.pbody').innerHTML = targetUI(q); targetWire(q, answer); };
  const lockIn = v => answer({ v, steps: T.steps }, `${v}${v === q.target ? ' · exact!' : ` · ${Math.abs(v - q.target)} away`}`);
  $$('[data-t]').forEach(b => b.onclick = () => {
    const id = +b.dataset.t, t = T.tiles.find(x => x.id === id); T.msg = '';
    if (T.sel === null || T.sel === id) { T.sel = T.sel === id ? null : id; T.op = null; return redraw(); }
    if (!T.op) { T.sel = id; return redraw(); }
    const a = T.tiles.find(x => x.id === T.sel), v = applyOp(a.v, T.op, t.v);
    if (!Number.isInteger(v) || v < 0) { T.msg = T.op === '÷' ? "That doesn't divide evenly" : 'That goes below zero'; T.op = null; fx.sound('wrong'); return redraw(); }
    T.hist.push({ tiles: T.tiles.map(x => ({ ...x })), steps: [...T.steps] });
    const nt = { v, id: T.nid++ };
    T.tiles = T.tiles.filter(x => x.id !== a.id).map(x => x.id === t.id ? nt : x);
    T.steps.push(`${a.v} ${T.op === '-' ? '−' : T.op} ${t.v} = ${v}`);
    T.sel = nt.id; T.op = null; navigator.vibrate?.(10);
    if (v === q.target) { fx.burst(); return lockIn(v); }
    redraw();
  });
  $$('[data-op]').forEach(b => b.onclick = () => { T.op = T.op === b.dataset.op ? null : b.dataset.op; T.msg = ''; redraw(); });
  $('#tgundo').onclick = () => { const h = T.hist.pop(); if (h) { T.tiles = h.tiles; T.steps = h.steps; T.sel = null; T.op = null; T.msg = ''; } redraw(); };
  $('#tgreset').onclick = () => { const h = T.hist[0]; if (h) { T.tiles = h.tiles; T.steps = []; T.hist = []; T.sel = null; T.op = null; T.msg = ''; } redraw(); };
  $('#tglock').onclick = () => { const best = T.tiles.reduce((b, t) => Math.abs(t.v - q.target) < Math.abs(b.v - q.target) ? t : b, T.tiles[0]); lockIn(best.v); };
}

// ---------- four by four ----------
function groupsUI() {
  local.g ||= { left: shuffle(S.q.words), sel: [], found: [], mistakes: 0, done: false, key: unhide(S.q.k) };
  const G = local.g;
  const bands = G.found.map(i => `<div class="gband g${i}"><b>Group ${G.found.indexOf(i) + 1}</b><span>${G.key[i].map(esc).join(', ')}</span></div>`).join('');
  return `<div class="gfound">${bands}</div>${G.done ? `<p class="lmsg">${G.found.length === 4 ? 'All four groups!' : 'Out of tries'}</p><p class="muted center small">Done. Eyes on the TV.</p>`
    : `<div class="ggrid">${G.left.map(w => `<button class="gtile ${G.sel.includes(w) ? 'on' : ''}" data-w="${esc(w)}"><span>${esc(w)}</span></button>`).join('')}</div>
    <div class="gmeta"><span>Mistakes left</span>${[0, 1, 2, 3].map(i => `<i class="${i < 4 - G.mistakes ? 'on' : ''}"></i>`).join('')}</div><p class="lmsg" id="gmsg"></p>
    <div class="row gap"><button class="btn ghost" id="gshuf">Shuffle</button><button class="btn ghost" id="gclr">Clear</button><button class="btn full" id="gsub" ${G.sel.length === 4 ? '' : 'disabled'}>Submit</button></div>`}`;
}
function groupsWire() {
  const G = local.g; if (G.done) return;
  const redraw = msg => { $('.pbody').innerHTML = groupsUI(); groupsWire(); if (msg) $('#gmsg').textContent = msg; };
  $$('[data-w]').forEach(b => b.onclick = () => { const w = b.dataset.w; if (G.sel.includes(w)) G.sel = G.sel.filter(x => x !== w); else if (G.sel.length < 4) G.sel.push(w); redraw(); });
  $('#gshuf').onclick = () => { G.left = shuffle(G.left); redraw(); };
  $('#gclr').onclick = () => { G.sel = []; redraw(); };
  $('#gsub').onclick = () => {
    if (tbOn()) { const sel = G.sel, id = [...sel].sort().join(), old = G.tried.find(t => [...t[0]].sort().join() === id); if (old) return redraw(`Your team already tried that`);
      const f = G.found.length; G.sel = []; tbMove(['g', sel]); if (G.found.length > f) fx.sound('reveal'); else navigator.vibrate?.(60); if (G.found.length === 4) fx.burst(); return redraw(G.found.length > f || G.done ? '' : G.tried[G.tried.length - 1]?.[2] ? 'One away!' : 'Not a group'); }
    const hit = G.key.findIndex(g => G.sel.every(w => g.includes(w)));
    let msg = '';
    if (hit >= 0) { G.found.push(hit); G.left = G.left.filter(w => !G.sel.includes(w)); fx.sound('reveal'); }
    else { G.mistakes++; msg = G.key.some(g => G.sel.filter(w => g.includes(w)).length === 3) ? 'One away!' : 'Not a group'; if (navigator.vibrate) navigator.vibrate(60); }
    G.sel = []; G.done = G.found.length === 4 || G.mistakes >= 4;
    const prog = { found: G.found.length, mistakes: G.mistakes };
    psend(G.done ? 'ans' : 'prog', G.done ? { a: prog } : { p: prog });
    if (G.found.length === 4) fx.burst();
    redraw(msg);
  };
}

// ---------- letter wheel ----------
function wheelUI() {
  local.w ||= { cur: '', words: [], list: unhide(S.q.k), letters: S.q.l };
  const W = local.w, pos = [[50, 14], [82, 32], [82, 68], [50, 86], [18, 68], [18, 32]];
  const score = W.words.reduce((s, w) => s + (w.length === 4 ? 1 : w.length) + (new Set(w).size === 7 ? 7 : 0), 0);
  return `<div class="wcur" id="wcur">${esc(W.cur.toUpperCase()) || '<span class="muted">Tap letters</span>'}</div><p class="lmsg" id="wmsg"></p>
    <div class="hexes phex">${[...W.letters].map((ch, i) => `<button style="left:${pos[i][0]}%;top:${pos[i][1]}%" data-l="${ch}">${ch.toUpperCase()}</button>`).join('')}<button class="mid" style="left:50%;top:50%" data-l="${S.q.c}">${S.q.c.toUpperCase()}</button></div>
    <div class="row gap"><button class="btn ghost" id="wdel">Delete</button><button class="btn ghost" id="wshuf">Shuffle</button><button class="btn full" id="went">Enter</button></div>
    <div class="wfound"><b>${W.words.length} words · ${score} pts</b><div>${W.words.slice().reverse().map(w => `<span>${esc(w)}${W.who?.[w] ? ` <small>${esc(W.who[w])}</small>` : ''}</span>`).join('')}</div></div>`;
}
function wheelWire() {
  const W = local.w;
  const redraw = msg => { $('.pbody').innerHTML = wheelUI(); wheelWire(); if (msg) $('#wmsg').textContent = msg; };
  $$('[data-l]').forEach(b => b.onclick = () => { if (W.cur.length < 12) W.cur += b.dataset.l; $('#wcur').textContent = W.cur.toUpperCase(); });
  $('#wdel').onclick = () => { W.cur = W.cur.slice(0, -1); $('#wcur').textContent = W.cur.toUpperCase(); };
  $('#wshuf').onclick = () => { W.letters = shuffle([...W.letters]).join(''); redraw(); };
  $('#went').onclick = () => {
    const w = W.cur; W.cur = '';
    if (w.length < 4) return redraw('At least 4 letters');
    if (!w.includes(S.q.c)) return redraw('Use the middle letter');
    if (W.words.includes(w)) return redraw('Already found');
    if (!W.list.includes(w)) return redraw('Not in my word list');
    if (tbOn()) tbMove(['w', w]); else W.words.push(w); psend('prog', { p: { words: W.words } });
    redraw(new Set(w).size === 7 ? 'All seven letters! Bonus!' : 'Nice!');
    if (new Set(w).size === 7) fx.burst();
  };
}

// ---------- one puzzle per team: teammates' moves land on every phone ----------
const tbOn = () => S?.phase === 'q' && !!S.q?.tb;
const psend = (t, x) => { if (!tbOn()) send(t, x); }; // in a team puzzle only moves are sent
const fresh = i => tbOn() && local.tbNew?.has(i) ? 'mate' : '';
const tbAt = () => S.q.dur * 1000 - Math.max(0, localEnd - Date.now());
const tbKey = () => local.key ??= unhide(S.q.k);
const tbSize = () => S.tbn?.[myState().team] || 1;
const first = id => S.players.find(p => p.id === id)?.name || 'A teammate';
let fingerDown = false, tbLater = false; // never redraw under a finger, or the tap is lost
addEventListener('pointerdown', () => { fingerDown = true; }, true);
for (const e of ['pointerup', 'pointercancel']) addEventListener(e, () => { fingerDown = false; if (tbLater) setTimeout(() => { if (!fingerDown && tbLater && tbOn()) tbSync(); }, 40); }, true);
function tbMove(mv) {
  const B = local.tb; B.pend.push([++B.seq, ...mv]); tbFill(); tbFlush();
}
// the first move goes at once, the next ones share a message, spaced out as the room grows. Unconfirmed moves are sent again
function tbFlush() {
  const B = local.tb; if (!B?.pend.length || B.t) return;
  const gap = Math.max(300, S.players.length * (S.pro ? 12 : 60)), wait = B.at + (B.pend[B.pend.length - 1][0] > B.sentTo ? gap : 2500) - Date.now(), q = local;
  const go = () => { B.t = 0; if (local !== q || !tbOn() || !B.pend.length) return; B.at = Date.now(); B.sentTo = B.seq; send('tb', { rn: S.round.n, mv: B.pend.slice(0, 60) }); tbFlush(); };
  if (wait <= 0) go(); else B.t = setTimeout(go, wait);
}
// builds my view: the TV's board plus my moves it hasn't confirmed, put into the same variables the solo puzzles use
function tbFill() {
  const q = S.q, t = q.type, key = tbKey(), srv = S.tb?.[myState().team], T = srv ? structuredClone(srv) : newBoard(t, q, key);
  const B = local.tb ||= { seq: T.ack[me.pid] || 0, pend: [], at: 0, sentTo: 0, t: 0 }, ack = T.ack[me.pid] || 0;
  B.pend = B.pend.filter(m => m[0] > ack); for (const [, ...m] of B.pend) tbApply(T, t, q, key, me.pid, m, tbAt(), tbSize());
  const old = B.T; B.T = T; const diff = (a, b) => new Set([...b].map((c, i) => a && c !== a[i] && T.last?.[0] !== me.pid ? i : -1).filter(i => i >= 0));
  if (t === 'mini') { const M = miniState(q); local.tbNew = diff(old?.v, T.v); M.v = [...T.v].map(c => c === ' ' || c === '#' ? '' : c); M.checks = T.checks; M.bad = new Set(T.bad); M.done = T.done === 1; }
  if (t === 'sudoku') { const D = local.su ||= { sel: -1, bad: -1, sol: [...key].map(Number) }; local.tbNew = diff(old?.g, T.g); D.g = [...T.g].map(Number); D.mistakes = T.miss; D.done = T.done === 1; if (D.bad >= 0 && D.g[D.bad]) D.bad = -1; }
  if (t === 'groups') { const G = local.g ||= { left: shuffle(q.words), sel: [], key }; G.found = T.found; G.tried = T.tried; G.mistakes = T.tried.length; G.done = !!T.done; const gone = new Set(T.found.flatMap(i => key[i])); G.left = G.left.filter(w => !gone.has(w)); G.sel = G.sel.filter(w => !gone.has(w)); }
  if (t === 'lock') { const L = local.lock ||= { cur: '', word: key }; L.rows = T.rows.map(r => r[0]); L.pats = T.rows.map(r => r[3]); L.done = !!T.done; L.solved = T.done === 1; L.note = '';
    if (L.sent && !B.pend.length) { const [w, i] = L.sent, r = T.rows[i]; L.sent = null; if (r?.[1] !== me.pid && !L.done) { if (!L.cur) L.cur = w; L.note = r ? `${first(r[1])} got there first` : ''; } } } // a teammate's try landed before mine: I keep my word
  if (t === 'trail') { const R = local.tr ||= { words: key, sel: [], msg: '' }; R.found = T.found; R.hints = T.hints; R.done = !!T.done; const used = new Set(T.found.flatMap(k => key[k][1])); if (R.sel.some(i => used.has(i))) R.sel = []; }
  if (t === 'wheel') { const W = local.w ||= { cur: '', list: key, letters: q.l }; W.words = T.words.map(w => w[0]); W.who = Object.fromEntries(T.words.filter(w => w[1] !== me.pid).map(w => [w[0], first(w[1])])); }
}
function tbSync() {
  const srv = S.tb?.[myState().team], t = S.q.type; if (!srv || !$('.pbody')) return;
  if (fingerDown) { tbLater = true; return; } tbLater = false;
  const was = local.tb?.T, sig = T => T && JSON.stringify({ ...T, ack: 0, last: 0, did: 0, n: 0, ms: 0, rows: T.rows?.map(r => r[0]) }), done = was?.done; const before = sig(was), note = $('#gmsg, #wmsg')?.textContent || '';
  tbFill(); tbBar(); tbFlush();
  if (sig(local.tb.T) === before && !local.lock?.note) return;
  const ui = { lock: lockUI, groups: groupsUI, wheel: wheelUI, sudoku: () => sudokuUI(S.q), mini: () => miniUI(S.q), trail: () => trailUI(S.q) }[t], wire = { lock: lockWire, groups: groupsWire, wheel: wheelWire, sudoku: () => sudokuWire(S.q), mini: () => miniWire(S.q), trail: () => trailWire(S.q) }[t];
  const sc = $('.wfound')?.scrollTop; $('.pbody').innerHTML = ui(); wire(); const m = $('#gmsg, #wmsg'); if (m && note) m.textContent = note; if (sc) $('.wfound').scrollTop = sc;
  if (local.tb.T.done === 1 && !done) { fx.burst(); navigator.vibrate?.([20, 40, 20]); }
}
function tbBar() {
  const bar = $('#tbbar'); if (!bar) return; const T = local.tb?.T, l = T?.last, mates = S.players.filter(p => p.team === myState().team && p.id !== me.pid);
  if (!T?.done && l?.[0] === me.pid && bar.dataset.h) return; // my own move doesn't wipe a teammate's
  const h = T?.done ? (T.done === 1 ? `${ic('check')}<b>Your team did it!</b>` : 'Out of tries') : l && l[0] !== me.pid ? `<span>${esc(lastTxt(T, S.q.type, first(l[0])))}</span>` : mates.length ? `${ic('users-round')}<span>Same puzzle for all ${mates.length + 1} of you</span>` : '<span>Your team puzzle</span>';
  if (bar.dataset.h !== h) { bar.dataset.h = h; bar.innerHTML = h; bar.classList.remove('pop'); void bar.offsetWidth; bar.classList.add('pop'); }
}
// Letter Lock: teammates take turns, so nobody burns all six tries
const lockLeft = () => local.tb?.T ? lockWait(local.tb.T, me.pid, tbAt(), tbSize()) : 0;
function lockTurn() {
  clearTimeout(local.turnT); const L = local.lock, m = $('#lmsg'); if (!m || L.done) return;
  const s = lockLeft(); if (L.note) { m.textContent = L.note; L.note = ''; local.turnT = setTimeout(lockTurn, 2500); return; }
  if (s) { m.textContent = `Teammate's turn, or yours in ${Math.ceil(s / 1000)} s`; local.turnT = setTimeout(lockTurn, 500); local.waited = 1; } else if (local.waited) { local.waited = 0; m.textContent = 'Anyone can try now'; }
}

// ---------- results ----------
function vReveal() {
  const r = S.reveal?.res?.[me.pid], t = S.q?.type, { rank, of } = rankOf();
  const team = S.mode === 'teams' && S.teams.find(x => x.id === myState().team), tg = team && S.reveal?.tg?.[team.id];
  if (r?.ko || myState().out && team) { // knocked out: this answer was about getting back in, not about points
    app.innerHTML = frame(`<section class="pbody center result ${r?.back ? 'good' : 'bad'}"><div class="rbig">${r?.back ? "You're back in!" : 'Still knocked out'}</div><p>${r?.back ? 'Your points count again from now on.' : koWay(t)}</p>${S.reveal?.text ? `<p class="ranswer">${esc(S.reveal.text)}</p>` : ''}${r?.txt ? `<p class="muted">${esc(r.txt)}</p>` : ''}</section>`, 'tint-' + t);
    if (r?.back) { fx.confetti(1500); navigator.vibrate?.([40, 40, 120]); } return;
  }
  app.innerHTML = frame(`<section class="pbody center result ${r?.ok ? 'good' : r ? 'bad' : ''}">
    <div class="rbig">${S.reveal?.sum && tg ? (S.reveal.sum[team.id]?.startsWith('solved') || tg.pts >= 600 ? 'Nice teamwork!' : tg.pts > 0 ? 'Some points!' : 'Not this time') : tg?.pts > 0 && !r?.ok ? 'Your team scored!' : r ? (r.author ? 'Nice bluff!' : r.ok ? (t === 'ballpark' || t === 'pin' ? 'Close!' : isLive(t) ? 'You won!' : 'Correct!') : (r.pts > 0 ? 'Some points!' : 'Not this time')) : S.q?.turns ? (S.q.turns.findIndex(x => x.includes(me.pid)) > S.q.i ? (S.q.turns[S.q.i + 1].includes(me.pid) ? "You're up next!" : 'Your turn is coming') : 'You had your turn') : 'No answer'}</div>
    ${!r && S.q?.turns && !tg?.pts ? '' : !S.soft && !((tg ? tg.pts : r?.pts) || 0) ? '<div class="rpts zero">ZERO</div>' : `<div class="rpts">+${fmt((tg ? tg.pts : r?.pts) || 0)}</div>`}
    ${S.reveal?.most && !r?.author && (r || tg) && ((tg ? tg.pts : r?.pts) || 0) <= S.reveal.most ? `<p class="rmost">out of ${fmt(S.reveal.most)}</p>` : ''}
    ${tg ? `<p class="rteam" style="--tc:${team.color}">for <b>${esc(team.name)}</b></p>${tg.by ? `<p class="muted">${esc(tg.by)}</p>` : ''}` : ''}
    ${S.reveal?.text ? `<p class="ranswer">${esc(S.reveal.text)}</p>` : ''}
    ${r?.txt ? `<p class="muted">${esc(r.txt)}</p>` : ''}
    ${r?.parts?.length ? partsHTML(r.parts) : ''}
    <p class="rrank">${S.mode === 'teams' ? 'Your team is' : "You're"} <b>#${rank}</b> of ${of}</p></section>`, 'tint-' + t);
  if (r?.ok) { fx.burst(); if (navigator.vibrate) navigator.vibrate([40, 40, 40]); }
}
function vBoard() { const { rank, of } = rankOf(); app.innerHTML = frame(`<section class="pbody center"><p class="kicker">Leaderboard</p><div class="rankbig">#${rank}</div><p>${S.mode === 'teams' ? 'Your team' : 'You'} out of ${of}</p><p class="muted">Check the TV for the full board.</p></section>`); }
function vFinal() { const { rank } = rankOf(); if (S.aw && !(S.fin > 300)) { const [t, id] = S.aw, meWon = id === me.pid; app.innerHTML = frame(`<section class="pbody center"><p class="kicker">${meWon ? 'You won' : 'The award for'}</p><h1 class="ptitle">${esc(t)}</h1><p class="muted">${meWon ? 'Stand up and take a bow!' : id ? esc(S.players.find(p => p.id === id)?.name || '') : 'Is it you?'}</p></section>`); if (meWon) { fx.confetti(4000); try { navigator.vibrate?.([60, 40, 120]); } catch {} } return; } if (S.fin > 300) { app.innerHTML = frame('<section class="pbody center"><h1 class="ptitle">And the winner is…</h1><p class="muted">Eyes on the TV.</p></section>'); setTimeout(() => { if (S.phase === 'final') { S.fin = 0; vFinal(); } }, S.fin); return; } app.innerHTML = frame(`<section class="pbody center"><p class="kicker">Final</p><div class="rankbig">#${rank}</div><h2>${rank === 1 ? 'Champion!' : rank <= 3 ? 'On the podium!' : 'Great game!'}</h2><p class="muted">Happy New Year!</p></section>`); if (rank <= 3) fx.confetti(4000); }

function midnightPhone(at) {
  const target = Date.now() + at; $('.midnight')?.remove(); window.__midShow?.stop();
  const el = document.createElement('div'); el.className = 'midnight phone-mid mid2';
  el.innerHTML = `<div class="mid-in"><p class="mid-label" id="mlabel">Until midnight</p><div class="mclock" id="mclock"></div><button class="btn big" id="mhorn" hidden>${ic('megaphone')}Blow a horn</button></div><button class="icon close" aria-label="Close">${ic('x')}</button>`;
  document.body.append(el);
  let show = null;
  $('.close', el).onclick = () => { show?.stop(); el.remove(); };
  const tick = () => { if (!el.isConnected) return; const left = target - Date.now();
    if (left <= 0) {
      $('#mlabel', el).textContent = 'Happy New Year!'; $('#mclock', el).textContent = String(new Date(target + 1000).getFullYear()); el.classList.remove('last60'); el.classList.add('boom'); fx.confetti(10000);
      if (navigator.vibrate) navigator.vibrate([100, 50, 100, 50, 300]);
      import('./show.js').then(m => { if (!el.isConnected) return; show = window.__midShow = m.mount(el, { rate: 2, sound: false }); show.finale(45000); const h = $('#mhorn', el); h.hidden = false; h.onclick = () => m.sound.horn(0); });
      return; }
    const s = Math.ceil(left / 1000); el.classList.toggle('last60', s <= 60);
    $('#mclock', el).textContent = s <= 60 ? s : [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map(n => String(n).padStart(2, '0')).join(':'); setTimeout(tick, 250); };
  tick();
}

// ---------- Spelling Bee on the phone: hear the word here, check each try at once ----------
function spellUI(q) {
  const L = local.sb ||= { tries: 0, hints: [], typed: '', msg: '' };
  const has = f => !!f;
  return `<div class="kq"><p class="kicker center ksm">Word ${q.i + 1} of ${q.of}</p>
    <button class="sb-hear" id="psbHear" ${has(q.wf) ? '' : 'disabled'} aria-label="Hear the word">${ic('volume-2')}</button>
    <p class="center muted small ksm">${has(q.wf) ? 'Tap to hear it again' : 'Listen to the TV'}</p>
    <div class="row gap center sb-hbtns"><button class="btn ghost ${L.hints.includes('d') ? 'on' : ''}" id="psbDef">${ic('info')}Definition</button><button class="btn ghost ${L.hints.includes('s') ? 'on' : ''}" id="psbSent">${ic('message-circle')}Sentence</button></div>
    <p class="sb-hint" id="psbHint">${esc(L.hint || '')}</p></div>
    <p class="lmsg center" id="psbMsg">${esc(L.msg)}</p>
    <div class="sb-slots p ${q.len ? 'dash' : 'word'}" id="psbSlots" aria-live="polite" aria-label="Your spelling">${spellSlots(L.typed, q.len)}</div>
    ${padHTML({ enter: 'Check', digits: false })}`;
}
function spellSlots(typed, len = 0) {
  const ch = [...typed.toLowerCase()];
  if (len) return Array.from({ length: Math.max(len, ch.length) }, (_, i) => ch[i] ? `<i class="f">${esc(ch[i])}</i>` : '<i></i>').join('');
  return ch.length ? `<span class="sb-word">${esc(ch.join(''))}</span>` : '<span class="sb-empty">Tap the letters below</span>';
}
function spellWire(q, answer) {
  const L = local.sb, word = unhide(q.k).toLowerCase();
  const hear = f => { if (f) playLine(f); };
  if (!L.heard && q.wf) { L.heard = true; } // the TV says it first; this button repeats it here
  $('#psbHear').onclick = () => { hear(q.wf); $('#psbHear').classList.remove('pulse'); void $('#psbHear').offsetWidth; $('#psbHear').classList.add('pulse'); };
  const hint = (k, text, f) => { if (!L.hints.includes(k)) L.hints.push(k); L.hint = text; $('#psbHint').textContent = text; hear(f); $('#psb' + (k === 'd' ? 'Def' : 'Sent')).classList.add('on'); };
  $('#psbDef').onclick = () => hint('d', q.db, q.df);
  $('#psbSent').onclick = () => hint('s', q.sb, q.sf);
  const say = m => { L.msg = m; $('#psbMsg').textContent = m; };
  const store = { get v() { return L.typed; }, set v(x) { L.typed = x.toLowerCase(); } };
  // every word here is one word, so the space bar only says so and never spoils a try
  wireKeys(store, { max: 24, allow: k => { if (k === ' ') say('No space needed, it is one word.'); return /^[a-z]$/i.test(k); }, show: () => { $('#psbSlots').innerHTML = spellSlots(L.typed, q.len); }, onInput: () => { if (L.msg) say(''); }, onEnter: check });
  function check() {
    const g = L.typed.trim().toLowerCase(); if (!g) return;
    L.seen ||= []; if (!L.seen.includes(g)) { L.seen.push(g); L.tries++; }
    if (g === word) { fx.sound('reveal'); $('#psbSlots').classList.add('win'); setTimeout(() => answer({ w: g, tries: L.tries, hints: L.hints.length, seen: L.seen }, `${g.toUpperCase()} · ${L.tries === 1 ? 'first try' : L.tries + ' tries'}`), 650); return; }
    fx.sound('wrong'); if (navigator.vibrate) navigator.vibrate([40, 40, 40]);
    send('prog', { p: { tries: L.tries, hints: L.hints.length, seen: L.seen } });
    say(`Not quite. Try again${L.tries > 1 ? ` (${L.tries} tries)` : ''}.`);
    const sl = $('#psbSlots'); sl.classList.remove('shake'); void sl.offsetWidth; sl.classList.add('shake');
  }
}
