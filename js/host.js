// Host screen: runs the game, owns the state, shows the big screen.
import { directHost } from './direct.js';
import { connect, LOCAL, hostLanes, pushGap, setPro, PLAN } from './net.js';
const isPro = () => PLAN === 'pro';
import { SONG_KINDS, songCat } from './song-cats.js';
import { GIBBERISH } from './gibberish.js';
import { SONG_IDS } from './song-ids.js';
import { songArtistWords, bestTrack } from './song-match.js';
import { $, $$, esc, shuffle, pick, uid, fmt, hide, unhide, decodeHTML, ROUNDS, ROUND_CATS, TEAM_COLORS, TEAM_NAMES, NAME_MAX, swapText, badge, matches, copied, km, speedPts, pinPts, culturePts, streetPts, STREET_BONUS, distTxt, wheelPts, STAGE_PTS, SONG_CLIPS, EARLY, teamBy, teamRule, koWay, koBack } from './shared.js';
import { TRIVIA, BALLPARK, PINS, EMOJI, GROUPS, BUZZ, OPENTDB_CATS, CLUES, CULTURES, SONGS, SONG_ALT, STREETS } from './content.js';
import { ANSWERS5, WHEELS, VALID5 } from './words.js';
import { MORE_ANSWERS5 } from './content-more.js';
import { SPELL, spellLine } from './content-spell.js';
import { drawHilo, picOf } from './hilo-decks.js';
import { PICS } from './hilo-pics.js';
import { makeSudoku, makeTarget, SUDOKU_LEVELS, targetPts, miniLayout } from './puzzles.js';
import { EXAMPLES, mountExample } from './examples.js';
import { MINIS } from './content-mini.js';
import { QUIZ, STATEMENTS } from './content-whos.js';
import { ARCADE, isArcade, arcadeRanks } from './arcade.js';
import { LAND } from './culture-land.js';
import { TRAILS } from './content-trail.js';
import { HOWTO, howHTML } from './howto.js';
import { mountDemo, LIKE } from './demo.js';
import { LIVE, isLive, createLive, PAL } from './live-host.js';
import { ladderHTML, ladderStage, roadStart, roadEnd, roadHTML, outStrip } from './ladder.js';
import { thumb } from './thumbs.js';
const V5 = new Set(VALID5.split(' '));
const LOCK_WORDS = [...new Set([...ANSWERS5, ...MORE_ANSWERS5.filter(w => w.length === 5 && V5.has(w))])];
import { MAP } from './world.js';
import { mount as mountShow, sound as showSound } from './show.js';
import { fx } from './fx.js';
import { ic, avi } from './icons.js';
import { castNo, CAST_N } from './cast.js';
import { randomCast } from './look.js';
import { enter, opening, beams, clearEntrances } from './stage.js';
import { buddy, wearTeams, wipe, popWords, countUp, callout, calloutHTML } from './juice.js';
import { mountWalk } from './walk.js';
import { gKey, setGKey, loadGMaps, findPano, mountGSV, keyReady, localKey, hasEnvKey } from './gmaps.js';
import { createMafia, mafiaDefaults } from './mafia-host.js';
import { HOW, GAME_HOW, abuNarrates, abuJokes, speak, hush, canSpeak, VOICES, setVoice, watchVoice, voiceStatus, pregen, lightDevice, MIDNIGHT_LINES, hasRecording, voiceReady, playLine, lineFile, SHOWDOWN, STAGE, speaking } from './narrator.js';
import { music } from './music.js';
import { POWERS } from './powers.js';
import { crowdTV, crowdClear } from './crowd.js';
import { abuLine, abuAny, setAbu, setAbuDir, abuOn, resetAbu } from './abu.js';
import { showAbuFigure, abuFigureStage } from './abu-figure.js';
import { createConquest, conquestDefaults, CQI } from './conquest-host.js';
import { classicCfg } from './conquest-rules.js';
import { count, countAnswers, pickAwards } from './awards.js';
import { createShowdown, sdDefaults, TWISTS } from './showdown-host.js';
import { newBoard, apply as tbApply, progress as tbProgress, didTxt } from './team-board.js';
import { createRoster } from './roster.js';
import { createParty, partyDefaults, PARTY, isParty } from './party-host.js';

const app = $('#app');
const LS_KEY = 'mr-host';
const CUSTOM_KEY = 'mr-custom';
const PRESETS = {
  full: [
    { type: 'trivia', n: 8, cats: [], level: 'ladder', src: 'built' },
    { type: 'hilo', n: 6 }, { type: 'race', n: 1 }, { type: 'emoji', n: 6 }, { type: 'pin', n: 5, cat: 'Landmarks' },
    { type: 'gibberish', n: 6 }, { type: 'lock', n: 1 }, { type: 'rope', n: 1, rounds: 3 }, { type: 'ballpark', n: 5 },
    { type: 'street', n: 4 }, { type: 'groups', n: 1 }, { type: 'clues', n: 4 }, { type: 'bumper', n: 1, rounds: 5 }, { type: 'culture', n: 4 },
    { type: 'song', n: 5 }, { type: 'whos', n: 6 }
  ],
  // for 16 or more phones. Like a TV show: start easy and loud, never two of the same kind in a row, bodies then brains,
  // the knockout in the middle, the social round late, and a fast trivia finish with everything on the line
  big: [
    { type: 'hilo', n: 5 }, { type: 'rope', n: 1, rounds: 3 }, { type: 'trivia', n: 6, cats: [], level: 'ladder', src: 'built' }, { type: 'emoji', n: 5 },
    { type: 'pong', n: 1 }, { type: 'gibberish', n: 5 }, { type: 'whos', n: 5 }, { type: 'stack', n: 1 }, { type: 'song', n: 5 }, { type: 'trivia', n: 5, cats: [], level: 'ladder', src: 'built' }
  ],
  quick: [{ type: 'trivia', n: 6, cats: [], level: 'ladder', src: 'built' }, { type: 'street', n: 3 }, { type: 'race', n: 1 }, { type: 'emoji', n: 5 }, { type: 'clues', n: 3 }, { type: 'gibberish', n: 5 }],
  guess: [{ type: 'street', n: 5 }, { type: 'culture', n: 5 }, { type: 'song', n: 6 }, { type: 'clues', n: 5 }, { type: 'pin', n: 5, cat: '' }],
  together: [{ type: 'guard', n: 1 }, { type: 'bumper', n: 1, rounds: 5 }],
  arcade: [{ type: 'stack', n: 1 }, { type: 'dash', n: 1 }, { type: 'tiles', n: 1 }, { type: 'flap', n: 1 }, { type: 'dodge', n: 1 }],
  puzzles: [{ type: 'mini', n: 1 }, { type: 'trail', n: 1 }, { type: 'sudoku', n: 1, level: 'easy' }, { type: 'groups', n: 1 }, { type: 'lock', n: 1 }, { type: 'wheel', n: 1 }],
  words: [{ type: 'spell', n: 5 }, { type: 'lock', n: 1 }, { type: 'groups', n: 1 }, { type: 'wheel', n: 1 }, { type: 'gibberish', n: 6 }, { type: 'emoji', n: 6 }]
};

let S, net, used = { trivia: new Set(), hilo: new Set(), ballpark: new Set(), pin: new Set(), emoji: new Set(), gibberish: new Set(), lock: new Set(), trail: new Set(), mini: new Set(), groups: new Set(), wheel: new Set(), spell: new Set(), buzz: new Set(), clues: new Set(), culture: new Set(), song: new Set(), street: new Set() };
// Questions already shown are remembered on this device for 90 days after the last game,
// so later games, that night or weeks later, get new ones until a pool runs out.
const USED_KEY = 'mr-used-v1';
const LV3 = ['easy', 'medium', 'hard'];
const qkey = x => { const v = x?.q ?? x?.l ?? x; return typeof v === 'string' || typeof v === 'number' ? String(v) : JSON.stringify(Array.isArray(v) ? v.slice(0, 2) : v); };
function saveUsed() { try { localStorage.setItem(USED_KEY, JSON.stringify({ t: Date.now(), u: Object.fromEntries(Object.entries(used).map(([k, v]) => [k, [...v]])) })); } catch {} }
function resetUsed() { Object.values(used).forEach(v => v.clear()); try { localStorage.removeItem(USED_KEY); } catch {} }
try { const j = JSON.parse(localStorage.getItem(USED_KEY) || 'null'); if (j && Date.now() - j.t < 90 * 864e5) for (const [k, v] of Object.entries(j.u || {})) if (used[k]) v.forEach(x => used[k].add(x)); } catch {}
let timerRAF = 0, revealTimer = 0;

function fresh(code) {
  return { v: 0, code, phase: 'lobby', mode: 'solo', nTeams: 2, teams: [], players: {}, plan: structuredClone(PRESETS.full),
    ri: -1, qi: -1, round: null, qs: [], q: null, qStart: 0, ans: {}, prog: {}, reveal: null, buzz: null, teamPts: {}, title: 'Midnight Rounds', game: 'night', maf: mafiaDefaults(), cq: conquestDefaults(), pg: partyDefaults(), sdc: sdDefaults() };
}
function save() { try { localStorage.setItem(LS_KEY, JSON.stringify({ ...S, savedAt: Date.now() })); } catch {} }
function custom() { try { return JSON.parse(localStorage.getItem(CUSTOM_KEY)) || {}; } catch { return {}; } }

export function startHost() {
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(LS_KEY)); } catch {}
  if (!new URLSearchParams(location.search).has('bots') && saved && Date.now() - saved.savedAt < 6 * 3600e3 && saved.phase !== 'final' && Object.keys(saved.players || {}).length) {
    resumePrompt(saved);
  } else begin(fresh(newCode()));
}
function newCode() { return Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.floor(Math.random() * 24)]).join(''); }

function resumePrompt(saved) {
  app.innerHTML = `<main class="center-stage"><div class="card narrow">
    <h2>Pick up where you left off?</h2>
    <p>Game <b>${esc(saved.code)}</b> has ${Object.keys(saved.players).length} players and is on ${saved.phase === 'lobby' ? 'the lobby' : 'round ' + (saved.ri + 1)}.</p>
    <div class="row gap"><button class="btn big" id="resume">Resume game</button><button class="btn ghost" id="newgame">Start a new game</button></div></div></main>`;
  $('#resume').onclick = () => { if (saved.phase === 'sd') { saved.phase = saved.ri >= 0 ? 'board' : 'lobby'; saved.sd = null; } if (['q', 'reveal'].includes(saved.phase)) saved.phase = 'board'; begin(saved); };
  $('#newgame').onclick = () => begin(fresh(newCode()));
}

function begin(state) {
  S = state;
  if (state.voice) setVoice(state.voice);
  setAbu(state.abu !== false); showAbuFigure(abuOn()); voiceReady().then(() => { setAbuDir(abuJokes()); if (abuNarrates()) { S.narr = abuOn(); if (S.phase === 'lobby') renderLobby(); } }); // one voice: Abu Shanab explains the games too
  if (Array.isArray(S.plan)) S.plan = S.plan.filter(r => ROUNDS[r.type] && !ROUNDS[r.type].off);
  S.game ||= 'night'; S.maf ||= mafiaDefaults(); S.maf.cfg = { ...mafiaDefaults().cfg, ...S.maf.cfg }; S.cq ||= conquestDefaults(); { const d = partyDefaults(); S.pg ||= d; for (const k of Object.keys(PARTY)) S.pg[k] = { ...d[k], ...S.pg[k] }; if (S.phase === 'party' && !S.pg.run) S.phase = 'lobby'; } if (S.cq.cfg && !S.cq.cfg.rules2) classicCfg(S.cq.cfg);
  window.__code = () => S.code;
  save();
  net?.close?.();
  lanes?.close(); lanes = hostLanes(S.code, onMsg);
  const room = connect(S.code, onMsg, ok => { const d = $('#netdot'); if (d) d.classList.toggle('on', ok); if (ok) push(); });
  // a message for one player goes down that phone's own lane, everything else to the whole room
  net = { send: m => m.to ? lanes.to(m.to, m) : room.send(m), close: () => room.close() };
  setInterval(() => { if (Date.now() - pushedAt > (Object.keys(S.players).length > 12 ? 4000 : 2400)) push(); }, 500);
  setInterval(() => { if (S.phase === 'lobby') renderPlayers(); }, 4000);
  document.addEventListener('keydown', e => {
    if (e.target.matches('input,textarea,select')) return;
    if (e.key === ' ' || e.key === 'ArrowRight' || e.key === 'Enter') { e.preventDefault(); $('[data-next]')?.click(); }
    if (e.key === 'm' || e.key === 'M') midnight();
  });
  document.addEventListener('click', e => { if (e.target.closest('#hostmenu')) hostMenu(); if (e.target.closest('#rosterbtn')) RO.open(); });
  render(); tickMidnight();
  if (LOCAL) window.__g = () => LV._g; window.__host = { get S() { return S; }, get CQ() { return CQ; }, get PG() { return PG; }, get LV() { return LV; }, get SD() { return SD; }, get RO() { return RO; }, changed, render };
}

// ---------- networking ----------
function pub() {
  const players = Object.values(S.players).map(p => ({ id: p.id, name: p.name, av: p.av, team: p.team, score: p.score, left: p.left, out: p.out ? 1 : undefined, gone: S.phase === 'lobby' && gone(p) ? 1 : undefined, fact: !!(p.fact || aboutN(p)) }));
  const q = S.q ? { ...S.q, leftMs: S.q.dur ? Math.max(0, S.qStart + S.q.dur * 1000 - Date.now()) : 0 } : null;
  return { v: ++S.v, pro: isPro() ? 1 : undefined, code: S.code, phase: S.phase, mode: S.mode, teams: S.teams, players, round: S.round, q, quiet: S.quiet ? 1 : undefined, ice: S.phase === 'q' && fxOn()?.k === 'ice' ? S.fx.to : undefined, drafting: drafting() ? 1 : undefined,
    ...(S.phase === 'q' && S.q?.tb ? { tb: S.tb, tbn: Object.fromEntries(Object.keys(S.tb).map(t => [t, crew(t).length])) } : {}), lockBy: S.lockBy === 'auto' ? 'auto' : undefined, soft: S.soft ? 1 : undefined, answered: Object.keys(S.ans), ...(S.phase === 'q' && S.q?.hud ? { picks: Object.fromEntries(Object.entries(S.ans).map(([id, a]) => [id, a.a])), tl: S.tl, locked: Object.keys(S.ans).filter(id => S.ans[id].lk != null), need: Object.fromEntries(S.teams.map(t => [t.id, needOf(t.id)])), caps: Object.fromEntries(S.teams.map(t => [t.id, capOf(t.id)])) } : {}), reveal: S.reveal, buzz: S.buzz, teamPts: S.teamPts, pick: S.phase === 'pick' ? S.pick : null, wantFacts: S.game === 'night' && S.plan.some(r => r.type === 'whos'), game: S.game, maf: S.game === 'mafia' ? MF.pub() : null, live: S.phase === 'q' && isLive(S.q?.type) ? LV.pub() : null, pal: PAL, cq: S.game === 'conquest' ? CQ.pub() : null, pg: S.phase === 'party' ? PG.pub() : null, sd: S.phase === 'sd' ? SD.pub() : null, aw: S.phase === 'final' && S.awi != null ? [S.awl[S.awi]?.[1], S.awOn ? S.awl[S.awi]?.[0] : null] : undefined, fin: S.phase === 'final' ? Math.max(0, (S.finAt || 0) - Date.now()) : 0 };
}
// Updates are spaced out as the room grows (see pushGap): the first goes at once, the rest of a burst share one.
let pushedAt = 0, pushT = 0;
function push() {
  const wait = pushedAt + pushGap(Object.keys(S?.players || {}).length) * (S?.phase === 'q' && isLive(S.q?.type) ? 1.7 : 1) - Date.now(); // while everyone steers, the phones need most of the allowance
  if (wait > 0) { pushT ||= setTimeout(pushNow, wait); return; }
  pushNow();
}
function pushNow() { clearTimeout(pushT); pushT = 0; pushedAt = Date.now(); if (net && S) { net.send({ t: 'state', s: pub() }); if (S.phase === 'mafia') MF.pushPrivate(); if (S.phase === 'conquest') CQ.pushPrivate(); if (S.phase === 'party') PG.pushPrivate(); } }
const MF = createMafia({ S: () => S, net: () => net, changed: () => changed(), render: () => render(), shell: (a, b) => shell(a, b), app: () => app, toast: m => toast(m), openDialog: (a, b) => openDialog(a, b) });
const PG = createParty({ S: () => S, net: () => net, changed: () => changed(), render: () => render(), shell: (a, b) => shell(a, b), app: () => app, toast: m => toast(m) });
const CQ = createConquest({ S: () => S, net: () => net, changed: () => changed(), render: () => render(), shell: (a, b) => shell(a, b), app: () => app, toast: m => toast(m), openDialog: (a, b) => openDialog(a, b) });
const SD = createShowdown({ S: () => S, net: () => net, changed: () => changed(), push: () => push(), now: () => pushNow(), active: () => activePlayers(), render: () => render(), shell: (a, b) => shell(a, b), app: () => app, winTune: () => music.win(), say: k => { if (S.narr && SHOWDOWN[k]) speak(SHOWDOWN[k]); } });
// while captains are going to pick the teams, nobody has one yet: no team choice on phones and no team colours
const drafting = () => S.phase === 'lobby' && S.game === 'night' && S.mode === 'teams' && SD.cfg().caps !== 'off';
wearTeams(p => S?.mode === 'teams' && p.team && !drafting() ? S.teams.find(t => t.id === p.team)?.color : null);
function changed() { save(); push(); pushSecret(); }
const RO = createRoster({ S: () => S, changed: () => changed(), render: () => render(), toast: m => toast(m), openDialog: (a, b) => openDialog(a, b), smallest: () => smallestTeam(), freeCast: (id, av) => freeCast(id, av, av), bye: pid => net.send({ t: 'bye', to: pid }), leave: pid => gameLeave(pid), rejoin: pid => { if (S.phase === 'conquest') CQ.rejoin(pid); else if (S.phase === 'lobby') renderPlayers(); } });
// someone was taken out: the running game goes on without them, and nobody waits for their answer
function gameLeave(pid) {
  const ph = S.phase;
  if (ph === 'lobby') return renderPlayers();
  if (ph === 'sd') return SD.leave(pid);
  if (ph === 'mafia') return MF.leave(pid);
  if (ph === 'party') return PG.leave(pid);
  if (ph === 'conquest') return CQ.leave(pid);
  if (['intro', 'q', 'reveal'].includes(ph) && S.round?.type === 'whos') { S.qs = S.qs.filter((q, i) => i <= S.qi || q.author !== pid); if (S.q) S.q.of = S.qs.length; } // no more clues about them
  if (ph !== 'q') return;
  delete S.ans[pid]; delete S.prog[pid];
  if (isLive(S.q.type)) LV.drop(pid);
  if (S.buzz?.winner === pid) { S.buzz.winner = null; S.buzz.open = true; render(); }
  if (S.q.author === pid) { toast('That clue was about someone who left. Next one!'); return skipQuestion(); }
  if (S.q.hud) teamLocks(); renderStatus(); S.q.hud ? allLocked() : S.q.tb ? boardsDone() : allAnswered(); // nobody waits for them, but a team that still has to answer keeps its time
}
function allAnswered() {
  const active = activePlayers().filter(x => !(S.q.type === 'whos' && x.id === S.qs[S.qi].author));
  if (active.length && active.every(x => S.ans[x.id])) { clearTimeout(revealTimer); revealTimer = setTimeout(doReveal, 700); }
}
const DL = directHost(m => onMsg(m));
// how the ladder looks up names, faces and colours
const ladderWho = () => { const g = LV._g, cpu = { id: 'cpu', name: 'Abu Shanab' }, pl = id => S.players[id] || S.left?.[id] || (id === 'cpu' ? cpu : { id, name: 'Player' });
  return { player: pl, name: id => pl(id).name, color: id => g?.color?.[id] || '#d9b25f', team: id => S.mode === 'teams' ? S.teams.find(t => t.id === S.players[id]?.team)?.name || '' : '' }; };
// over the game on the TV: after each match, and before the first one
function showLadder(x) {
  $('.ldstage')?.remove(); const cv = $('#livecv'); if (!x || !cv) return;
  cv.insertAdjacentHTML('afterend', ladderStage(x.L, ladderWho(), { hot: x.hot, next: x.next })); const el = $('.ldstage'), h = $('h1', el);
  for (let s = parseFloat(getComputedStyle(h).fontSize); s > 18 && h.scrollWidth > h.clientWidth + 1; s -= 2) h.style.fontSize = `${s - 2}px`;
  if (x.L.champ) { showSound.hit(1.2); showSound.crowd(4, .2); fx.confetti(3000); } else if (x.hot) setTimeout(() => el.isConnected && showSound.hit(.6), 1250);
}
const LV = createLive({ S: () => S, changed: () => changed(), done: () => doReveal(true), ladder: x => showLadder(x), direct: pid => DL.has(pid), raw: (pid, str, quick) => DL.send(pid, str, quick), slow: () => activePlayers().filter(p => !DL.has(p.id)).map(p => p.id), to: (pid, m) => { m = { ...m, to: pid }; if (!DL.send(pid, m)) net.send(m); } });
const ghosts = {}, lastIn = {}; let ghostT = 0, lanes = null;
function relayGhosts() {
  if (S?.phase !== 'q' || !isArcade(S.q?.type)) return;
  const ids = Object.keys(S.players), d = {};
  for (const [id, g] of Object.entries(ghosts)) if (Date.now() - g.at < 4000) d[id] = [...g.v, ids.indexOf(id)];
  net.send({ t: 'ghosts', d });
}

// someone whose phone has been quiet for a while no longer holds their character
const gone = p => p.left || Date.now() - (p.seen || 0) > 45000;
// the first to take a character keeps it; the next person who wants it keeps their own, or gets a free one
function freeCast(pid, want, have) {
  const used = Object.values(S.players).filter(p => p.id !== pid && !gone(p)).map(p => p.av), ok = v => castNo(v) >= 0 && (!used.includes(v) || used.length >= CAST_N);
  return ok(want) ? want : ok(have) ? have : randomCast(used);
}
function onMsg(m) {
  if (!m || typeof m !== 'object' || !S) return;
  const pid = typeof m.pid === 'string' ? m.pid.slice(0, 20) : null;
  if (!pid) return;
  // a phone that was taken out stays out until its player taps Rejoin, or the host brings them back
  if (RO.isLeft(pid) && m.t !== 'ctl' && m.t !== 'rhello') { if (m.t === 'join' && m.back) RO.restore(pid); else { if (m.t === 'join' || m.t === 'hi') net.send({ t: 'bye', to: pid }); return; } }
  if (m.t === 'join') {
    const name = String(m.name || '').trim().slice(0, 16) || 'Player';
    const p = S.players[pid] || { id: pid, score: 0 };
    Object.assign(p, { name, av: freeCast(pid, m.av, p.av), seen: Date.now() });
    if (S.mode === 'teams' && (S.phase === 'lobby' || (!S.players[pid] && !(S.phase === 'sd' && S.sd?.kind === 'caps')))) p.team = S.phase === 'lobby' && !drafting() && S.teams.some(t => t.id === m.team) ? m.team : (p.team ?? smallestTeam()); // late arrivals always join the smallest team
    const isNew = !S.players[pid];
    S.players[pid] = p;
    if (isNew) { fx.sound('join'); if (S.phase === 'lobby') { enter(p); const n = Object.keys(S.players).length, l = STAGE['in' + n]; if (l && n > welcomed && abuOn()) { welcomed = n; if (!speaking()) speak(l); } } }
    changed(); if (S.phase === 'lobby') { renderPlayers(); if (S.game !== 'night' && isNew) renderLobby(); } else if (S.phase !== 'mafia' && S.phase !== 'conquest' && S.phase !== 'party' && S.phase !== 'sd') renderStatus();
    return;
  }
  if (m.t === 'ctl') { if (m.k === S.rkey) remoteCmd(m.cmd); return; }
  if (m.t === 'rhello') { if (m.k === S.rkey) pushSecret(); return; }
  const p = S.players[pid];
  if (!p) { net.send({ t: 'who', pid, to: pid }); return; }
  p.seen = Date.now();
  if (m.t === 'hi') return;
  if (m.t === 'crowd') { if (S.quiet) return; const k = crowdTV(p, m, { type: !(S.phase === 'q' && !isLive(S.q?.type) && !isArcade(S.q?.type)) }); if (k) count(S, pid, 'cheer', k); return; }
  if (m.t === 'look') { p.av = freeCast(pid, m.av, p.av); changed(); if (S.phase === 'lobby') { const el = $$('.pchip').find(x => x.dataset.pid === pid)?.querySelector('.bdy'); if (el) el.innerHTML = buddy(p); } return; }
  if (m.t === 'lvneed') { LV.need(pid); return; }
  if (m.t === 'rtc') { DL.offer(pid, m, a => net.send(a)); return; }
  if (m.t === 'in') { lastIn[pid] = Date.now(); LV.input(pid, m.v, m.s); return; }
  if (m.t === 'gp' && Array.isArray(m.v)) { ghosts[pid] = { v: m.v.slice(0, 3).map(Number), at: Date.now() }; if (Date.now() - ghostT > 1000) { ghostT = Date.now(); relayGhosts(); } return; }
  if (m.t === 'fact') { p.fact = String(m.fact || '').trim().slice(0, 140); changed(); if (S.phase === 'lobby') renderPlayers(); return; }
  if (m.t === 'about') { p.about = cleanAbout(m.about); if (typeof m.fact === 'string') p.fact = m.fact.trim().slice(0, 140); changed(); if (S.phase === 'lobby') renderPlayers(); return; }
  if (m.t === 'tpick') { if (S.phase === 'pick' && S.pick && p.team === S.pick.team && S.pick.options.includes(m.type)) doPick(m.type); return; }
  if (m.t === 'tname') { const t = S.mode === 'teams' && S.teams.find(t => t.cap === pid && t.id === p.team && t.id !== 'fallen'), n = String(m.name || '').replace(/\s+/g, ' ').trim().slice(0, NAME_MAX); if (!t || !n || n === t.name || S.teams.some(x => x !== t && x.name.toLowerCase() === n.toLowerCase())) return; const old = t.name; t.name = n; changed(); swapText(app, old, n); toast(`${old} is now ${n}`); return; }
  if (m.t === 'sd') { SD.onMsg(pid, m); return; }
  if (m.t === 'team' && S.phase === 'lobby' && !drafting() && S.mode === 'teams' && S.teams.some(t => t.id === m.team)) { p.team = m.team; changed(); if (S.phase === 'lobby') renderPlayers(); return; }
  if (/^m(ready|act|vote|accuse)$/.test(m.t)) { MF.onMsg(pid, m); return; }
  if (/^p(need|ready|clue|vote|guess|pick|sub|fav|start|lvl|got|skip|done|foul|save|redo|fd)$/.test(m.t)) { PG.onMsg(pid, m); return; }
  if (/^c(place|unplace|done|trade|attack|move|endatk|fort|end|sel|truce|truceok|cry|spy|ready|cheer|defroll)$/.test(m.t)) { CQ.onMsg(pid, m); return; }
  if (!S.q || S.phase !== 'q' || m.qi !== S.qi) return;
  const ms = Date.now() - S.qStart;
  if (S.q.tb) { if (m.t === 'tb' && m.rn === S.round.n && Array.isArray(m.mv)) boardMoves(p, m.mv, ms); return; }
  if (m.t === 'prog') { S.prog[pid] = { ...m.p, at: Date.now() }; renderStatus(); return; }
  if (m.t === 'buzz' && S.q.type === 'buzz') { onBuzz(pid); return; }
  // A player can take back a locked-in answer and change it until the answer is revealed.
  if (m.t === 'unans' && S.ans[pid] && !S.q.hud) { delete S.ans[pid]; clearTimeout(revealTimer); renderStatus(); push(); return; }
  if (m.t === 'tlock') { const a = S.ans[pid]; if (S.q.hud && a && a.a === m.a && a.lk == null && !p.out && !S.tl[p.team] && !bluffing(p.team)) { a.lk = ms; if (capOf(p.team) === pid) lockTeam(p.team, a.a, ms, pid); else { fx.sound('tick2'); teamLocks(); } renderStatus(); push(); } return; }
  if (m.t === 'ans' && S.q.hud) {
    const old = S.ans[pid]; if (!p.out && S.tl[p.team] || bluffing(p.team) || old?.a === m.a) return; // a knocked-out player answers alone, to get back in: it never counts in the team's pick
    S.ans[pid] = { a: m.a, ms, stage: 0, was: old ? old.was ?? old.a : undefined }; if (!old) fx.sound('tick2');
    renderStatus(); push(); return;
  }
  if (m.t === 'ans' && !S.ans[pid]) {
    if (S.q.type === 'whos' && S.qs[S.qi].author === pid) return;
    S.ans[pid] = { a: m.a, ms, stage: S.q.stage || 0 };
    fx.sound('tick2');
    renderStatus(); push();
    allAnswered();
  }
}
// ---------- Who's That? ----------
// Each phone answers a few one-tap questions about its player, plus two truths and a lie.
// The round turns those into clues: a short profile to match to a player, or a lie to spot.
const QBY = Object.fromEntries(QUIZ.map(q => [q[0], q]));
function cleanAbout(a) {
  const out = { qa: {}, tt: null };
  for (const [k, v] of Object.entries(a?.qa || {})) { const q = QBY[k]; if (q && Number.isInteger(v) && v >= 0 && v < q.length - 2) out.qa[k] = v; }
  const t = a?.tt, ok = i => Number.isInteger(i) && i >= 0 && i < STATEMENTS.length;
  if (t && Array.isArray(t.t) && t.t.length === 2 && t.t.every(ok) && ok(t.l) && new Set([...t.t, t.l]).size === 3) out.tt = { t: t.t.slice(), l: t.l };
  return out;
}
function aboutN(p) { return Object.keys(p.about?.qa || {}).length + (p.about?.tt ? 3 : 0); }
function buildWhos(n) {
  const ps = Object.values(S.players), pool = [];
  for (const p of ps) {
    const qa = Object.entries(p.about?.qa || {});
    if (qa.length >= 3) {
      // the rarest answers in this room make the best clues
      const share = ([k, v]) => ps.filter(o => o !== p && o.about?.qa?.[k] === v).length + Math.random() * .5;
      const lines = qa.sort((a, b) => share(a) - share(b)).slice(0, 3).map(([k, v]) => QBY[k][v + 2]);
      pool.push({ kind: 'profile', author: p.id, lines });
    }
    if (p.about?.tt) { const opts = shuffle([...p.about.tt.t, p.about.tt.l]); pool.push({ kind: 'tt', author: p.id, opts: opts.map(i => STATEMENTS[i]), lie: opts.indexOf(p.about.tt.l) }); }
    if (p.fact) pool.push({ kind: 'fact', author: p.id, fact: p.fact });
  }
  // mix the kinds, spread the players out, and use each player at most twice
  const out = [], used = {};
  let bag = shuffle(pool);
  while (out.length < n && bag.length) {
    const last = out[out.length - 1];
    let i = bag.findIndex(q => q.author !== last?.author && q.kind !== last?.kind && (used[q.author] || 0) < 2);
    if (i < 0) i = bag.findIndex(q => q.author !== last?.author && (used[q.author] || 0) < 2);
    if (i < 0) i = bag.findIndex(q => (used[q.author] || 0) < 2);
    if (i < 0) break;
    const [q] = bag.splice(i, 1); used[q.author] = (used[q.author] || 0) + 1; out.push(q);
  }
  return ps.length >= 2 ? out : [];
}
function activePlayers() { return Object.values(S.players).filter(p => !p.left && Date.now() - (p.seen || 0) < 20000); }
// teams start the night even: never more than one player apart. Whoever joined a big team last moves to the smallest one
function evenTeams() {
  if (S.mode !== 'teams' || S.teams.length < 2) return; const of = id => Object.values(S.players).filter(p => p.team === id);
  Object.values(S.players).forEach(p => { if (!S.teams.some(t => t.id === p.team)) p.team = smallestTeam(); });
  for (let i = 0; i < 60; i++) { const by = S.teams.map(t => [t.id, of(t.id)]).sort((a, b) => b[1].length - a[1].length), big = by[0], small = by.at(-1); if (big[1].length - small[1].length <= 1) return; big[1].at(-1).team = small[0]; }
}
function smallestTeam() { const c = {}; S.teams.forEach(t => c[t.id] = 0); Object.values(S.players).forEach(p => { if (c[p.team] != null && !p.left) c[p.team]++; }); return S.teams.slice().sort((a, b) => c[a.id] - c[b.id])[0]?.id; }

// ---------- team picks ----------
// Team play, tap-a-choice rounds: phones show teammates' picks live (they travel in the normal room update, so they cost no extra messages)
// and anyone can switch. Every teammate can lock in their pick (ans.lk, the moment they did); switching takes the lock back.
// The team's answer locks once more than half of its phones locked the same one, so with two players it takes both.
// S.lockBy: 'cap' (default), the captain's lock also decides alone; 'auto', it is always more than half. S.tl holds each team's locked answer.
const bluffing = t => S.q?.type === 'whos' && S.players[S.q.author]?.team === t; // the clue is about someone on this team
const crew = t => activePlayers().filter(p => p.team === t && !p.manual);
const pickers = t => crew(t).filter(p => !p.out);
function topPick(t) { // most picked; a tie goes to the answer that was picked first
  const by = new Map(); Object.values(S.players).filter(p => p.team === t && !p.out && S.ans[p.id]).forEach(p => { const a = S.ans[p.id], x = by.get(a.a) || { a: a.a, n: 0, ms: Infinity }; x.n++; x.ms = Math.min(x.ms, a.ms); by.set(a.a, x); });
  return [...by.values()].sort((x, y) => y.n - x.n || x.ms - y.ms)[0];
}
// the captain, while their phone is here. No stand-in: without a captain it takes more than half, so nobody else decides alone
const capOf = t => { const c = S.teams.find(x => x.id === t)?.cap; return S.lockBy !== 'auto' && pickers(t).some(p => p.id === c) ? c : undefined; };
const needOf = t => Math.floor(pickers(t).length / 2) + 1;
function lockTeam(t, a, ms, by) {
  S.tl[t] = { a, n: Object.values(S.players).filter(p => p.team === t && !p.out && S.ans[p.id]?.a === a).length, of: pickers(t).length, ms, by }; fx.sound('buzz');
  allLocked();
}
function allLocked() {
  if (Object.keys(S.tl).length && S.teams.every(x => S.tl[x.id] || bluffing(x.id) || !pickers(x.id).length)) { clearTimeout(revealTimer); revealTimer = setTimeout(doReveal, 1200); }
}
function teamLocks() { // also called when someone leaves, because then fewer locks are needed
  for (const { id: t } of S.teams) { if (S.tl[t] || bluffing(t)) continue;
    const by = new Map(), need = needOf(t); pickers(t).forEach(p => { const a = S.ans[p.id]; if (a?.lk != null) by.set(a.a, [...by.get(a.a) || [], a.lk]); });
    for (const [a, at] of by) if (at.length >= need) { lockTeam(t, a, at.sort((x, y) => x - y)[need - 1]); break; } } // the lock that made it more than half sets the speed
}
// time is up or every team has locked: work out what each team's answer earns
function teamScores(Q, type, dur, mult) {
  for (const t of S.teams) { if (bluffing(t.id)) continue;
    const top = topPick(t.id), L = S.tl[t.id] ||= top && { a: top.a, n: top.n, of: pickers(t.id).length, ms: dur * 1000, late: 1 }; if (!L) { delete S.tl[t.id]; continue; }
    L.ok = type === 'whos' ? (Q.kind === 'tt' ? +L.a === Q.lie : L.a === Q.author) : L.a === Q.correct;
    L.pts = L.ok ? Math.round((500 + speedPts(L.ms, dur)) * mult) : 0; }
}

// ---------- one puzzle per team ----------
// moves come in numbered, and a phone repeats them until it sees them confirmed, so each one counts once
function boardMoves(p, mv, ms) {
  const late = S.players[p.id] && !S.tb[p.team] && S.teams.some(t => t.id === p.team), key = unhide(S.q.k), T = S.tb[p.team] ||= late ? newBoard(S.q.type, S.q, key) : undefined; if (!T) return;
  const size = crew(p.team).length, was = T.n; let ack = T.ack[p.id] || 0;
  for (const [seq, ...m] of mv.slice(0, 60)) { if (!(seq > ack)) continue; ack = seq; tbApply(T, S.q.type, S.q, key, p.id, m, ms, size); }
  if (ack === (T.ack[p.id] || 0)) { push(); return; }
  T.ack[p.id] = ack; if (T.done && !T.ms) { T.ms = ms; fx.sound('buzz'); } else if (T.n !== was) fx.sound('tick2');
  renderStatus(); push(); boardsDone();
}
function boardsDone() {
  const on = Object.keys(S.tb).filter(t => crew(t).length);
  if (on.length && on.every(t => S.tb[t].done)) { clearTimeout(revealTimer); revealTimer = setTimeout(doReveal, 1500); }
}
// for the scoring, everyone who helped holds the team's board
function boardAnswers() {
  const key = unhide(S.q.k); S.ans = {}; S.prog = {};
  for (const [t, T] of Object.entries(S.tb)) { const g = tbProgress(T, S.q.type, S.q, key); for (const id of Object.keys(T.did)) if (S.players[id]?.team === t) { S.prog[id] = g; if (T.done) S.ans[id] = { a: g, ms: T.ms, stage: 0 }; } }
}

// ---------- question building ----------
async function buildRound(r) {
  const n = r.n || ROUNDS[r.type].n, C = custom();
  // Unseen questions first; only when a pool runs dry do its oldest ones come back.
  const take = (type, pool, k = n) => {
    used[type] ||= new Set();
    const fresh = shuffle(pool.filter(x => !used[type].has(qkey(x))));
    let got = fresh.slice(0, k);
    if (got.length < k) { const seen = shuffle(pool.filter(x => used[type].has(qkey(x)))); got = got.concat(seen.slice(0, k - got.length)); seen.forEach(x => used[type].delete(qkey(x))); }
    got.forEach(x => used[type].add(qkey(x))); saveUsed(); return got;
  };
  // puzzles sorted as {easy, medium, hard}: the ladder goes easy to hard, and the host's own puzzles join at medium
  const byLevel = (type, sets, own) => {
    const P = L => [...sets.flatMap(s => s[L]), ...(L === 'medium' || r.level === L ? own : [])], all = [...sets.flatMap(s => LV3.flatMap(L => s[L])), ...own], lv = r.level || 'ladder';
    const e = Math.ceil(n / 3), m = Math.min(e, n - e);
    const got = lv === 'ladder' ? LV3.flatMap((L, i) => take(type, P(L), [e, m, n - e - m][i])) : take(type, LV3.includes(lv) ? P(lv) : all);
    if (got.length < n) got.push(...take(type, all.filter(x => !got.includes(x)), n - got.length)); // a topic with few puzzles at that level
    return got;
  };
  if (isLive(r.type)) {
    const Q = { kind: r.type, rounds: +r.rounds || ROUNDS[r.type].rounds || 0, laps: +r.laps || 0, one: r.one ? 1 : undefined }, turns = STEER.includes(r.type) ? splitTurns() : [];
    if (turns.length < 2) return [Q];
    // several short games take the place of one long one
    return turns.map(ids => ({ ...Q, ids, rounds: Q.rounds && Math.max(2, Math.round(Q.rounds * 1.3 / turns.length)) }));
  }
  if (isArcade(r.type)) return Array.from({ length: n }, () => ({ kind: r.type, seed: Math.random() * 1e9 | 0 }));
  switch (r.type) {
    case 'trivia': {
      const lvl = r.level || 'ladder';
      if (r.src === 'online') { const qs = await fetchOnline(r, n, lvl).catch(() => null); if (qs?.length) return qs; toast('Online questions did not load, so I used the built-in ones.'); }
      const cats = r.cats?.length ? r.cats : Object.keys(TRIVIA);
      const pool = [];
      for (const c of cats) for (const L of ['easy', 'medium', 'hard']) for (const q of (TRIVIA[c]?.[L] || [])) pool.push({ q, c, L });
      (C.trivia || []).forEach(q => pool.push({ q, c: 'Your questions', L: 'medium' }));
      let list;
      const tq = x => ({ text: x.q[0], ...mixChoices(x.q.slice(1)), cat: x.c, level: x.L });
      if (lvl === 'ladder') {
        const e = Math.ceil(n / 3), m2 = Math.min(e, n - e), per = [e, m2, n - e - m2];
        list = ['easy', 'medium', 'hard'].flatMap((L, i) => take('trivia', pool.filter(x => x.L === L || x.c === 'Your questions'), per[i]).map(x => ({ ...x, L })));
      } else if (lvl === 'mixed') list = take('trivia', pool);
      else list = take('trivia', pool.filter(x => x.L === lvl || x.c === 'Your questions'));
      return list.map(tq);
    }
    case 'hilo': { const got = drawHilo(n, used.hilo, x => PICS[picOf(x)] != null); saveUsed();
      const side = (d, x) => ({ label: x[0], val: x[1], img: PICS[picOf(x)] != null ? `img/hilo/${picOf(x)}.webp` : '', by: PICS[picOf(x)] || '' });
      return preload(got.map(({ d, x, y }) => ({ a: side(d, x), b: side(d, y), topic: d.name, prompt: d.q, unit: d.unit, low: !!d.low, correct: (d.low ? x[1] < y[1] : x[1] > y[1]) ? 0 : 1 }))); }
    case 'ballpark': return take('ballpark', BALLPARK).map(b => ({ text: b[0], ans: b[1], unit: b[2] }));
    case 'pin': { const pool = PINS[r.cat] || Object.values(PINS).flat(); return take('pin', pool).map(p => ({ clue: p[0], name: p[1], lat: p[2], lon: p[3], cat: r.cat || 'Anywhere' })); }
    case 'emoji': return byLevel('emoji', EMOJI[r.cat] ? [EMOJI[r.cat]] : Object.values(EMOJI), C.emoji || []).map(e => ({ emo: e[0], answers: [e[1], ...e.slice(3)], hint: e[2] || '' }));
    case 'gibberish': { const own = C.gibberish || []; return (r.ownOnly && own.length ? take('gibberish', own) : byLevel('gibberish', [GIBBERISH], own)).map(g => ({ gib: g[0], answers: g.slice(1) })); }
    case 'lock': return take('lock', LOCK_WORDS).map(w => ({ word: w }));
    case 'trail': return take('trail', TRAILS);
    case 'mini': return take('mini', MINIS).map(m => { const L = miniLayout(m.g); return { g: m.g, a: L.across.map(x => [x.n, m.c[x.word]]), d: L.down.map(x => [x.n, m.c[x.word]]) }; });
    case 'sudoku': return Array.from({ length: n }, () => makeSudoku(r.level || 'easy'));
    case 'target': return Array.from({ length: n }, (_, i) => makeTarget(r.level && r.level !== 'ladder' ? r.level : ['easy', 'medium', 'hard'][Math.min(2, Math.floor(i * 3 / Math.max(1, n)))]));
    case 'spell': {
      // one word per step, getting harder; only words whose voice is recorded, since the round is all about hearing them
      await voiceReady();
      const ready = SPELL.filter(x => hasRecording(spellLine(x[0])));
      const pool = ready.length >= 8 ? ready : SPELL;
      const tiers = Array.from({ length: n }, (_, i) => Math.min(4, 1 + Math.floor(i * 4 / Math.max(1, n))));
      return tiers.map((t, i) => { const tier = pool.filter(x => x[3] === t); const got = take('spell', tier.length ? tier : pool, 1)[0]; return { word: got[0], def: got[1], sent: got[2], tier: got[3], dash: !!r.dashes }; });
    }
    case 'groups': return take('groups', GROUPS).map(g => ({ groups: g, words: shuffle(g.flatMap(x => x.slice(1))) }));
    case 'wheel': return take('wheel', WHEELS.filter(w => w.l !== 'adimnot')).map(w => ({ l: shuffle([...w.l.replace(w.c, '')]).join(''), c: w.c, w: w.w }));
    case 'whos': return buildWhos(n);
    case 'clues': return take('clues', CLUES).map(c => ({ answers: [c[0], ...c.slice(2)], clues: c[1] }));
    case 'culture': return take('culture', CULTURES).map(c => ({ name: c[0], lat: c[1], lon: c[2], hints: c[3] }));
    case 'song': return pickSongs(r, n, C, take);
    case 'street': return fetchStreets(n);
    case 'buzz': { const pool = [...(C.buzz || []), ...BUZZ]; return Array.from({ length: n }, (_, i) => ({ prompt: pool[i % pool.length] })); }
  }
  return [];
}
function ytId(u) { const m = String(u).match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/); return m ? m[1] : ''; }
// Street Walk: real street-level photo sequences from Panoramax (open data, CC BY-SA), walkable on every phone.
async function walkStart([name, lat, lon]) {
  const d = 0.05, u = `https://api.panoramax.xyz/api/search?bbox=${lon - d},${lat - d},${lon + d},${lat + d}&limit=100`;
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 12000);
  try {
    const j = await (await fetch(u, { signal: ctl.signal })).json();
    const f = (j.features || []).filter(x => x.assets?.sd?.href && x.links?.some(l => l.rel === 'next' || l.rel === 'prev'));
    if (!f.length) return null;
    const pano = f.filter(x => x.properties?.['pers:interior_orientation']?.field_of_view === 360);
    const x = pick(pano.length ? pano : f), [plon, plat] = x.geometry.coordinates;
    const who = x.providers?.[0]?.name || 'a contributor';
    return { score: pano.length ? 2 : 1, name, lat: plat, lon: plon, id: x.id, col: x.collection, sd: x.assets.sd.href, pano: !!pano.length, az: x.properties?.['view:azimuth'] || 0, credit: `${who} · ${x.properties?.license || 'CC-BY-SA-4.0'} · Panoramax` };
  } catch { return null; } finally { clearTimeout(t); }
}
// Google Street View first (needs a key), then open Panoramax photos for anything still missing.
async function googleStreets(n) {
  const key = gKey(); if (!key) return [];
  const gm = await loadGMaps(key); if (!gm || window.__gmAuthFailed) return [];
  let places = shuffle(STREETS.map((x, i) => [x, i]).filter(([, i]) => !used.street.has(i)));
  if (places.length < n * 2) { used.street.clear(); places = shuffle(STREETS.map((x, i) => [x, i])); }
  const found = [];
  for (let k = 0; k < places.length && found.length < n && k < 40; k += 4) {
    const got = await Promise.all(places.slice(k, k + 4).map(async ([[name, lat, lon], idx]) => { const r = await findPano(gm, lat, lon); return r && { g: 1, name, ...r, head: Math.round(Math.random() * 360), gk: key, idx }; }));
    found.push(...got.filter(Boolean));
    if (window.__gmAuthFailed) return [];
  }
  const ok = found.slice(0, n); ok.forEach(r => used.street.add(r.idx)); saveUsed();
  return ok.map(({ idx, ...r }) => r);
}
async function fetchStreets(n) {
  await keyReady;
  if (gKey()) {
    const g = await googleStreets(n);
    if (g.length >= n) return g;
    toast(g.length ? 'Google Street View found only some places, so the rest are open street photos.' : 'Google Street View did not load (check the key), so I used open street photos.');
    if (g.length) return [...g, ...(await openStreets(n - g.length))];
  }
  return openStreets(n);
}
async function openStreets(n) {
  let places = shuffle(STREETS.map((x, i) => [x, i]).filter(([, i]) => !used.street.has(i)));
  if (places.length < n * 3) { used.street.clear(); places = shuffle(STREETS.map((x, i) => [x, i])); }
  const found = [];
  // ask a few cities at a time so the open street-photo service never gets flooded
  for (let k = 0; k < places.length && found.filter(r => r.score === 2).length < n && k < 36; k += 6) {
    const got = await Promise.all(places.slice(k, k + 6).map(async ([pl, idx]) => { const r = await walkStart(pl); return r && { ...r, idx }; }));
    found.push(...got.filter(Boolean));
    if (found.length >= n && k >= 12) break;
  }
  const ok = found.sort((a, b) => b.score - a.score || Math.random() - .5).slice(0, n);
  ok.forEach(r => used.street.add(r.idx)); saveUsed();
  return shuffle(ok).map(({ score, idx, ...r }) => r);
}
function mixChoices(arr) { const correctText = arr[0]; const choices = shuffle(arr); return { choices, correct: choices.indexOf(correctText) }; }
async function fetchOnline(r, n, lvl) {
  const cat = r.ocat ? `&category=${r.ocat}` : '';
  const diff = ['easy', 'medium', 'hard'].includes(lvl) ? `&difficulty=${lvl}` : '';
  const res = await fetch(`https://opentdb.com/api.php?amount=${n}&type=multiple${cat}${diff}`);
  const j = await res.json();
  if (j.response_code !== 0) return null;
  const order = { easy: 0, medium: 1, hard: 2 };
  let list = j.results.map(x => ({ text: decodeHTML(x.question), ...mixChoices([decodeHTML(x.correct_answer), ...x.incorrect_answers.map(decodeHTML)]), cat: decodeHTML(x.category).replace(/^(Entertainment|Science): /, ''), level: x.difficulty, online: true }));
  if (lvl === 'ladder') list.sort((a, b) => order[a.level] - order[b.level]);
  return list;
}

// ---------- flow ----------
let welcomed = 0, opened = false;
async function startGame() {
  if (opened) return;
  if (S.narr && S.game !== 'night' && S.game !== 'mafia' && GAME_HOW[S.game]) speak(GAME_HOW[S.game]); // Mafia has its own recorded narrator
  if (S.game === 'mafia') { resetAbu(); return MF.start(); }
  if (S.game === 'conquest') { if (abuOn()) speak([abuLine('conquest'), S.narr ? GAME_HOW.conquest : '']); return CQ.start(); }
  if (isParty(S.game)) { if (abuOn()) speak([abuLine(S.game), S.narr ? GAME_HOW[S.game] : '']); return PG.start(); }
  if (!Object.keys(S.players).length && !confirm2()) return;
  abuBoard = { leader: null, order: [], ri: -2 }; resetAbu();
  Object.values(S.players).forEach(p => { p.score = 0; delete p.out; });
  S.teamPts = {}; S.teams.forEach(t => S.teamPts[t.id] = 0);
  Object.assign(S, { fx: null, bets: null, sdbag: null, sdri: null, sdcut: false, sdfake: false, sdfellAt: null, sdcut2: false, sdpaths: [], sdko: {}, road: [], roadAt: null, sd: null, aw: {}, awl: null, awi: null });
  S.ri = -1; narrated = '';
  S.tp = null; evenTeams();
  if (turnsOn()) { S._savedPlan = S.plan; S.plan = []; S.tp = { i: 0, total: activeTeams().length * (S.turnsPer || 2), played: [] }; }
  const open = () => SD.wantsBlitz() ? SD.blitz(nextRound) : nextRound();
  const go = () => { opened = false; if (SD.wantsCeremony()) SD.ceremony(open); else open(); };
  const ps = Object.values(S.players); if (ps.length < 3) return go();
  opened = true; music.mood(null); if (abuOn() || S.narr) speak(STAGE.open);
  opening({ app, players: ps, teams: S.mode === 'teams' ? S.teams.length : 0, done: go });
}
// Team turns: in team play, teams take turns choosing the next game instead of following a set lineup
const turnsOn = () => S.game === 'night' && S.mode === 'teams' && !!S.turns && activeTeams().length > 1;
const activeTeams = () => S.teams.filter(t => Object.values(S.players).some(p => p.team === t.id));
function goPick() {
  const teams = activeTeams(); if (!teams.length) return finish();
  const own = teams.filter(x => x.id !== 'fallen'), t = own[S.tp.i % own.length]; // The Comeback's team plays, but the turns stay with the original teams
  const options = Object.keys(ROUNDS).filter(k => !ROUNDS[k].off && !S.tp.played.includes(k) && !(STEER.includes(k) && !turnSize() && !isPro() && Object.keys(S.players).length >= 16) && (k !== 'whos' || Object.values(S.players).some(p => p.fact || aboutN(p))));
  S.pick = { team: t.id, name: t.name, color: t.color, options, n: S.tp.i + 1, of: S.tp.total };
  S.phase = 'pick'; S.q = null; S.reveal = null; changed(); render();
  if (abuOn()) speak(`${t.name}, your pick.`);
}
function doPick(type) {
  if (S.phase !== 'pick') return;
  S.plan.push(newRound(type)); S.tp.played.push(type); S.tp.i++;
  toast(`${S.pick.name} picked ${ROUNDS[type].name}`); S.pick = null;
  S.ri = S.plan.length - 2; nextRound();
}
// The Comeback adds a team in the middle of the night; a new game goes back to the normal ones
function dropFallen() { if (!S.teams.some(t => t.id === 'fallen')) return; S.teams = S.teams.filter(t => t.id !== 'fallen'); Object.values(S.players).filter(p => p.team === 'fallen').forEach(p => { delete p.team; p.team = smallestTeam(); }); }
function restorePlan() { dropFallen(); if (S._savedPlan) { S.plan = S._savedPlan; S._savedPlan = null; } S.tp = null; S.pick = null; }
function confirm2() { if (!S._warned) speak(abuLine('waiting')); toast('Nobody has joined yet. Press Start again to play anyway.'); if (S._warned) return true; S._warned = true; return false; }

// Joystick games in a big room are played in turns, so the picture stays readable and every phone gets a quick link.
// Everyone plays once, and each turn has players from every team.
const turnSize = () => +(SD.cfg().turns ?? 8) || 0;
function splitTurns() {
  const ps = shuffle(activePlayers()), size = turnSize(); if (!size || ps.length <= size) return [];
  const k = Math.ceil(ps.length / size), by = {}; ps.forEach(p => (by[S.mode === 'teams' && p.team || '-'] ||= []).push(p.id));
  const out = Array.from({ length: k }, () => []); Object.values(by).flat().forEach((id, i) => out[i % k].push(id)); return out;
}
// who plays now: without phones that left, and the last turn takes everyone who came late
function turnIds(Q) {
  const here = activePlayers().map(p => p.id); if (!Q.ids) return here;
  const known = new Set(S.qs.flatMap(x => x.ids)), ids = Q.ids.filter(id => here.includes(id)); if (S.qi === S.qs.length - 1) ids.push(...here.filter(id => !known.has(id)));
  for (const id of shuffle(here)) if (ids.length < 2 && !ids.includes(id)) ids.push(id); // nobody plays alone
  return Q.ids = ids;
}
async function nextRound() {
  S.ri++;
  while (S.ri < S.plan.length) {
    const r = S.plan[S.ri];
    S.round = { n: S.ri + 1, of: S.plan.length, type: r.type, name: ROUNDS[r.type].name, blurb: ROUNDS[r.type].blurb, how: HOW[r.type] || '' };
    S.phase = 'intro'; S.q = null; S.reveal = null; render(); push();
    S.qs = await buildRound(r);
    if (S.qs.length) break;
    toast(r.type === 'whos' ? "Skipped Who's That: nobody has answered the About you questions on their phone yet." : 'Skipped a round with no questions.');
    S.ri++;
  }
  if (S.ri >= S.plan.length) return S.tp && S.tp.i < S.tp.total ? goPick() : finish();
  S.qi = -1; changed(); render();
}
function nextQ() {
  hush(); RO.settle(true);
  S.qi++;
  if (S.qi >= S.qs.length) { S.phase = 'board'; S.q = null; S.reveal = null; changed(); render(); fx.sound('board'); return; }
  const Q = S.qs[S.qi], type = S.round.type, base = { type, i: S.qi, of: S.qs.length, dur: Q.dur || ROUNDS[type].dur };
  const P = {
    trivia: () => ({ text: Q.text, choices: Q.choices, cat: Q.cat, level: Q.level }),
    hilo: () => ({ prompt: Q.prompt, a: Q.a.label, b: Q.b.label, ai: Q.a.img, bi: Q.b.img, topic: Q.topic, unit: Q.unit === 'year' ? '' : Q.unit, by: [...new Set([Q.a.by, Q.b.by])].filter(Boolean).join(', ') }),
    ballpark: () => ({ text: Q.text, unit: Q.unit }),
    pin: () => ({ clue: Q.clue, cat: Q.cat }),
    emoji: () => ({ emo: Q.emo, hint: Q.hint }),
    gibberish: () => ({ gib: Q.gib }),
    lock: () => ({ k: hide(Q.word) }),
    trail: () => ({ clue: Q.clue, grid: Q.grid, nw: Q.words.length, k: hide(Q.words) }),
    mini: () => ({ shape: Q.g.map(r => r.replace(/[A-Z]/g, '.')), a: Q.a, d: Q.d, k: hide(Q.g.join('')) }),
    sudoku: () => ({ n: Q.n, puz: Q.puz, k: hide(Q.sol), level: Q.level }),
    target: () => ({ nums: Q.nums, target: Q.target, level: Q.level }),
    // phones get the recorded files by name, never the word or the sentence as text
    spell: () => ({ k: hide(Q.word), tier: Q.tier, len: Q.dash ? [...Q.word].length : 0, wf: lineFile(spellLine(Q.word)), df: lineFile(Q.def), sf: lineFile(Q.sent), db: blankWord(Q.def, Q.word), sb: blankWord(Q.sent, Q.word) }),
    groups: () => ({ words: Q.words, k: hide(Q.groups.map(g => g.slice(1))) }),
    wheel: () => ({ l: Q.l, c: Q.c, k: hide(Q.w) }),
    whos: () => ({ kind: Q.kind || 'fact', fact: Q.fact, lines: Q.lines, opts: Q.opts, author: Q.author, name: S.players[Q.author]?.name || '' }),
    buzz: () => ({ prompt: Q.prompt }),
    clues: () => ({ k: hide(Q.answers), stage: 0, shown: Q.clues.slice(0, 1), stages: 5 }),
    culture: () => ({ stage: 0, shown: Q.hints.slice(0, 1), stages: 5 }),
    song: () => ({ k: hide(Q.answers), stage: 0, stages: SONG_CLIPS.length, yt: !!(Q.yt || Q.prev), hard: S.plan[S.ri]?.mode === 'hard' ? 1 : 0, own: (custom().song || []).slice(0, 200).map(x => [String(x[0] || ''), String(x[1] || '')]) }),
    street: () => Q.g ? { g: 1, pano: Q.pano, head: Q.head, gk: Q.gk } : { id: Q.id, col: Q.col, sd: Q.sd, pano: Q.pano, az: Q.az }
  }[type]?.() || (isArcade(type) ? { seed: Q.seed } : isLive(type) ? { live: 1, rounds: Q.rounds || 0 } : {});
  S.q = { ...base, ...P, ...(S.mode === 'teams' && teamBy(type) === 'team' ? { hud: 1 } : {}), ...(S.mode === 'teams' && teamBy(type) === 'board' ? { tb: 1 } : {}) }; S.tb = S.q.tb ? Object.fromEntries(S.teams.filter(t => crew(t.id).length).map(t => [t.id, newBoard(type, S.q, unhide(S.q.k))])) : null; S.tl = {}; S.ans = {}; S.prog = {}; S.reveal = null; S.qStart = Date.now();
  S.buzz = type === 'buzz' ? { open: true, winner: null, out: [] } : null;
  if (isLive(type)) { const ids = turnIds(Q); LV.start(type, ids, { rounds: Q.rounds, laps: Q.laps, one: Q.one, turn: Q.ids ? `Turn ${S.qi + 1} of ${S.qs.length}` : '' }); if (Q.ids) S.q.turns = S.qs.map(x => x.ids); }
  for (const k of Object.keys(ghosts)) delete ghosts[k];
  S.phase = 'q'; changed(); render(); fx.sound('q');
  if (S.ri === S.plan.length - 1 && S.qi === S.qs.length - 1 && S.qs.length > 1 && !QUIET.has(type) && !isArcade(type) && !isLive(type)) speak(abuLine('lastQ'));
}
// rounds where the room needs to hear the game itself, so Abu Shanab keeps quiet during the question
const QUIET = new Set(['song', 'spell', 'buzz']);
let abuBoard = { leader: null, order: [], ri: -2 }, timeRanOut = false, abuQ = 0;
// a short reaction after the answer is shown: how the room did, sometimes with a drum roll first
function abuReveal(type, res) {
  if (!abuOn() || QUIET.has(type) || isArcade(type) || isLive(type) || Math.random() > .4) return;
  const r = Object.values(res).filter(x => !x.author), n = r.length, ok = r.filter(x => x.ok).length;
  let m = '';
  if (n >= 2 && ok === n) m = 'allRight';
  else if (['pin', 'ballpark', 'street', 'culture'].includes(type) && n && ok < n && Math.random() < .4) m = 'close';
  else if (n) m = ok / n >= .5 ? 'right' : 'wrong';
  if (!m) return;
  speak([timeRanOut && Math.random() < .35 ? abuLine('timesUp') : Math.random() < .25 ? abuLine('tease') : '', abuLine(m)]);
}
// after each round: who leads, who climbed, or a tie at the top
function abuStandings(st) {
  if (!abuOn() || abuBoard.ri === S.ri || !st.length) return;
  abuBoard.ri = S.ri;
  const top = st[0], prev = abuBoard.order, was = prev.indexOf(top.id);
  let m;
  if (st.length > 1 && st[1].score === top.score && top.score > 0) m = 'tie';
  else if (abuBoard.leader && abuBoard.leader !== top.id) m = was >= Math.ceil(prev.length / 2) ? 'comeback' : 'leader';
  else m = Math.random() < .5 ? 'scores' : 'last';
  abuBoard.leader = top.id; abuBoard.order = st.map(x => x.id);
  setTimeout(() => S.phase === 'board' && speak(abuLine(m)), 900);
}
let tvCall = null, revStart = 0; const REV_MS = 1250;
function doReveal(force) {
  if (S.phase !== 'q') return;
  clearTimeout(revealTimer); cancelAnimationFrame(timerRAF);
  if (isArcade(S.q.type) && !force) {
    // runs already under way keep going until that player loses; no new runs start
    if (!S.q.over) { S.q.over = Date.now(); changed(); }
    const playing = Object.values(S.players).filter(p => S.prog[p.id]?.live && Date.now() - (S.prog[p.id].at || 0) < 6000);
    renderStatus();
    if (playing.length && Date.now() - S.q.over < 180000) { revealTimer = setTimeout(() => doReveal(), 600); return; }
  }
  if (isLive(S.q.type)) LV.stop();
  if (S.q.tb) boardAnswers();
  const Q = S.qs[S.qi], type = S.round.type, dur = S.q.dur, res = {};
  const mult = type === 'trivia' ? ({ easy: 1, medium: 1.5, hard: 2 }[Q.level] || 1) : 1;
  const all = Object.values(S.players);
  const soft = !!S.soft; // Friendly scoring. Tough is the default: doing badly earns a real 0
  const half = (n, of) => soft || n * 2 >= of; // a puzzle less than half done earns nothing
  let text = '', extra = {};
  const timed = (ok, a) => ok ? Math.round((500 + speedPts(a.ms, dur)) * mult) : 0;
  for (const p of all) {
    const a = S.ans[p.id]; let pts = 0, ok = false, txt = '';
    if (type === 'trivia' || type === 'hilo') { ok = a && a.a === Q.correct; pts = a ? timed(ok, a) : 0; txt = a ? (type === 'trivia' ? Q.choices[a.a] : [Q.a.label, Q.b.label][a.a]) : ''; }
    if (type === 'ballpark' && a) { const g = Number(a.a); txt = fmt(g); }
    if (type === 'pin' && a) { const d = km(a.a.lat, a.a.lon, Q.lat, Q.lon); pts = pinPts(d, soft); ok = d < 500; txt = fmt(Math.round(d)) + ' km away'; extra.pins = extra.pins || []; extra.pins.push({ pid: p.id, lat: a.a.lat, lon: a.a.lon, d: Math.round(d) }); }
    if ((type === 'emoji' || type === 'gibberish') && a) { ok = matches(a.a, Q.answers) && !(Q.gib && copied(a.a, Q.gib, Q.answers)); pts = timed(ok, a); txt = String(a.a).slice(0, 60); }
    if ((type === 'clues' || type === 'song') && a) { ok = true; pts = STAGE_PTS[a.stage] || 150; txt = `${type === 'song' ? 'clip' : 'clue'} ${a.stage + 1}`; }
    if (type === 'street' && a) { const d = km(a.a.lat, a.a.lon, Q.lat, Q.lon); pts = streetPts(d, soft); ok = d < 25; txt = distTxt(d) + ' away'; extra.pins = extra.pins || []; extra.pins.push({ pid: p.id, lat: a.a.lat, lon: a.a.lon, d: Math.round(d), dk: d }); }
    if (type === 'culture' && a) { const d = km(a.a.lat, a.a.lon, Q.lat, Q.lon); const inside = !soft && inCountry(Q.name, a.a.lat, a.a.lon); pts = Math.round((soft ? pinPts(d, true) : culturePts(inside, d)) * EARLY[a.stage]); ok = soft ? d < 800 : inside; txt = (inside ? 'right country' : fmt(Math.round(d)) + ' km away') + ` · hint ${a.stage + 1}`; extra.pins = extra.pins || []; extra.pins.push({ pid: p.id, lat: a.a.lat, lon: a.a.lon, d: Math.round(d) }); }
    if (type === 'whos' && a) { if (Q.kind === 'tt') { ok = +a.a === Q.lie; txt = Q.opts[+a.a] || ''; } else { ok = a.a === Q.author; txt = S.players[a.a]?.name || ''; } pts = timed(ok, a); }
    if (type === 'lock') { const g = a?.a || S.prog[p.id]; if (g) { ok = !!g.solved; pts = ok ? 300 + (7 - g.tries) * 100 + Math.round(200 * Math.max(0, 1 - (a?.ms ?? dur * 1000) / (dur * 1000))) : 0; txt = ok ? `solved in ${g.tries}` : `${g.tries || 0} ${g.tries === 1 ? 'try' : 'tries'}`; } }
    if (type === 'spell' && (a || S.prog[p.id])) { const g = a?.a || S.prog[p.id]; (extra.tries ||= {})[p.id] = (g.seen || [g.w]).filter(Boolean).slice(0, 12); }
    if (type === 'spell' && !a && S.prog[p.id]) { const g = S.prog[p.id]; txt = `${g.tries || 0} ${g.tries === 1 ? 'try' : 'tries'}, not solved`; }
    if (type === 'spell' && a) { ok = spellNorm(a.a.w) === spellNorm(Q.word); const hint = 1 - .2 * (a.a.hints || 0), miss = Math.max(.4, 1 - .15 * ((a.a.tries || 1) - 1)); pts = ok ? Math.round((300 + 100 * Q.tier + speedPts(a.ms, dur) * .6) * hint * miss) : 0; txt = ok ? `${a.a.tries > 1 ? `in ${a.a.tries} tries` : 'first try'}${a.a.hints ? ` · ${a.a.hints} hint${a.a.hints > 1 ? 's' : ''}` : ''}` : `${a.a.tries || 0} tries`; }
    if (type === 'trail') { const g = a?.a || S.prog[p.id]; if (g) { const of = Q.words.length, done = (g.found || 0) >= of; ok = done; pts = Math.max(0, (g.found || 0) * 80 + (g.span ? 150 : 0) + (done ? 200 + Math.round(speedPts(a?.ms ?? dur * 1000, dur) * .4) : 0) - 50 * (g.hints || 0)); if (!half(g.found || 0, of)) pts = 0; txt = `${g.found || 0} of ${of} words${g.span ? ' · theme word' : ''}${g.hints ? ` · ${g.hints} hint${g.hints > 1 ? 's' : ''}` : ''}`; } }
    if (type === 'mini') { const g = a?.a || S.prog[p.id]; if (g) { const of = Q.g.join('').replace(/#/g, '').length; ok = !!g.solved; pts = ok ? Math.max(250, 500 + Math.round(speedPts(a?.ms ?? dur * 1000, dur) * .5) - 50 * (g.checks || 0)) : half(g.right || 0, of) ? Math.round(300 * (g.right || 0) / of) : 0; txt = ok ? `solved${g.checks ? ` · checked ${g.checks} time${g.checks > 1 ? 's' : ''}` : ', no checks'}` : `${g.right || 0} of ${of} squares right`; } }
    if (type === 'sudoku') { const g = a?.a || S.prog[p.id]; if (g) { ok = !!g.solved; const of = [...Q.puz].filter(c => c === '0').length; pts = ok ? Math.max(250, 500 + Math.round(speedPts(a?.ms ?? dur * 1000, dur) * .5) - 25 * (g.mistakes || 0)) : half(g.filled || 0, of) ? Math.round(300 * (g.filled || 0) / of) : 0; txt = ok ? `solved${g.mistakes ? ` · ${g.mistakes} slip${g.mistakes > 1 ? 's' : ''}` : ', no slips'}` : `${g.filled || 0} of ${of} squares`; } }
    if (type === 'target' && a) { const v = +a.a.v, d = Math.abs(v - Q.target); ok = d === 0; pts = targetPts(v, Q.target, a.ms, dur); txt = `${v}${d ? ` · ${d} away` : ' · exact'}`; }
    if (type === 'groups') { const g = a?.a || S.prog[p.id]; if (g) { ok = g.found === 4; pts = half(g.found, 4) ? g.found * 150 + (ok ? 200 + (4 - g.mistakes) * 50 : 0) : 0; txt = `${g.found} of 4 groups`; } }
    if (type === 'wheel') { const g = a?.a || S.prog[p.id]; if (g) { const words = (g.words || []).filter(w => Q.w.includes(w)); pts = soft || words.length >= 5 ? words.reduce((s, w) => s + wheelPts(w), 0) * 25 : 0; ok = pts > 0; txt = `${words.length} word${words.length === 1 ? '' : 's'}`; } }
    if (a || pts || S.prog[p.id]) res[p.id] = { pts, ok, txt };
  }
  const sum = {}; if (S.q.tb) for (const [id, r] of Object.entries(res)) { const t = S.players[id].team; sum[t] ||= r.txt; r.txt = didTxt(S.tb[t], type, id); r.ok = S.tb[t].done === 1 || (S.tb[t].did[id]?.[0] || 0) > 0; }
  if (type === 'ballpark') Object.assign(res, ballparkRank(Q.ans));
  if (type === 'street') extra.rank = streetRank(res, extra.pins || []);
  if (isLive(type)) Object.assign(res, LV.results());
  if (isArcade(type)) { const sc = {}; for (const p of all) { const g = S.prog[p.id]; if (g && g.best != null) sc[p.id] = g.best; } const pts = arcadeRanks(sc, ARCADE[type].lower, soft); for (const id of Object.keys(sc)) res[id] = { pts: pts[id] || 0, ok: soft || pts[id] > 0, txt: `best ${fmt(sc[id])} ${ARCADE[type].unit}${S.prog[id]?.runs > 1 ? ` · ${S.prog[id].runs} runs` : ''}` }; }
  if (type === 'whos') { const fooled = Object.values(res).filter(r => !r.ok).length; if (fooled) res[Q.author] = { pts: fooled * 100, ok: true, txt: `fooled ${fooled}`, author: true }; }
  text = ({ trivia: () => Q.choices[Q.correct], hilo: () => { const f = v => `${hiloNum(v, Q.unit)} ${Q.unit === 'year' ? '' : Q.unit}`.trim(); return `${Q.a.label}: ${f(Q.a.val)}  ·  ${Q.b.label}: ${f(Q.b.val)}`; }, ballpark: () => `${fmt(Q.ans)} ${Q.unit}`,
    pin: () => Q.name, emoji: () => Q.answers[0], gibberish: () => Q.answers[0], lock: () => Q.word.toUpperCase(), sudoku: () => '', mini: () => '', trail: () => Q.words.find(w => w[2])?.[0] || '', target: () => String(Q.target), spell: () => Q.word, groups: () => '', wheel: () => '', whos: () => Q.kind === 'tt' ? Q.opts[Q.lie] : S.players[Q.author]?.name || 'A mystery guest', buzz: () => '', clues: () => Q.answers[0], culture: () => Q.name, song: () => `${Q.title}${Q.artist ? ' · ' + Q.artist : ''}`, street: () => Q.name })[type]?.() || '';
  if (['pin', 'street', 'culture'].includes(type)) extra.truth = { lat: Q.lat, lon: Q.lon };
  songAuto = false; songHalt(); stopSong();
  if (type === 'hilo') { extra.correct = Q.correct; extra.av = Q.a.val; extra.bv = Q.b.val; }
  if (type === 'trivia') extra.correct = Q.correct;
  if (type === 'groups') extra.groups = Q.groups;
  if (type === 'wheel') extra.top = Q.w.filter(w => new Set(w).size === 7);
  if (S.q.tb) { extra.sum = sum; if (type === 'lock') extra.teamGrids = Object.fromEntries(Object.entries(S.tb).map(([t, T]) => [t, T.rows.map(r => [r[0], r[1], r[3]])])); }
  else if (type === 'lock') { extra.grids = {}; for (const p of all) { const g = S.ans[p.id]?.a || S.prog[p.id]; if (g?.rows) extra.grids[p.id] = g.rows; } }
  if (S.q.hud) { teamScores(Q, type, dur, mult); const say = v => type === 'trivia' ? Q.choices[v] : type === 'hilo' ? [Q.a.label, Q.b.label][v] : Q.kind === 'tt' ? Q.opts[+v] : S.players[v]?.name; for (const [id, a] of Object.entries(S.ans)) if (a.was != null && a.was !== a.a && res[id]) res[id].txt += ` (first said ${say(a.was)})`; }
  S.tbSum = S.q.tb ? sum : null; const tg = applyPoints(res);
  if (!soft) for (const [id, r] of Object.entries(res)) if (!r.pts && !r.ko) count(S, id, 'zero'); // knocked out: that answer was about getting back in
  S.streak ||= {}; if (!isArcade(type) && !isLive(type)) for (const p of all) S.streak[p.id] = res[p.id]?.ok ? (S.streak[p.id] || 0) + 1 : 0;
  if (!isArcade(type) && !isLive(type) && type !== 'whos') countAnswers(S, res);
  S.reveal = { text, res, tg, ...extra };
  tvCall = S.q.tb || isArcade(type) || isLive(type) ? null : callout({ res, ans: S.ans, players: S.players, streak: S.streak, teams: S.mode === 'teams' ? S.teams : null });
  // a choice question gets a drum roll while the wrong answers fall away
  const roll = ['trivia', 'hilo'].includes(type);
  S.phase = 'reveal'; revStart = Date.now(); changed(); render(); roll ? fx.roll(REV_MS / 1000) : fx.sound('reveal');
  abuReveal(type, res); timeRanOut = false;
}
function applyPoints(res) {
  for (const [pid, r] of Object.entries(res)) if (S.players[pid]) S.players[pid].score += r.pts;
  koCheck(res);
  if (S.mode !== 'teams') return null;
  const tg = teamGain(res);
  for (const [id, g] of Object.entries(tg)) S.teamPts[id] = (S.teamPts[id] || 0) + g.pts;
  return tg;
}
// a knocked-out player earns nothing for this answer (ko), but a good one brings them back in for the next (back)
function koCheck(res) {
  for (const p of Object.values(S.players)) { const r = res[p.id]; if (!r || !(p.out || r.ko)) continue; r.ko = 1; if (koBack(S.round.type, res, p.id)) { r.back = 1; delete p.out; } else if (r.back) { delete r.back; p.out = S.ri + 1; } }
}
// one line on the TV for as long as somebody is out
function koLine() {
  if (S.mode !== 'teams' || S.game !== 'night' || !['intro', 'q', 'reveal'].includes(S.phase)) return ''; // the leaderboard has its own strip (outStrip)
  const nm = l => l.slice(0, 4).map(p => `<b>${esc(p.name)}</b>`).join(', ') + (l.length > 4 ? ` and ${l.length - 4} more` : ''), all = Object.values(S.players).filter(p => !p.left), out = all.filter(p => p.out), back = S.phase === 'reveal' ? all.filter(p => S.reveal?.res?.[p.id]?.back) : [];
  if (!out.length && !back.length) return ''; 
  return `<p class="koline ${back.length ? 'yes' : ''}" style="--d:${S.phase === 'reveal' ? Math.max(0, REV_MS - revAgo()) : 0}ms">${back.length ? `${ic('undo-2')}<span>${nm(back)} ${back.length > 1 ? 'are' : 'is'} back in!</span>` : `${ic('scissors')}<span>Knocked out: ${nm(out)}. ${esc(koWay(S.round?.type).replace("you're", "they're").replace('your', 'their').replace(/^Win/, 'They can win'))}</span>`}</p>`;
}
// What each team earns for a question. The way of counting depends on the round, see TEAM_BY in shared.js.
const fxOn = () => S.fx && S.fx.ri === S.ri && S.mode === 'teams' ? S.fx : null;
// a small sign on the TV for as long as a power card is on
function fxSign() {
  const f = ['intro', 'q', 'reveal'].includes(S.phase) && fxOn(), n = id => S.teams.find(t => t.id === id)?.name || ''; let el = document.getElementById('fxsign');
  if (!f) return el?.remove(); if (!el) { el = document.createElement('div'); el.id = 'fxsign'; document.body.append(el); }
  const h = `${ic(POWERS[f.k].icon)}<b>${POWERS[f.k].name}</b><span>${esc(POWERS[f.k].done(n(f.by), n(f.to)))}</span>`; if (el.dataset.h !== h) { el.dataset.h = h; el.innerHTML = h; }
}
const clock = ms => { const s = Math.round(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
function teamGain(res) {
  const type = S.round?.type, how = teamBy(type), author = type === 'whos' ? S.qs[S.qi]?.author : null, out = {};
  // someone who left or has no phone doesn't pull a team's average down
  const here = new Set(activePlayers().filter(p => !p.manual).map(p => p.id));
  for (const t of S.teams) {
    const all = Object.values(S.players).filter(p => p.team === t.id), mem = all.filter(p => res[p.id] && p.id !== author && !p.out && !res[p.id].ko); // a knocked-out player scores nothing for the team, but still counts in its size
    const top = list => list.reduce((b, p) => !b || res[p.id].pts > res[b.id].pts ? p : b, null);
    let pts = 0, by = '';
    if (how === 'best' || how === 'buzz') {
      const b = top(mem);
      if (b && res[b.id].pts > 0) { pts = res[b.id].pts; by = `${how === 'buzz' ? 'Buzzed by' : 'Best answer:'} ${b.name}`; }
    } else if (how === 'board') {
      const b = top(all.filter(p => res[p.id])); if (b) pts = res[b.id].pts; by = S.tbSum?.[t.id] ? S.tbSum[t.id][0].toUpperCase() + S.tbSum[t.id].slice(1) + (S.tb?.[t.id]?.done === 1 ? ` · ${clock(S.tb[t.id].ms)}` : '') : '';
    } else if (how === 'team') {
      // a Who's That? clue about someone here: this team bluffs instead of guessing
      if (author && all.some(p => p.id === author)) { const f = Object.values(S.players).filter(p => p.team !== t.id && res[p.id] && !res[p.id].ok).length; pts = f * 100; by = `Their clue: fooled ${f}`; }
      else { const L = S.tl?.[t.id]; if (L) { pts = L.pts || 0; by = L.late ? 'Ran out of time: most picked answer' : `${L.by ? `${S.players[L.by]?.name || 'Captain'} locked it` : 'Team locked it'} in ${(L.ms / 1000).toFixed(1)} seconds`; } }
    } else {
      const n = all.filter(p => p.id !== author && (res[p.id] || here.has(p.id))).length;
      if (n) pts = Math.round(mem.reduce((s, p) => s + res[p.id].pts, 0) / n);
      if (n > 1) by = `Team total ÷ ${n} players`;
    }
    if (all.length) out[t.id] = { pts, by };
  }
  // Tough: in an action game the last team goes home with nothing, unless every team did equally well. Pull the Rope already gives its losing side 0
  if (!S.soft && how === 'average' && type !== 'rope' && (isArcade(type) || isLive(type))) {
    // in turns, a team with fewer players up is judged on those players only, and a team with nobody up isn't last
    const up = id => Object.values(S.players).filter(p => p.team === id && res[p.id] && !res[p.id].ko), had = Object.keys(out).filter(id => !S.q?.turns || up(id).length);
    const val = id => S.q?.turns ? up(id).reduce((s, p) => s + res[p.id].pts, 0) / up(id).length : out[id].pts, g = had.map(id => [out[id], val(id)]), low = Math.min(...g.map(x => x[1]));
    if (g.some(x => x[1] > low)) g.forEach(([x, v]) => { if (v === low) { x.pts = 0; x.by = 'Last team: no points'; } });
  }
  // a power card from the last twist
  const f = fxOn(), a = f && out[f.by], b = f && out[f.to];
  if (f?.k === 'double' && a) { a.pts *= 2; a.by = `${a.by ? a.by + ' · ' : ''}Double Up x2`; }
  if (f?.k === 'thief' && a && b) { const x = Math.round(b.pts / 2); if (x > 0) { a.pts += x; b.pts -= x; a.by = `${a.by ? a.by + ' · ' : ''}stole ${x}`; b.by = `${b.by ? b.by + ' · ' : ''}lost ${x} to the Thief`; } }
  return out;
}
// Ballpark: ranked by how close you were. Closest gets 1000, then it steps down; ties share a place.
// Street Scout: on top of the closeness points, the closest three guesses get a bonus (ties share the place)
function streetRank(res, pins) {
  const list = pins.filter(p => res[p.pid]).sort((a, b) => a.dk - b.dk), out = [];
  let place = 0;
  list.forEach((p, i) => {
    if (i && p.dk > list[i - 1].dk + .001) place = i;
    const r = res[p.pid], bonus = list.length > 1 && (S.soft || r.pts > 0) ? (STREET_BONUS[place] || 0) : 0;
    r.pts += bonus; if (bonus) r.txt += ` · #${place + 1} closest +${bonus}`; if (place === 0 && list.length > 1) r.best = true;
    out.push({ pid: p.pid, place: place + 1, d: distTxt(p.dk), close: r.pts - bonus, bonus, pts: r.pts });
  });
  return out;
}
// who got closest this round, with how the points add up
function streetBoard(rank) {
  return `<div class="sboard"><p class="sbhead">Closest guesses <small>closer = more points · top 3 get a bonus</small></p>${rank.slice(0, 8).map(r => { const pl = S.players[r.pid]; return `<div class="sbrow ${r.place === 1 ? 'first' : ''}"><b class="sbplace">${r.place}</b><span class="av">${avi(pl?.av || '')}</span><span class="sbname">${esc(pl?.name || '')}</span><span class="sbdist">${esc(r.d)}</span><span class="sbpts">${fmt(r.close)}${r.bonus ? `<em>+${r.bonus}</em>` : ''}</span></div>`; }).join('')}</div>`;
}
// is this spot in the country? Within 40 km of its border counts, so small countries can be hit with a thumb
function inCountry(name, lat, lon) {
  for (const ring of LAND[name] || []) {
    let inside = false;
    for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
      const [x1, y1, x2, y2] = [ring[j], ring[j + 1], ring[i], ring[i + 1]];
      if (y1 > lat !== y2 > lat && lon < (x2 - x1) * (lat - y1) / (y2 - y1) + x1) inside = !inside;
      const c = Math.cos(lat * Math.PI / 180), dx = (x2 - x1) * c, dy = y2 - y1, px = (lon - x1) * c, py = lat - y1, t = Math.max(0, Math.min(1, (px * dx + py * dy) / (dx * dx + dy * dy || 1)));
      if (Math.hypot(px - t * dx, py - t * dy) * 111 < 40) return true;
    }
    if (inside) return true;
  }
  return false;
}
function ballparkRank(ans) {
  const out = {}, list = Object.entries(S.ans).map(([pid, a]) => ({ pid, g: Number(a.a) })).filter(x => S.players[x.pid] && isFinite(x.g)).map(x => ({ ...x, off: Math.abs(x.g - ans) })).sort((a, b) => a.off - b.off);
  // Tough pays the three closest only, and never everyone. In teams a place is counted in teams, by each team's closest guess
  const soft = !!S.soft, ladder = soft ? [1000, 750, 600, 500, 400, 300, 250, 200, 150] : [1000, 600, 300], best = {};
  const side = x => String(S.mode === 'teams' && S.players[x.pid].team || x.pid);
  for (const x of list) if (!S.players[x.pid].out) best[side(x)] ??= x.off; // a knocked-out player's guess takes no team's place
  const n = Object.keys(best).length, paid = Math.min(3, Math.max(1, n - 1));
  const points = (x, place) => {
    if (soft) return x.off === 0 ? 1200 : ladder[place] ?? 100;
    if (x.off === 0) return 1200;
    const ahead = Object.entries(best).filter(([id, off]) => id !== side(x) && off < x.off).length; return ahead < paid ? ladder[ahead] : 0;
  };
  let place = 0;
  list.forEach((x, i) => {
    if (i && x.off > list[i - 1].off) place = i;
    const pts = points(x, place);
    const off = x.off === 0 ? 'spot on!' : `off by ${fmt(+x.off.toPrecision(3))}`;
    out[x.pid] = { pts, ok: place === 0, best: place === 0, rk: place, txt: `${fmt(x.g)} · ${off} · #${place + 1}` };
  });
  return out;
}
function onBuzz(pid) {
  if (!S.buzz?.open || S.buzz.out.includes(pid)) return;
  S.buzz.open = false; S.buzz.winner = pid; fx.sound('buzz'); changed(); render();
}
function judgeBuzz(ok) {
  const pid = S.buzz.winner; if (!pid) return;
  if (ok) { const res = { [pid]: { pts: 500, ok: true, txt: 'got it' } }; const tg = applyPoints(res); S.reveal = { text: S.players[pid]?.name + ' got it', res, tg }; S.phase = 'reveal'; fx.sound('reveal'); }
  else { S.buzz.out.push(pid); S.buzz.winner = null; S.buzz.open = true; fx.sound('wrong'); }
  changed(); render();
}
// The winner comes out slowly: third, second, a held breath, then first. Phones wait for the TV.
const FIN_MS = 9500;
function finish() { S.awl = pickAwards(S); S.awi = null; S.phase = 'final'; S.q = null; S.reveal = null; S.finAt = Date.now() + FIN_MS; changed(); render();
  const at = (ms, f) => setTimeout(() => S.phase === 'final' && f(), ms), few = standings().length;
  if (few > 2) at(1500, () => showSound.hit(.6)); at(3800, () => showSound.hit(.8)); for (let i = 0; i < 5; i++) at(5000 + i * 850, () => { showSound.heart(i / 5); showSound.riser(i / 5); });
  at(FIN_MS, () => { showSound.stopRiser(); showSound.hit(1.2); showSound.crowd(6, .2); fx.sound('final'); fx.confetti(8000); push(); setTimeout(setMood, 5000); });
  if (abuOn()) setTimeout(() => S.phase === 'final' && speak([abuLine('winner'), standings().length > 1 ? abuLine('second') : '']), FIN_MS + 1500); }

// ---------- rendering ----------
const siteName = (location.host + location.pathname.replace(/\/(index\.html)?$/, '')); // what guests type, also when the game lives in a folder
const joinURL = () => location.origin + location.pathname + '?r=' + S.code + (LOCAL ? '&local=1' : '');
// the scores stay on the TV during games and twists. New points land a moment after the answer, so the bar never gives it away
let barSeen = {}, barT = 0;
const barOn = () => S.game === 'night' && (['intro', 'q', 'reveal'].includes(S.phase) || (S.phase === 'sd' && !['caps', 'capname'].includes(S.sd?.kind))) && standings().some(x => x.score);
function barHTML(now) {
  const rows = standings().map(x => ({ ...x, was: barSeen[x.id] ?? x.score })), show = r => now ? r.score : r.was; rows.sort((a, b) => show(b) - show(a));
  return rows.slice(0, S.mode === 'teams' ? 6 : 5).map((r, i) => `<div class="sbt ${i ? '' : 'lead'} ${now && r.score !== r.was ? 'up' : ''}" style="--c:${r.color || '#d9b25f'}"><i>${i ? i + 1 : ic('crown')}</i><span>${esc(r.name)}</span><b>${fmt(show(r))}</b>${now && r.score !== r.was ? `<em>${r.score > r.was ? '+' : '−'}${fmt(Math.abs(r.score - r.was))}</em>` : ''}</div>`).join('');
}
function scoreBar() {
  clearTimeout(barT); if (S.phase === 'lobby') barSeen = {}; if (!barOn()) return '';
  barT = setTimeout(() => { const el = $('#scorebar'); if (el) el.innerHTML = barHTML(true); for (const x of standings()) barSeen[x.id] = x.score; }, S.phase === 'reveal' ? 3000 : 700);
  return `<div class="scorebar" id="scorebar" aria-label="Scores">${barHTML(false)}</div>`;
}
function shell(inner, cls = '') {
  return `<div class="host ${cls}"><header class="topbar"><div class="brand"><span class="mark"></span>${esc(S.title)}</div>
    ${S.round && S.phase !== 'lobby' && S.phase !== 'final' ? `<div class="roundchip">${badge(S.round.type, 26)} Round ${S.round.n} of ${S.round.of} · ${esc(S.round.name)}</div>` : '<div></div>'}
    <div class="row gap">${S.game !== 'mafia' && ['intro', 'q', 'reveal', 'board'].includes(S.phase) ? `<button class="btn small ghost" id="hostmenu" aria-label="Host controls">${ic('menu')}Host</button>` : ''}${S.phase !== 'lobby' && S.phase !== 'final' ? `<button class="btn small ghost tolobby" id="rosterbtn" aria-label="Players and teams" title="Remove someone who left, or change the teams">${ic('users')}<span>Players</span></button>` : ''}${S.phase !== 'lobby' ? `<button class="btn small ghost tolobby" id="tolobby" aria-label="Back to lobby" title="Leave this game and go back to the lobby">${ic('house')}<span>Lobby</span></button>` : ''}<span class="mtill" id="mtill"></span><div class="joinpill"><span id="netdot" class="dot on"></span><span class="jat">Join at <b>${esc(siteName)}</b> · </span>code <b class="code">${esc(S.code)}</b></div></div></header>${scoreBar()}${koLine()}${inner}<div id="toast" class="toast"></div></div>`;
}
function askLobby() {
  const dlg = openDialog('Back to the lobby?', `<p>This ends the current game. Everyone stays joined, and you can pick another game or start again.</p><div class="row gap lobbyask"><button class="btn" id="lobbyyes">${ic('house')}Go to the lobby</button><button class="btn ghost" id="lobbyno">Keep playing</button></div>`);
  const close = () => { dlg.classList.add('out'); setTimeout(() => dlg.remove(), 180); };
  $('#lobbyno', dlg).onclick = close;
  $('#lobbyyes', dlg).onclick = () => { dlg.remove(); backToLobby(); };
}
function backToLobby() {
  if (S.phase === 'lobby') return;
  if (S.phase === 'final' && abuOn()) speak(abuLine('bye')); else hush();
  if (S.phase === 'mafia') return MF.toLobby();
  if (S.phase === 'conquest') return CQ.toLobby();
  if (S.phase === 'party') return PG.toLobby();
  SD.stop(); showSound.stopRiser(); Object.values(S.players).forEach(p => delete p.out);
  stopQ(); LV.stop();
  restorePlan(); S.phase = 'lobby'; S.ri = -1; S.round = null; S.q = null; S.reveal = null; S.buzz = null;
  Object.values(S.players).forEach(p => p.score = 0); S.teamPts = {};
  changed(); render();
}
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#tolobby')) askLobby(); });
let tvWalk = null;
function renderPick() {
  const P = S.pick; if (!P) return;
  const cats = roundCats().map(c => ({ ...c, types: c.types.filter(k => P.options.includes(k)) })).filter(c => c.types.length);
  app.innerHTML = shell(`<main class="pickstage" style="--tc:${P.color}"><div class="pickhead"><span class="tpill big" style="--tc:${P.color}">${esc(P.name)}</span><h1>Your pick</h1><p class="muted">Pick ${P.n} of ${P.of}. Choose on a phone from your team, or tap a game here.</p></div>
    ${cats.map(c => `<section class="rcat"><div class="rcat-head"><span class="rcat-ic">${ic(c.icon)}</span><div><b>${esc(c.name)}</b><small>${esc(c.blurb)}</small></div></div><div class="rcar"><button class="rcar-btn prev" data-car="-1" aria-label="Scroll left">${ic('chevron-left')}</button><div class="rcat-tiles">${c.types.map(k => `<button class="rtile pic" data-tpick="${k}">${thumb(k, ROUNDS[k].name)}<b>${esc(ROUNDS[k].name)}</b><small>${esc(ROUNDS[k].blurb)}</small></button>`).join('')}</div><button class="rcar-btn next" data-car="1" aria-label="Scroll right">${ic('chevron-right')}</button></div></section>`).join('')}
    <div class="row gap"><button class="btn ghost" id="pickRandom">${ic('shuffle')}Pick one at random</button><button class="btn ghost" id="pickEnd">${ic('flag')}End the night here</button></div></main>`);
  $$('[data-tpick]').forEach(b => b.onclick = () => doPick(b.dataset.tpick));
  $$('[data-car]').forEach(b => b.onclick = () => { const row = b.parentElement.querySelector('.rcat-tiles'); row.scrollBy({ left: +b.dataset.car * row.clientWidth * .8, behavior: 'smooth' }); });
  $('#pickRandom').onclick = () => doPick(P.options[Math.floor(Math.random() * P.options.length)]);
  $('#pickEnd').onclick = () => { S.pick = null; S.tp.total = S.tp.i; finish(); };
}
// what plays when the screen changes: a wipe in the round's colour, then the words and choices come in one by one
let shownKey = '';
function showTime() {
  const key = [S.phase, S.ri, S.qi, S.phase === 'q' ? S.qStart : 0].join(':'); if (key === shownKey) return; const was = shownKey.split(':')[0]; shownKey = key;
  if (!['intro', 'q', 'reveal', 'board', 'final'].includes(S.phase)) return;
  const color = roundColor(S.round?.type);
  if (S.phase === 'intro') wipe({ color, slow: true, title: S.round.name, sub: `Round ${S.round.n} of ${S.round.of}`, icon: badge(S.round.type, 120) });
  else if (S.phase === 'q') { wipe({ color }); const d = popWords($('.qstage .qtext')); $$('.qstage .choice, .qstage .vs-card, .wordwall span').forEach((el, i) => { el.style.animation = `dropin 480ms ${260 + d * .6 + i * (i > 6 ? 35 : 90)}ms cubic-bezier(.2,1.5,.4,1) both`; }); }
  else if (S.phase === 'board') wipe({ color: '#d9b25f' });
  else if (S.phase === 'final' && was !== 'final') wipe({ color: '#d9b25f', slow: true, title: 'The final scores', icon: ic('trophy') });
}
const roundColor = t => { const s = t && badge(t, 20).match(/#[0-9a-f]{6}/i); return s ? s[0] : '#d9b25f'; };
function render() {
  RO.settle();
  try { tvWalk?.destroy(); } catch {} tvWalk = null;
  if (S.phase !== 'q' || S.q?.type !== 'song') { try { audio?.pause(); } catch {} }
  // once the song round is over, let go of the clip so the phone's lock screen stops showing a player
  if (audio && S.phase !== 'q' && S.phase !== 'reveal') { try { audio.removeAttribute('src'); audio.load(); } catch {} try { if (navigator.mediaSession) { navigator.mediaSession.metadata = null; navigator.mediaSession.playbackState = 'none'; } } catch {} }
  cancelAnimationFrame(timerRAF);
  beams(['lobby', 'pick', 'intro', 'reveal', 'board', 'final', 'sd'].includes(S.phase)); if (S.phase !== 'lobby') clearEntrances();
  fx.sky(['lobby', 'intro', 'board', 'final'].includes(S.phase));
  abuFigureStage(S.phase === 'party' && S.pg.run?.host ? 'live' : S.phase === 'sd' ? 'q' : S.phase === 'q' && isLive(S.q?.type) ? 'live' : S.phase);
  if (S.phase !== 'intro') endDemo(); fxSign();
  const f = { lobby: renderLobby, pick: renderPick, intro: renderIntro, q: renderQ, reveal: renderReveal, board: renderBoard, final: renderFinal, mafia: MF.render, conquest: CQ.render, party: PG.render, sd: SD.render }[S.phase];
  f && f(); showTime(); tickMidnight(); setMood();
}
// Background music: lively between games, quiet while people think, off when a round makes its own sound.
const NO_MUSIC = ['song', 'spell', 'culture', 'street'];
const TUNE = { trivia: 'quiz', ballpark: 'quiz', pin: 'quiz', hilo: 'pop', emoji: 'pop', whos: 'sneaky', clues: 'sneaky', buzz: 'sneaky', gibberish: 'puzzle', groups: 'puzzle', lock: 'puzzle', wheel: 'puzzle', mini: 'puzzle', sudoku: 'puzzle', trail: 'puzzle', target: 'puzzle' };
const tuneOf = t => NO_MUSIC.includes(t) ? null : TUNE[t] || (isLive(t) || isArcade(t) ? 'arena' : 'think');
music.hurryWhen(() => S?.phase === 'q' && S.q?.dur > 8 && S.qStart + S.q.dur * 1000 - Date.now() < 5500);
music.duckWhen(() => speaking());
function setMood() {
  const ph = S.phase, t = S.q?.type;
  music.mood($('.midnight') ? null : ph === 'sd' ? SD.mood() : ph === 'q' ? tuneOf(t) : ph === 'reveal' ? NO_MUSIC.includes(t) ? null : isLive(t) || isArcade(t) ? 'party' : tuneOf(t) : ph === 'final' ? S.finAt > Date.now() ? null : 'dabke' : ph === 'board' ? 'dabke' : ['lobby', 'intro', 'pick'].includes(ph) ? 'party' : null);
}

function renderLobby() {
  app.innerHTML = shell(`<main class="lobby">
    <section class="joinbox">
      <h1>Join the party<span class="yr">${new Date(Date.now() + 864e5 * 20).getFullYear()}</span></h1>
      <div class="qrwrap"><div id="qr"></div></div>
      <p class="joinurl"><b>${esc(siteName)}</b></p>
      <div class="bigcode" aria-label="Room code">${[...S.code].map(c => `<span>${c}</span>`).join('')}</div>
      <div class="lobby-actions"><button class="btn big" id="start" data-next>${ic('play')}Start</button><button class="btn ghost" id="mid" title="Midnight countdown">${ic('clock-12')}Countdown</button><button class="btn ghost" id="remote" title="Host remote">${ic('smartphone')}Remote</button><button class="btn ghost" id="addbots" title="Add 4 test players">${ic('bot')}Test players</button>${canSpeak() && !abuNarrates() ? `<button class="btn ghost ${S.narr ? 'narr-on' : ''}" id="narr" aria-pressed="${!!S.narr}" title="The TV explains each game out loud">${ic('volume-2')}Narrator: ${S.narr ? 'on' : 'off'}</button>` : ''}<button class="btn ghost ${abuOn() ? 'narr-on' : ''}" id="abu" aria-pressed="${abuOn()}" title="Abu Shanab, the storyteller host, jokes at each game moment">${ic('message-circle')}Abu Shanab: ${abuOn() ? 'on' : 'off'}</button><button class="btn ghost ${music.on() ? 'narr-on' : ''}" id="music" aria-pressed="${music.on()}" title="Background music">${ic('music')}Music: ${music.on() ? 'on' : 'off'}</button></div>
      ${abuOn() ? `<div class="narrbox"><button class="btn small ghost" id="abuTest">${ic('play')}Hear Abu Shanab</button><small class="muted">${abuNarrates() ? 'Explains every game and jokes in between' : 'Jokes between rounds and after answers'}</small></div>` : ''}
      ${S.narr && !abuNarrates() ? `<div class="narrbox"><button class="btn small ghost" id="narrTest">${ic('play')}Hear it</button><small class="muted" id="narrStatus">${esc(voiceStatus())}</small></div>` : ''}
    </section>
    <section class="crowd">
      <div class="gamegroups" role="radiogroup" aria-label="What are we playing?">
        <div class="ggroup"><div class="ghead"><b>Game night</b><small>Short rounds, one scoreboard</small></div><div class="gamepick many pics"><button data-game="night" class="${S.game === 'night' ? 'on' : ''}">${thumb('night', 'Game night')}Game night<small>Trivia, words, puzzles, action games</small></button></div></div>
        <div class="ggroup"><div class="ghead"><b>Big games</b><small>One long game for the whole night</small></div><div class="gamepick many pics"><button data-game="mafia" class="${S.game === 'mafia' ? 'on' : ''}">${thumb('mafia', 'Mafia')}Mafia<small>Find the hidden Mafia before they win</small></button><button data-game="conquest" class="${S.game === 'conquest' ? 'on' : ''}">${thumb('conquest', 'Conquest')}Conquest<small>Take over the world map</small></button></div></div>
        <div class="ggroup"><div class="ghead"><b>Party games</b><small>Draw, act and guess out loud together</small></div><div class="gamepick many pics">${Object.entries(PARTY).map(([k, g]) => `<button data-game="${k}" class="${S.game === k ? 'on' : ''}">${thumb(k, g.name)}${g.name}<small>${g.blurb}</small></button>`).join('')}</div></div>
      </div>
      <div class="crowd-head"><h2><span id="pcount">0</span> players</h2>
        <div class="seg" role="radiogroup" aria-label="Play mode"><button data-mode="solo" class="${S.mode === 'solo' ? 'on' : ''}">Solo</button><button data-mode="teams" class="${S.mode === 'teams' ? 'on' : ''}">Teams</button></div></div>
      <div id="teamctl" class="teamctl"></div>
      <div id="players" class="players"></div>
      ${isParty(S.game) ? `<div id="pgsetup">${PG.setupHTML(S.game)}</div>` : S.game === 'mafia' ? `<div id="mafsetup">${MF.setupHTML()}</div>` : S.game === 'conquest' ? `<div id="cqsetup">${CQ.setupHTML()}</div>` : `${sdBox()}<div class="turnsbox"><label>Scoring <select id="tough"><option value="tough">Tough: do badly and you get 0</option><option value="soft" ${S.soft ? 'selected' : ''}>Friendly: everyone who plays scores</option></select></label></div>${S.mode === 'teams' ? `<div class="turnsbox"><label class="sw"><input type="checkbox" id="turns" ${S.turns ? 'checked' : ''}><span>Teams take turns picking the next game</span></label>${S.turns ? `<label>Picks per team <select id="turnsPer">${[1, 2, 3, 4, 5].map(n => `<option ${n === (S.turnsPer || 2) ? 'selected' : ''}>${n}</option>`).join('')}</select></label><small class="muted">The lineup below is skipped. Everyone can look through the games on their phone while they wait.</small>` : ''}</div><div class="turnsbox"><label>Who locks a team's answer <select id="lockBy"><option value="cap">Captain, or more than half of the team</option><option value="auto" ${S.lockBy === 'auto' ? 'selected' : ''}>Always more than half of the team</option></select></label><small class="muted">For Trivia, Higher or Lower and Who's That. Everyone sees their teammates' picks live and has a Lock in button. In a team of 2, both must lock the same answer, unless the captain decides. When time runs out, the most picked answer counts.</small></div>` : ''}<div id="bignote"></div><div class="lineup-head"><h3>Rounds</h3><div class="row gap"><button class="btn small ghost" id="editLineup">${ic('pencil')}Edit</button><button class="btn small ghost" id="editOwn">${ic('plus')}My questions</button></div></div>
      <div id="lineup" class="lineup"></div>`}
    </section></main>`);
  drawQR();
  $('#start').onclick = startGame;
  $('#mid').onclick = midnight;
  $('#remote').onclick = remoteQR;
  $('#narr') && ($('#narr').onclick = () => { S.narr = !S.narr; changed(); renderLobby(); if (S.narr) { speak('Narrator is on. I will explain each game before it starts.'); pregenAll(); } else hush(); });
  $('#narrVoice') && ($('#narrVoice').onchange = e => { S.voice = e.target.value; setVoice(S.voice); changed(); speak('Hello! I will be your narrator tonight.'); pregenAll(); });
  $('#narrTest') && ($('#narrTest').onclick = () => speak('Hello! I will be your narrator tonight.'));
  if (S.narr) pregenAll();
  $('#abu').onclick = () => { S.abu = !abuOn(); setAbu(S.abu); if (abuNarrates()) S.narr = S.abu; showAbuFigure(S.abu); changed(); renderLobby(); if (S.abu) speak(abuLine('hello')); else hush(); };
  $('#abuTest') && ($('#abuTest').onclick = () => speak(abuAny()));
  $('#addbots').onclick = () => { $('#addbots').disabled = true; import('./bots.js').then(b => b.startBots(S.code, 4)); };
  $$('[data-mode]').forEach(b => b.onclick = () => setMode(b.dataset.mode));
  $$('[data-game]').forEach(b => b.onclick = () => { S.game = b.dataset.game; if ((S.game === 'mafia' || (isParty(S.game) && !PARTY[S.game].teams)) && S.mode === 'teams') setMode('solo'); if (PARTY[S.game]?.only === 'teams' && S.mode !== 'teams') setMode('teams'); changed(); renderLobby(); });
  if (S.game === 'conquest') { CQ.wireSetup(); renderPlayers(); tickMidnight(); return; }
  if (isParty(S.game)) { if (!PARTY[S.game].teams || PARTY[S.game].only) { const box = $('.seg[aria-label="Play mode"]'); if (box) box.style.display = 'none'; } const re = () => { $('#pgsetup').innerHTML = PG.setupHTML(S.game); PG.wireSetup(S.game, re); }; PG.wireSetup(S.game, re); renderPlayers(); tickMidnight(); return; }
  if (S.game === 'mafia') { const box = $('.seg[aria-label="Play mode"]'); if (box) box.style.display = 'none'; const re = () => { $('#mafsetup').innerHTML = MF.setupHTML(); MF.wireSetup(re); }; MF.wireSetup(re); renderPlayers(); tickMidnight(); return; }
  $$('[data-sd]').forEach(x => x.onchange = () => { SD.cfg()[x.dataset.sd] = x.type === 'checkbox' ? x.checked : x.value; changed(); renderPlayers(); });
  $('#music') && ($('#music').onclick = () => { music.toggle(); renderLobby(); });
  $('#turns') && ($('#turns').onchange = e => { S.turns = e.target.checked; changed(); renderLobby(); });
  $('#tough') && ($('#tough').onchange = e => { S.soft = e.target.value === 'soft'; changed(); });
  $('#lockBy') && ($('#lockBy').onchange = e => { S.lockBy = e.target.value; changed(); });
  $('#turnsPer') && ($('#turnsPer').onchange = e => { S.turnsPer = +e.target.value; changed(); });
  $('#editLineup').onclick = lineupEditor;
  $('#editOwn').onclick = ownEditor;
  renderPlayers(); renderLineupChips(); tickMidnight();
}
// Steering games send a stream of messages from every phone, too many for the free plan in a big room
const STEER = ['race', 'bumper', 'guard', 'soccer', 'trails']; // table tennis is fine: only the four who are playing send anything
function bigNote() {
  const box = $('#bignote'); if (!box) return; const n = Object.keys(S.players).length, bad = !turnSize() && !isPro() && n >= 16 && !S.turns ? S.plan.filter(r => STEER.includes(r.type)) : [];
  box.innerHTML = bad.length ? `<div class="turnsbox"><small>${n} phones are too many for ${esc([...new Set(bad.map(r => ROUNDS[r.type].name))].join(' and '))} to run smoothly.</small><button class="btn small" id="bigfix">Switch to the big team night</button></div>` : '';
  $('#bigfix') && ($('#bigfix').onclick = () => { S.plan = structuredClone(PRESETS.big); (S.sdc ||= sdDefaults()).twists = 'every'; changed(); renderLobby(); });
}
function sdBox() {
  const c = SD.cfg(), sel = (k, list) => `<select data-sd="${k}">${list.map(([v, l]) => `<option value="${v}" ${String(c[k] ?? sdDefaults()[k]) === String(v) ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
  return `<div class="turnsbox">${S.mode === 'teams' ? `<label>Captains ${sel('caps', [['both', 'Room votes, then they fight for it'], ['vote', 'Room votes'], ['hang', 'Everyone fights for it'], ['off', 'No captains, keep these teams']])}</label>` : ''}<label class="sw"><input type="checkbox" data-sd="blitz" ${c.blitz !== false ? 'checked' : ''}><span>Open with Quick Fire, a run of tiny games</span></label><label>Twists between rounds ${sel('twists', [['some', 'Every other round'], ['every', 'After every round'], ['off', 'Off']])}</label><label class="sw"><input type="checkbox" data-sd="allin" ${c.allin ? 'checked' : ''}><span>All-in bet before the last round</span></label><label>Joystick games in turns ${sel('turns', [[4, 'Up to 4 at a time'], [6, 'Up to 6 at a time'], [8, 'Up to 8 at a time'], [10, 'Up to 10 at a time'], [0, 'Everyone at once']])}</label>${S.mode === 'teams' ? `<label>Knocked-out players come back by ${sel('path', [['auto', 'The game decides'], ['fight', 'Fighting back'], ['offer', 'The Offer'], ['fallen', 'The Fallen']])}</label>` : ''}${S.mode === 'teams' ? '<small class="muted">With captains on, the draft replaces the teams below when you press Start.</small>' : ''}</div>`;
}
function twistMenu() {
  const dlg = openDialog('Play a twist now', `<div class="hmenu">${Object.entries(TWISTS).map(([k, t]) => `<button class="btn ghost sdmenu" data-tw="${k}" ${SD.can(k) ? '' : 'disabled'}>${ic(t.icon)}<span><b>${t.name}</b><small>${t.blurb}</small></span></button>`).join('')}</div>`);
  $$('[data-tw]', dlg).forEach(b => b.onclick = () => { dlg.remove(); SD.play(b.dataset.tw, () => { S.phase = 'board'; changed(); render(); }); });
}
function drawQR() {
  try { const qr = qrcode(0, 'M'); qr.addData(joinURL()); qr.make(); $('#qr').innerHTML = qr.createSvgTag({ cellSize: 6, margin: 0, scalable: true }); }
  catch { $('#qr').textContent = ''; }
}
function setMode(mode) {
  S.mode = mode;
  if (mode === 'teams') { makeTeams(S.nTeams); }
  else Object.values(S.players).forEach(p => delete p.team);
  changed(); renderLobby();
}
const freeNames = () => shuffle(TEAM_NAMES.filter(n => !S.teams?.some(t => t?.name === n)));
// deals other names from the pool; a name somebody typed stays
function dealNames() { const pool = freeNames(); S.teams.forEach(t => { if (TEAM_NAMES.includes(t.name) && pool.length) t.name = pool.shift(); }); changed(); renderPlayers(); }
function makeTeams(n) {
  S.nTeams = n; const pool = freeNames();
  S.teams = Array.from({ length: n }, (_, i) => S.teams[i] || { id: 't' + i, name: pool.shift(), color: TEAM_COLORS[i] });
  const ids = S.teams.map(t => t.id);
  const ps = shuffle(Object.values(S.players));
  ps.forEach((p, i) => { if (!ids.includes(p.team)) p.team = ids[i % n]; });
}
function renderPlayers() {
  const box = $('#players'); if (!box) return;
  const ps = Object.values(S.players);
  $('#pcount').textContent = ps.length;
  bigNote();
  const now = Date.now();
  const chip = p => `<div class="pchip ${now - (p.seen || 0) > 20000 ? 'away' : ''}" data-pid="${esc(p.id)}"><span class="av bdy">${buddy(p)}</span><span class="nm">${esc(p.name)}</span>${p.fact ? '<span class="fact-dot" title="Fun fact in"></span>' : ''}<button class="x" data-kick="${esc(p.id)}" aria-label="Remove ${esc(p.name)}">×</button></div>`;
  if (S.mode === 'teams') {
    $('#teamctl').innerHTML = `<label>Teams <select id="nteams">${[2, 3, 4, 5, 6].map(n => `<option ${n === S.nTeams ? 'selected' : ''}>${n}</option>`).join('')}</select></label>${drafting() ? '' : '<button class="btn small ghost" id="shuffleTeams">Shuffle teams</button>'}<button class="btn small ghost" id="newNames">${ic('shuffle')}New names</button>`;
    $('#newNames').onclick = dealNames;
    $('#nteams').onchange = e => { Object.values(S.players).forEach(p => delete p.team); makeTeams(+e.target.value); changed(); renderPlayers(); };
    if ($('#shuffleTeams')) $('#shuffleTeams').onclick = () => { Object.values(S.players).forEach(p => delete p.team); makeTeams(S.nTeams); changed(); renderPlayers(); };
    if (drafting()) box.innerHTML = `<div class="dteams">${S.teams.map(t => `<input class="tname" style="--tc:${t.color}" data-team="${t.id}" value="${esc(t.name)}" aria-label="Team name">`).join('')}</div><p class="muted dnote">No teams yet. The captains pick them after you press Start.</p><div class="dpool">${ps.map(chip).join('') || '<p class="muted waiting">Waiting for players…</p>'}</div>`;
    else box.innerHTML = `<div class="teamcols">${S.teams.map(t => `<div class="teamcol" style="--tc:${t.color}"><input class="tname" data-team="${t.id}" value="${esc(t.name)}" aria-label="Team name">
      ${ps.filter(p => p.team === t.id).map(chip).join('') || '<p class="muted">Waiting for players</p>'}</div>`).join('')}</div>`;
    $$('.tname').forEach(i => i.onchange = () => { const t = S.teams.find(t => t.id === i.dataset.team); t.name = i.value.trim().slice(0, NAME_MAX) || t.name; changed(); });
  } else {
    $('#teamctl').innerHTML = '';
    box.innerHTML = ps.length ? ps.map(chip).join('') : '<p class="muted waiting">Waiting for players…</p>';
  }
  $$('[data-kick]').forEach(b => b.onclick = () => RO.remove([b.dataset.kick]));
}
function renderLineupChips() {
  const box = $('#lineup'); if (!box) return;
  box.innerHTML = S.plan.map((r, i) => `<div class="lchip" data-i="${i}" style="--d:${i * 40}ms" title="Drag to reorder, tap to edit">${badge(r.type, 30)}<span>${esc(ROUNDS[r.type].name)}</span><small>${summary(r)}</small></div>`).join('');
  // drag the chips on the home screen to change the order; a plain tap opens the editor
  $$('.lchip', box).forEach(ch => ch.onpointerdown = e => {
    if (e.button > 0) return;
    const from = +ch.dataset.i, x0 = e.clientX, y0 = e.clientY; let dragging = false, ghost = null, dx = 0, dy = 0;
    const kids = () => $$('.lchip', box).filter(x => x !== ch);
    const move = ev => {
      if (!dragging) { if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 8) return; dragging = true; const r = ch.getBoundingClientRect(); dx = x0 - r.left; dy = y0 - r.top; ghost = ch.cloneNode(true); ghost.classList.add('lchip-ghost'); Object.assign(ghost.style, { width: r.width + 'px', left: r.left + 'px', top: r.top + 'px' }); document.body.append(ghost); ch.classList.add('lchip-hole'); }
      ev.preventDefault(); ghost.style.left = (ev.clientX - dx) + 'px'; ghost.style.top = (ev.clientY - dy) + 'px';
      const over = kids().find(x => { const r = x.getBoundingClientRect(); return ev.clientX > r.left && ev.clientX < r.right && ev.clientY > r.top && ev.clientY < r.bottom; });
      if (over) { const r = over.getBoundingClientRect(), after = ev.clientY > r.top + r.height / 2 || ev.clientX > r.left + r.width * .66; box.insertBefore(ch, after ? over.nextSibling : over); }
    };
    const noScroll = ev => { if (dragging) ev.preventDefault(); };
    const up = () => {
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); window.removeEventListener('touchmove', noScroll);
      if (!dragging) return lineupEditor();
      ghost.remove(); ch.classList.remove('lchip-hole');
      const to = $$('.lchip', box).indexOf(ch); if (to !== from) { const [it] = S.plan.splice(from, 1); S.plan.splice(to, 0, it); changed(); }
      renderLineupChips();
    };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up); window.addEventListener('touchmove', noScroll, { passive: false });
  });
}
function summary(r) {
  if (r.type === 'trivia') return `${r.n} Qs · ${r.src === 'online' ? 'online' : (r.cats?.length ? r.cats.length + ' categories' : 'all categories')} · ${r.level}`;
  if (r.type === 'pin') return `${r.n} · ${esc(r.cat || 'Anywhere')}`;
  if (r.type === 'pong') return r.one || S.mode !== 'teams' ? '1 on 1' : '2 on 2';
  if (ROUNDS[r.type].rounds) return `${+r.rounds || ROUNDS[r.type].rounds} rounds`;
  if (isArcade(r.type) || isLive(r.type)) return `${ROUNDS[r.type].dur} seconds`;
  if (['lock', 'groups', 'wheel', 'sudoku', 'trail', 'mini'].includes(r.type)) return `${r.n} puzzle${r.n > 1 ? 's' : ''}`;
  return `${r.n} ${r.type === 'buzz' ? 'prompts' : r.type === 'song' ? 'songs' : r.type === 'street' ? 'streets' : 'Qs'}`;
}

// lineup editor (dialog)
function newRound(t) { if (ROUNDS[t]?.rounds) return { type: t, n: 1, rounds: ROUNDS[t].rounds }; if (t === 'sudoku') return { type: t, n: 1, level: 'easy' }; if (t === 'target') return { type: t, n: 4, level: 'ladder' }; return t === 'trivia' ? { type: t, n: 8, cats: [], level: 'ladder', src: 'built' } : t === 'pin' ? { type: t, n: 5, cat: 'Landmarks' } : { type: t, n: ROUNDS[t].n }; }
// Groups with only the rounds that can be played; any round left out of every group lands in "More".
function roundCats() {
  const live = k => ROUNDS[k] && !ROUNDS[k].off, seen = new Set();
  const cats = ROUND_CATS.map(c => ({ ...c, types: c.types.filter(k => live(k) && !seen.has(k) && seen.add(k)) })).filter(c => c.types.length);
  const rest = Object.keys(ROUNDS).filter(k => live(k) && !seen.has(k));
  if (rest.length) cats.push({ key: 'more', name: 'More', icon: 'star', blurb: 'Other rounds.', types: rest });
  return cats;
}
function lineupEditor() {
  const dlg = openDialog('Tonight\'s lineup', `<div class="presets"><span>Start from:</span>
    <button class="btn small ghost" data-preset="big">Big team night (16+ people, about 1 hour)</button><button class="btn small ghost" data-preset="full">Full night (about 1 hour)</button><button class="btn small ghost" data-preset="quick">Quick (about 20 min)</button><button class="btn small ghost" data-preset="words">Word lovers</button><button class="btn small ghost" data-preset="puzzles">Puzzles</button><button class="btn small ghost" data-preset="arcade">Quick reflexes</button><button class="btn small ghost" data-preset="together">All at once</button><button class="btn small ghost" data-preset="guess">Guessing games</button><button class="btn small ghost" data-clear>Clear all</button></div>
    <h3 class="lhead">Tap a game to add it, tap again to remove it</h3>
    <div class="rpick" id="rpick"></div>
    <h3 class="lhead">Tonight, in order <small class="muted">Drag any row to reorder</small></h3>
    <div id="rows" class="rows"></div>`);
  const after = () => { changed(); renderLineupChips(); };
  const pick = () => {
    const cnt = {}; S.plan.forEach(r => cnt[r.type] = (cnt[r.type] || 0) + 1);
    const tile = k => { const v = ROUNDS[k]; return `<button class="rtile pic ${cnt[k] ? 'in' : ''}" data-add="${k}" aria-pressed="${!!cnt[k]}" title="${cnt[k] ? 'Tap to remove' : 'Tap to add'}">${thumb(k, v.name)}<b>${esc(v.name)}</b><small>${esc(v.blurb)}</small>${cnt[k] ? `<span class="rcount">${cnt[k] > 1 ? cnt[k] + '×' : ic('check')}</span>` : ''}</button>`; };
    $('#rpick', dlg).innerHTML = roundCats().map(c => `<section class="rcat"><div class="rcat-head"><span class="rcat-ic">${ic(c.icon)}</span><div><b>${esc(c.name)}</b><small>${esc(c.blurb)}</small></div></div><div class="rcar"><button class="rcar-btn prev" data-car="-1" aria-label="Scroll left">${ic('chevron-left')}</button><div class="rcat-tiles">${c.types.map(tile).join('')}</div><button class="rcar-btn next" data-car="1" aria-label="Scroll right">${ic('chevron-right')}</button></div></section>`).join('');
    // each group is a row of picture cards you can swipe, or step through with the arrows on a TV
    $$('[data-car]', dlg).forEach(b => b.onclick = () => { const row = b.parentElement.querySelector('.rcat-tiles'); row.scrollBy({ left: +b.dataset.car * row.clientWidth * .8, behavior: 'smooth' }); });
    // tap to add, tap again to take it out (the same game more than once: use "How many" instead)
    $$('[data-add]', dlg).forEach(b => b.onclick = () => {
      const k = b.dataset.add;
      if (S.plan.some(r => r.type === k)) { S.plan = S.plan.filter(r => r.type !== k); after(); draw(); return; }
      S.plan.push(newRound(k)); after(); draw();
      $('#rows', dlg).lastElementChild?.classList.add('flash'); // stay where they are, so they can keep picking
    });
  };
  const draw = () => {
    $('#rows', dlg).innerHTML = S.plan.map((r, i) => `<div class="lrow" data-i="${i}"><button class="grip" data-grip="${i}" aria-label="Drag to reorder">${ic('grip-vertical')}</button><span class="lnum">${i + 1}</span>${badge(r.type, 34)}<div class="lmain"><b>${esc(ROUNDS[r.type].name)}</b>${roundOpts(r, i)}</div>
      <label class="num">How many <input type="number" min="1" max="20" value="${r.n}" data-n="${i}"></label>
      <div class="lbtns"><button class="icon" data-up="${i}" aria-label="Move up">${ic('arrow-up')}</button><button class="icon" data-down="${i}" aria-label="Move down">${ic('arrow-down')}</button><button class="icon" data-del="${i}" aria-label="Remove">×</button></div></div>`).join('') || '<p class="muted">No rounds yet. Tap a game above.</p>';
    $$('[data-n]', dlg).forEach(x => x.onchange = () => { S.plan[+x.dataset.n].n = Math.max(1, Math.min(20, +x.value || 1)); after(); });
    $$('[data-up]', dlg).forEach(x => x.onclick = () => { const i = +x.dataset.up; if (i) [S.plan[i - 1], S.plan[i]] = [S.plan[i], S.plan[i - 1]]; after(); draw(); });
    $$('[data-down]', dlg).forEach(x => x.onclick = () => { const i = +x.dataset.down; if (i < S.plan.length - 1) [S.plan[i + 1], S.plan[i]] = [S.plan[i], S.plan[i + 1]]; after(); draw(); });
    $$('[data-del]', dlg).forEach(x => x.onclick = () => { S.plan.splice(+x.dataset.del, 1); after(); draw(); });
    $$('[data-opt]', dlg).forEach(x => x.onchange = () => { const [i, k] = x.dataset.opt.split(':'); const r = S.plan[+i];
      if (k === 'cats') r.cats = $$(`[data-opt="${i}:cats"]`, dlg).filter(c => c.checked).map(c => c.value);
      else if (k === 'ownOnly' || k === 'dashes') r[k] = x.checked; else r[k] = x.value; after(); if (k === 'src') draw(); });
    // mouse: drag a row from anywhere; touch: the grip, or press and hold anywhere on the row
    $$('.lrow', dlg).forEach(row => row.onpointerdown = e => {
      if (e.button > 0 || e.target.closest('input,select,label,.lbtns,.cats,.opts')) return;
      if (e.pointerType === 'mouse' || e.target.closest('[data-grip]')) return dragRow(e, row);
      const x0 = e.clientX, y0 = e.clientY; let t = setTimeout(() => { t = 0; cleanup(); navigator.vibrate?.(15); dragRow(e, row); }, 280);
      const mv = ev => { if (Math.hypot(ev.clientX - x0, ev.clientY - y0) > 8) { clearTimeout(t); cleanup(); } };
      const cleanup = () => { row.removeEventListener('pointermove', mv); row.removeEventListener('pointerup', cancel); row.removeEventListener('pointercancel', cancel); };
      const cancel = () => { clearTimeout(t); cleanup(); };
      row.addEventListener('pointermove', mv); row.addEventListener('pointerup', cancel); row.addEventListener('pointercancel', cancel);
    });
    pick();
  };
  // Drag and drop with mouse or touch: the row follows the pointer, a dashed gap shows where it will land.
  const dragRow = (e, row) => {
    e.preventDefault();
    const box = $('#rows', dlg), scroller = $('.sheet-body', dlg), from = +row.dataset.i, rect = row.getBoundingClientRect();
    const ph = document.createElement('div'); ph.className = 'lrow-ph'; ph.style.height = rect.height + 'px';
    row.classList.add('dragging'); Object.assign(row.style, { width: rect.width + 'px', left: rect.left + 'px', top: rect.top + 'px' });
    box.insertBefore(ph, row); document.body.append(row);
    const dy = e.clientY - rect.top; let raf = 0, lastY = e.clientY;
    const noScroll = ev => ev.preventDefault(); window.addEventListener('touchmove', noScroll, { passive: false });
    const move = ev => {
      lastY = ev.clientY; row.style.top = (ev.clientY - dy) + 'px';
      const before = [...box.children].filter(x => x !== ph).find(x => { const r = x.getBoundingClientRect(); return ev.clientY < r.top + r.height / 2; });
      if (before) { if (ph.nextSibling !== before) box.insertBefore(ph, before); } else if (box.lastElementChild !== ph) box.append(ph);
    };
    const edge = () => { const r = scroller.getBoundingClientRect(); if (lastY < r.top + 50) scroller.scrollTop -= 12; else if (lastY > r.bottom - 50) scroller.scrollTop += 12; raf = requestAnimationFrame(edge); };
    raf = requestAnimationFrame(edge);
    const up = () => {
      cancelAnimationFrame(raf); window.removeEventListener('touchmove', noScroll); window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
      const to = [...box.children].indexOf(ph);
      row.style.display = 'none'; document.body.removeChild(row); box.removeChild(ph);
      const [it] = S.plan.splice(from, 1); S.plan.splice(to, 0, it); after(); draw();
      $(`.lrow[data-i="${to}"]`, dlg)?.classList.add('flash');
    };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  };
  keyReady.then(() => { if (dlg.isConnected && S.plan.some(r => r.type === 'street')) draw(); });
  $$('[data-preset]', dlg).forEach(b => b.onclick = () => { S.plan = structuredClone(PRESETS[b.dataset.preset]); if (b.dataset.preset === 'big') (S.sdc ||= sdDefaults()).twists = 'every'; after(); draw(); });
  $('[data-clear]', dlg).onclick = () => { S.plan = []; after(); draw(); };
  draw();
}
function roundOpts(r, i) {
  if (r.type === 'trivia') {
    const lv = `<select data-opt="${i}:level" aria-label="Level">${[['ladder', 'Ladder: easy to hard'], ['mixed', 'Mixed'], ['easy', 'Easy'], ['medium', 'Medium'], ['hard', 'Hard']].map(([v, l]) => `<option value="${v}" ${r.level === v ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
    const src = `<select data-opt="${i}:src" aria-label="Source"><option value="built" ${r.src !== 'online' ? 'selected' : ''}>Built-in questions</option><option value="online" ${r.src === 'online' ? 'selected' : ''}>Online (Open Trivia DB)</option></select>`;
    const cats = r.src === 'online'
      ? `<select data-opt="${i}:ocat" aria-label="Online category"><option value="">Any category</option>${OPENTDB_CATS.map(([id, n]) => `<option value="${id}" ${String(r.ocat) === String(id) ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>`
      : `<div class="cats">${Object.keys(TRIVIA).map(c => `<label class="tick"><input type="checkbox" value="${esc(c)}" data-opt="${i}:cats" ${r.cats?.includes(c) ? 'checked' : ''}>${esc(c)}</label>`).join('')}<small class="muted">None ticked = all</small></div>`;
    return `<div class="opts">${src}${lv}</div>${cats}`;
  }
  if (r.type === 'pin') return `<div class="opts"><select data-opt="${i}:cat" aria-label="Pin category"><option value="">Anywhere (mix)</option>${Object.keys(PINS).map(c => `<option ${r.cat === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></div>`;
  const lv3 = ['emoji', 'gibberish'].includes(r.type) ? `<label>Level <select data-opt="${i}:level" aria-label="How hard">${[['ladder', 'Easy to hard'], ['mix', 'Mixed'], ['easy', 'Easy'], ['medium', 'Medium'], ['hard', 'Hard']].map(([k, v]) => `<option value="${k}" ${(r.level || 'ladder') === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>` : '';
  if (r.type === 'emoji') return `<div class="opts">${lv3}<select data-opt="${i}:cat" aria-label="Emoji topic"><option value="">All topics (mix)</option>${Object.keys(EMOJI).map(c => `<option ${r.cat === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></div>`;
  if (r.type === 'street') return `<small class="muted">${hasEnvKey() || localKey() ? 'Uses Google Street View.' : 'Uses open street photos.'} ${esc(ROUNDS.street.blurb)}</small>`;
  if (r.type === 'song') return `<div class="opts"><label>Music <select data-opt="${i}:kind" aria-label="Kind of music">${SONG_KINDS.map(([k, v]) => `<option value="${k}" ${(r.kind || 'mix') === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label><label>Mode <select data-opt="${i}:mode" aria-label="Easy or hard"><option value="easy" ${r.mode !== 'hard' ? 'selected' : ''}>Easy: pick from a list</option><option value="hard" ${r.mode === 'hard' ? 'selected' : ''}>Hard: type it, no list</option></select></label><label>Time between clips <select data-opt="${i}:gap">${[5, 10, 15, 20, 30].map(v => `<option value="${v}" ${(+r.gap || 10) === v ? 'selected' : ''}>${v} seconds</option>`).join('')}</select></label><label class="tick"><input type="checkbox" data-opt="${i}:ownOnly" ${r.ownOnly ? 'checked' : ''}>Only use our own songs</label></div>`;
  if (r.type === 'sudoku') return `<div class="opts"><select data-opt="${i}:level" aria-label="Sudoku size">${Object.entries(SUDOKU_LEVELS).map(([k, v]) => `<option value="${k}" ${(r.level || 'easy') === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select></div>`;
  if (r.type === 'target') return `<div class="opts"><select data-opt="${i}:level" aria-label="Difficulty">${[['ladder', 'Easy to hard'], ['easy', 'Easy'], ['medium', 'Medium'], ['hard', 'Hard']].map(([k, l]) => `<option value="${k}" ${(r.level || 'ladder') === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>`;
  if (r.type === 'pong') return S.mode !== 'teams' ? '<div class="opts"><small class="muted">1 on 1, a knockout: win and you move on, lose and you\'re out.</small></div>' : `<div class="opts"><label>Play <select data-opt="${i}:one" aria-label="How many on each side"><option value="">2 on 2</option><option value="1" ${r.one ? 'selected' : ''}>1 on 1</option></select></label><small class="muted">A knockout: lose and you're out.</small></div>`;
  if (ROUNDS[r.type].rounds) return `<div class="opts"><label>Play <select data-opt="${i}:rounds" aria-label="How many rounds">${[3, 5, 7, 10].map(v => `<option value="${v}" ${(+r.rounds || ROUNDS[r.type].rounds) === v ? 'selected' : ''}>${v} rounds</option>`).join('')}</select></label><small class="muted">The game ends after the last round, not on a clock.</small></div>`;
  if (r.type === 'race') return `<div class="opts"><label>Laps <select data-opt="${i}:laps" aria-label="How many laps">${[2, 3, 4].map(v => `<option value="${v}" ${(+r.laps || 2) === v ? 'selected' : ''}>${v} laps</option>`).join('')}</select></label></div>`;
  if (r.type === 'spell') return `<div class="opts"><label class="tick"><input type="checkbox" data-opt="${i}:dashes" ${r.dashes ? 'checked' : ''}>Show letter dashes (players see how many letters)</label></div>`;
  if (r.type === 'gibberish') return `<div class="opts">${lv3}<label class="tick"><input type="checkbox" data-opt="${i}:ownOnly" ${r.ownOnly ? 'checked' : ''}>Only use our own phrases</label></div>`;
  if (r.type === 'gibberish' || r.type === 'song') return `<div class="opts"><label class="tick"><input type="checkbox" data-opt="${i}:ownOnly" ${r.ownOnly ? 'checked' : ''}>Only use our own ${r.type === 'song' ? 'songs' : 'phrases'}</label></div>`;
  return `<small class="muted">${esc(ROUNDS[r.type].blurb)}</small>`;
}
function ownEditor() {
  const C = custom();
  const lines = (arr, f) => (arr || []).map(f).join('\n');
  const dlg = openDialog('Your own questions', `<p class="muted">One per line. Saved on this device. Use a | between parts.</p>
    <label class="field"><b>Gibberish</b> <small>nonsense | real phrase</small><textarea id="ownG" rows="5" placeholder="Hap Ee Nu Yeer | Happy New Year">${esc(lines(C.gibberish, x => x.join(' | ')))}</textarea></label>
    <label class="field"><b>Trivia</b> <small>question | right answer | wrong | wrong | wrong</small><textarea id="ownT" rows="5" placeholder="Where did we go on our first trip? | Banff | Paris | Rome | Cairo">${esc(lines(C.trivia, x => x.join(' | ')))}</textarea></label>
    <label class="field"><b>Emoji</b> <small>emojis | answer | hint</small><textarea id="ownE" rows="4" placeholder="🍕🍍 | Hawaiian pizza | Food">${esc(lines(C.emoji, x => [x[0], x[1], x[2] || ''].join(' | ')))}</textarea></label>
    <label class="field"><b>Songs</b> <small>title | artist | YouTube link (optional) | start second (optional). Extra accepted titles go after a slash: Tamally Maak / تملي معاك</small><textarea id="ownS" rows="4" placeholder="Tamally Maak / تملي معاك | Amr Diab | https://youtu.be/... | 30">${esc(lines(C.song, x => x.filter(Boolean).join(' | ')))}</textarea></label>
    <label class="field"><b>Buzz In prompts</b> <small>one prompt per line</small><textarea id="ownB" rows="3" placeholder="Name this family photo moment">${esc((C.buzz || []).join('\n'))}</textarea></label>
    <div class="row gap"><button class="btn" id="saveOwn">Save</button><button class="btn ghost" id="copyOwn">Copy all as text</button><span id="ownMsg" class="muted"></span></div>
    <div class="row gap"><button class="btn ghost" id="resetSeen">Let used questions come back</button><small class="muted">Questions already shown are skipped until every question in a round has been used, so games don't repeat.</small></div>`);
  const parse = (id, min) => $(id, dlg).value.split('\n').map(l => l.split('|').map(s => s.trim())).filter(p => p.length >= min && p.every((s, i) => i >= min || s));
  $('#saveOwn', dlg).onclick = () => {
    const next = { gibberish: parse('#ownG', 2).map(p => p.slice(0, 2)), trivia: parse('#ownT', 5).map(p => p.slice(0, 5)), emoji: parse('#ownE', 2).map(p => [p[0], p[1], p[2] || '']), buzz: $('#ownB', dlg).value.split('\n').map(s => s.trim()).filter(Boolean), song: parse('#ownS', 1).map(p => p.slice(0, 4)) };
    localStorage.setItem(CUSTOM_KEY, JSON.stringify(next));
    $('#ownMsg', dlg).textContent = `Saved ${next.gibberish.length} gibberish, ${next.trivia.length} trivia, ${next.emoji.length} emoji, ${next.song.length} songs, ${next.buzz.length} prompts.`;
  };
  $('#resetSeen', dlg).onclick = () => { resetUsed(); $('#ownMsg', dlg).textContent = 'Done. Every question can come up again.'; };
  $('#copyOwn', dlg).onclick = async () => { try { await navigator.clipboard.writeText(localStorage.getItem(CUSTOM_KEY) || '{}'); $('#ownMsg', dlg).textContent = 'Copied.'; } catch { $('#ownMsg', dlg).textContent = 'Copy is blocked here.'; } };
}
function openDialog(title, body) {
  $('.modal')?.remove();
  const m = document.createElement('div'); m.className = 'modal';
  m.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="sheet-head"><h2>${esc(title)}</h2><button class="icon close" aria-label="Close">×</button></div><div class="sheet-body">${body}</div></div>`;
  document.body.append(m);
  const close = () => { m.classList.add('out'); setTimeout(() => m.remove(), 180); if (S.phase === 'lobby') renderLobby(); };
  $('.close', m).onclick = close; m.onclick = e => { if (e.target === m) close(); };
  document.addEventListener('keydown', function k(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', k); } });
  return m;
}

let narrated = '';
watchVoice(st => { const el = $('#narrStatus'); if (el) el.textContent = st; });
const roundLine = t => `${ROUNDS[t].name}. ${HOW[t] || ''}`;
function pregenAll() { if (!S.narr) return; pregen(['Hello! I will be your narrator tonight.', S.game === 'night' ? GAME_HOW.night : GAME_HOW[S.game], ...(S.game === 'night' ? [...new Set(S.plan.map(r => r.type))].map(roundLine) : [])]); }
function narrateRound(force) {
  const r = S.round; if (!r?.how) return;
  const key = S.code + ':' + S.ri + ':' + r.type;
  if (!force && ((!S.narr && !abuOn()) || narrated === key)) return;
  const first = narrated === '' && S.ri === 0;
  narrated = key;
  const t = r.type, abu = force ? [] : first ? [abuLine('start'), abuLine('first')]
    : [abuLine(t === 'trivia' ? 'trivia' : t === 'spell' ? 'spell' : ['sudoku', 'mini', 'groups', 'wheel', 'lock', 'trail', 'target'].includes(t) ? 'puzzle' : t === 'rope' ? 'quick' : 'round')]; // his "quick" joke says to tap fast, which is only true for Pull the Rope
  speak([...abu, first && S.narr ? GAME_HOW.night : '', S.narr || force ? roundLine(t) : '']);
}
// the demo keeps playing while the intro screen redraws, so it is moved into each new screen, not restarted
let demoNode = null, demoKey = '', stopDemo = null;
function endDemo() { stopDemo?.(); stopDemo = null; demoNode = null; demoKey = ''; }
const teamNote = type => S.mode === 'teams' ? `<p class="tnote">${ic('users-round')}<span>${esc(teamRule(type, S.lockBy, S.soft))}</span></p>` : '';
function renderIntro() {
  const r = S.round, like = LIKE[r.type], hasDemo = !!like; roadStart(S, standings());
  if (!hasDemo) endDemo();
  app.innerHTML = shell(hasDemo ? `<main class="intro intro2"><div class="i2-demo" id="demo"></div><div class="i2-text">
    <div class="i2-head">${badge(r.type, 56)}<div><p class="kicker">Round ${r.n} of ${r.of}</p><h1 class="mega">${esc(r.name)}</h1></div></div>
    <p class="i2-like">${esc(like)}</p>
    ${HOWTO[r.type] ? howHTML(r.type, true, S.soft) : ''}${teamNote(r.type)}
    <div class="row gap"><button class="btn big" data-next id="go" ${S.qs.length ? '' : 'disabled'}>${S.qs.length ? "Let's go" : 'Getting questions…'}</button>${canSpeak() && r.how ? `<button class="btn ghost" id="explain">${ic('volume-2')}${S.narr ? 'Explain again' : 'Explain out loud'}</button>` : ''}</div>
  </div></main>` : `<main class="intro"><div class="intro-badge">${badge(r.type, 160)}</div>
    <p class="kicker">Round ${r.n} of ${r.of}</p><h1 class="mega">${esc(r.name)}</h1><p class="lede">${esc(r.blurb)}</p>
    ${HOWTO[r.type] ? howHTML(r.type, false, S.soft) : r.how ? `<p class="howto"><b>How to play:</b> ${esc(r.how)}</p>` : ''}${teamNote(r.type)}
    <div class="row gap center"><button class="btn big" data-next id="go" ${S.qs.length ? '' : 'disabled'}>${S.qs.length ? "Let's go" : 'Getting questions…'}</button>${canSpeak() && r.how ? `<button class="btn ghost" id="explain">${ic('volume-2')}${S.narr ? 'Explain again' : 'Explain out loud'}</button>` : ''}</div></main>`, 'tint-' + r.type);
  if (hasDemo) {
    const key = S.code + ':' + S.ri + ':' + r.type, slot = $('#demo');
    if (demoKey === key && demoNode) slot.replaceWith(demoNode);
    else { endDemo(); demoKey = key; demoNode = slot; stopDemo = (EXAMPLES[r.type] ? mountExample : mountDemo)(r.type, slot); }
  }
  $('#go').onclick = () => S.qs.length && nextQ();
  $('#explain') && ($('#explain').onclick = () => narrateRound(true));
  narrateRound(false);
}

function timerHTML(dur) { return dur ? `<div class="timer" aria-label="Time left"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" class="tr-bg"/><circle cx="60" cy="60" r="52" class="tr-fg" id="tring"/></svg><span id="tnum" class="${dur >= 60 ? 'long' : ''}">${dur}</span></div>` : ''; }
function runTimer() {
  const dur = S.q?.dur; if (!dur) return;
  const ring = $('#tring'), num = $('#tnum'), C = 2 * Math.PI * 52; let lastSec = -1;
  ring.style.strokeDasharray = C;
  const tick = () => {
    if (S.phase !== 'q') return;
    const left = Math.max(0, S.qStart + dur * 1000 - Date.now()), sec = Math.ceil(left / 1000);
    ring.style.strokeDashoffset = C * (1 - left / (dur * 1000));
    if (sec !== lastSec && abuOn() && abuQ !== S.qStart && !QUIET.has(S.q.type) && !isArcade(S.q.type) && !isLive(S.q.type)) {
      if ((dur >= 20 && sec === 10) || (dur >= 90 && sec === Math.round(dur / 2))) { abuQ = S.qStart; const m = sec === 10 ? abuLine('hurry', .5) : abuLine('slow', .5); if (m) speak(m); }
    }
    if (sec !== lastSec) { num.textContent = sec >= 60 ? `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}` : sec; lastSec = sec; if (sec <= 5 && sec > 0) { fx.sound('tick'); num.parentElement.classList.add('hurry'); } }
    if (S.q.stages && S.q.type !== 'song') { const st = Math.min(S.q.stages - 1, Math.floor((dur * 1000 - left) / (dur * 1000 / S.q.stages))); if (st > S.q.stage) setStage(st); }
    if (left <= 0) { timeRanOut = true; return doReveal(); }
    timerRAF = requestAnimationFrame(tick);
  };
  tick();
}
function setStage(n) {
  const Q = S.qs[S.qi], t = S.q.type; if (!S.q.stages || n >= S.q.stages || S.phase !== 'q') return;
  S.q.stage = n;
  if (t === 'clues') S.q.shown = Q.clues.slice(0, n + 1);
  if (t === 'culture') S.q.shown = Q.hints.slice(0, n + 1);
  push(); pushSecret(); fx.sound('tick2');
  const box = $('#stagebox'); if (box) box.innerHTML = stageHTML();
}
function stageHTML() {
  const q = S.q;
  if (q.type === 'song') return `<div class="clips">${SONG_CLIPS.map((c, i) => `<span class="${i < q.stage ? 'past' : i === q.stage ? 'now' : ''}"><b>${c}s</b><small>${STAGE_PTS[i]}</small></span>`).join('')}</div>`;
  return `<ol class="hints">${q.shown.map((h, i) => `<li class="${i === q.shown.length - 1 ? 'new' : ''}"><span>${i + 1}</span>${esc(h)}</li>`).join('')}${Array.from({ length: q.stages - q.shown.length }, () => '<li class="locked"><span></span>…</li>').join('')}</ol>`;
}
function statusHTML() { return `<div class="status" id="status"></div>`; }
const seenIn = new Set(); let inFor = 0; // whose answers have already hopped in for this question
function renderStatus() {
  const box = $('#status'); if (!box || S.phase !== 'q') return;
  const t = S.q.type, ps = Object.values(S.players);
  if (['lock', 'groups', 'wheel', 'sudoku', 'trail', 'mini'].includes(t)) {
    const key = S.q.tb ? unhide(S.q.k) : null, list = S.q.tb ? S.teams.filter(t => S.tb[t.id]) : ps;
    box.innerHTML = `<div class="live-grid ${S.q.tb ? 'teams' : ''}">${list.map(p => { const T = key && S.tb[p.id], g = T ? tbProgress(T, t, S.q, key) : S.ans[p.id]?.a || S.prog[p.id] || {}; const done = T ? !!T.done : !!S.ans[p.id];
      let viz = '';
      if (t === 'lock') viz = `<div class="mini-rows">${(g.rows || []).map(r => `<div>${[...r].map(c => `<i class="m-${c}"></i>`).join('')}</div>`).join('')}</div>`;
      if (t === 'groups') viz = `<div class="mini-groups">${[0, 1, 2, 3].map(i => `<i class="${i < (g.found || 0) ? 'on g' + i : ''}"></i>`).join('')}<span>${'✕'.repeat(g.mistakes || 0)}</span></div>`;
      if (t === 'wheel') viz = `<div class="mini-count"><b>${(g.words || []).length}</b> words</div>`;
      if (t === 'trail') viz = `<div class="mini-count"><b>${g.found || 0}</b> of ${S.q.nw}${g.span ? ` ${ic('star')}` : ''}</div>`;
      if (t === 'mini') { const of = S.q.shape.join('').replace(/#/g, '').length, f = done && g.solved ? of : (g.filled || 0); viz = `<div class="mini-bar"><i style="width:${Math.round(100 * f / of)}%"></i></div><span class="mini-slips">${g.checks ? `${g.checks} check${g.checks > 1 ? 's' : ''}` : ''}</span>`; }
      if (t === 'sudoku') { const of = [...S.q.puz].filter(c => c === '0').length, f = done && g.solved ? of : (g.filled || 0); viz = `<div class="mini-bar"><i style="width:${Math.round(100 * f / of)}%"></i></div><span class="mini-slips">${g.mistakes ? `${g.mistakes} slip${g.mistakes > 1 ? 's' : ''}` : ''}</span>`; }
      if (T) return `<div class="live tb ${done ? 'done' : ''}" style="--tc:${p.color}"><span class="nm">${esc(p.name)}</span>${viz}<span class="tbhands">${ps.filter(x => x.team === p.id && T.did[x.id]).map(x => buddy(x, done ? 'happy' : '')).join('')}</span></div>`;
      return `<div class="live ${done ? 'done' : ''}"><span class="av">${avi(p.av)}</span><span class="nm">${esc(p.name)}</span>${viz}</div>`; }).join('')}</div>`;
    return;
  }
  if (isLive(t)) { const T = S.q.turns, next = T?.[S.qi + 1]; box.innerHTML = `<div class="answered"><b>${T ? T[S.qi].length : ps.length}</b> playing on their phones${next ? ` · Up next: ${esc(next.map(id => S.players[id]?.name).filter(Boolean).join(', '))}` : ''}</div>`; return; }
  if (isArcade(t)) {
    const lower = ARCADE[t].lower, rows = ps.map(p => ({ p, g: S.prog[p.id] || {} })).sort((a, b) => (a.g.best == null) - (b.g.best == null) || (lower ? a.g.best - b.g.best : b.g.best - a.g.best));
    const top = Math.max(1, ...rows.map(r => r.g.best || 0));
    const html = `<div class="arcboard">${rows.map(({ p, g }, i) => `<div class="arcrow ${g.best != null ? '' : 'idle'}"><span class="rk">${g.best != null ? i + 1 : ''}</span><span class="av">${avi(p.av)}</span><span class="nm">${esc(p.name)}</span><span class="abar"><i style="width:${g.best != null ? Math.round(100 * (lower ? Math.min(1, 250 / Math.max(1, g.best)) : g.best / top)) : 0}%"></i></span><b>${g.best != null ? fmt(g.best) : '—'}</b>${g.live ? `<em>${ic('activity')}</em>` : '<em></em>'}</div>`).join('')}</div>`;
    const ab = $('#arcboard'); if (ab) ab.innerHTML = html;
    const still = S.q.over ? rows.filter(r => r.g.live && Date.now() - (r.g.at || 0) < 6000).map(r => r.p.name) : [];
    box.innerHTML = S.q.over ? `<div class="answered">${still.length ? `Time's up. Waiting for ${esc(still.slice(0, 4).join(', '))}${still.length > 4 ? ' and others' : ''} to finish their last run` : "Time's up"}</div>` : `<div class="answered"><b>${rows.filter(r => r.g.best != null).length}</b> of ${ps.length} have a score</div>`;
    return;
  }
  if (S.q.hud) { // who has locked, never what they picked
    box.innerHTML = `<div class="hudrow">${S.teams.filter(t => ps.some(p => p.team === t.id)).map(t => { const L = S.tl[t.id], mem = ps.filter(p => p.team === t.id && !p.out);
      return `<div class="hudt ${L ? 'in' : ''}" style="--tc:${t.color}"><b>${esc(t.name)}</b><small>${bluffing(t.id) ? 'Bluffing' : L ? `${ic('lock')}Locked in ${(L.ms / 1000).toFixed(1)} s` : mem.some(p => S.ans[p.id]?.lk != null) ? `${mem.filter(p => S.ans[p.id]?.lk != null).length} of ${mem.length} locked in` : `${mem.filter(p => S.ans[p.id]).length} of ${mem.length} picked`}</small></div>`; }).join('')}</div>`;
    return;
  }
  const n = Object.keys(S.ans).length, of = ps.filter(p => !(t === 'whos' && p.id === S.q.author)).length;
  box.innerHTML = `<div class="answered"><b>${n}</b> of ${of} ${t === 'clues' || t === 'song' ? 'got it' : 'answered'}</div><div class="avrow">${ps.map(p => `<span class="avdot ${S.ans[p.id] ? 'in' : ''} ${S.ans[p.id] && !seenIn.has(p.id) ? 'new' : ''}" title="${esc(p.name)}">${buddy(p, S.ans[p.id] ? 'happy' : '')}<small>${esc(p.name)}</small></span>`).join('')}</div>`;
  if (inFor !== S.qStart) { inFor = S.qStart; seenIn.clear(); } let k = 0; for (const id of Object.keys(S.ans)) if (!seenIn.has(id)) { seenIn.add(id); if (k++ < 1) fx.blip(seenIn.size); }
}

function renderQ() {
  const q = S.q, t = q.type;
  let body = '';
  const head = `<div class="qhead"><span class="qnum">${['lock', 'groups', 'wheel', 'sudoku', 'trail', 'mini'].includes(t) ? 'Puzzle' : t === 'target' ? 'Target' : isArcade(t) || isLive(t) ? 'Game' : 'Question'} ${q.i + 1} of ${q.of}</span>${q.cat ? `<span class="tag">${esc(q.cat)}</span>` : ''}${q.level ? `<span class="tag lvl-${q.level}">${esc(q.level)}</span>` : ''}</div>`;
  if (t === 'trivia') body = `<h1 class="qtext">${esc(q.text)}</h1><div class="choices">${q.choices.map((c, i) => `<div class="choice c${i}"><span class="shape s${i}"></span>${esc(c)}</div>`).join('')}</div>`;
  if (t === 'hilo') body = `<p class="kicker hl-topic">${esc(q.topic)}</p><h1 class="qtext hl-q">${esc(q.prompt)}</h1>${hiloCards(q)}`;
  if (t === 'ballpark') body = `<h1 class="qtext">${esc(q.text)}</h1>${q.unit ? `<p class="lede">${esc(q.unit)}</p>` : ''}`;
  if (t === 'pin') body = `<h1 class="qtext">${esc(q.clue)}</h1><div class="mapbox">${mapSVG()}</div>`;
  if (t === 'emoji') body = `<div class="emoji-big">${esc(q.emo)}</div>${q.hint ? `<p class="lede">${esc(q.hint[0].toUpperCase() + q.hint.slice(1))}</p>` : ''}`;
  if (t === 'gibberish') body = `<p class="kicker">Say it out loud</p><h1 class="gib">${esc(q.gib)}</h1>`;
  if (t === 'lock') body = `<h1 class="qtext">Secret 5-letter word</h1>`;
  if (t === 'spell') body = `<p class="kicker">Spelling Bee · word ${q.i + 1} of ${q.of}</p><button class="sb-hear" id="sbHear" aria-label="Hear the word">${ic('volume-2')}</button><h1 class="qtext">Spell the word</h1><p class="lede">Spell it on your phone</p>${q.len ? `<div class="sb-slots" aria-label="${q.len} letters">${'<i></i>'.repeat(q.len)}</div>` : ''}<div class="row gap center"><button class="btn ghost" id="sbDef">${ic('info')}Definition</button><button class="btn ghost" id="sbSent">${ic('message-circle')}Sentence</button></div><p class="sb-hint" id="sbHint"></p>`;
  if (isLive(t)) body = `<canvas id="livecv" class="livecv" aria-label="${esc(LIVE[t].name)}"></canvas>`;
  if (isArcade(t)) body = `<p class="kicker">Play on your phone · best run counts</p><h1 class="qtext small">${esc(ARCADE[t].name)}</h1><p class="lede">${esc(ARCADE[t].how)}</p><div id="arcboard"></div>`;
  if (t === 'trail') body = `<p class="kicker">Theme</p><h1 class="qtext small">${esc(q.clue)}</h1><p class="lede">Trace touching letters on your phone. Every letter belongs to one word, and one longer word names the theme.</p>${trailGrid(q.grid)}`;
  if (t === 'mini') body = `<div class="mx-tv">${miniGrid(q.shape)}${miniClues(q)}</div>`;
  if (t === 'sudoku') body = `<h1 class="qtext small">Fill every empty square</h1><p class="lede">Each number once in every row, column and box. Solve it on your phone.</p>${sudokuGrid(q.n, q.puz)}`;
  if (t === 'target') body = `<p class="kicker">Make this number</p><p class="tg-target">${q.target}</p><div class="tg-nums">${q.nums.map(v => `<span>${v}</span>`).join('')}</div><p class="lede">Add, subtract, multiply or divide on your phone. Each number once. Closest wins points, exact wins the most.</p>`;
  if (t === 'groups') body = `<h1 class="qtext">Find the four groups</h1><div class="wordwall">${q.words.map(w => `<span>${esc(w)}</span>`).join('')}</div>`;
  if (t === 'wheel') body = `<h1 class="qtext">Make words with these letters</h1>${hexHTML(q.l, q.c)}`;
  if (t === 'whos') body = q.kind === 'tt' ? `<p class="kicker">Two truths and a lie: ${esc(q.name)}</p><h1 class="qtext small">Which one is the lie?</h1><ol class="tt-list">${q.opts.map(o => `<li>${esc(o)}</li>`).join('')}</ol>`
    : q.kind === 'profile' ? `<p class="kicker">Who in this room is this?</p><ul class="whos-lines">${q.lines.map(l => `<li>${esc(l)}</li>`).join('')}</ul>`
    : `<p class="kicker">Who wrote this?</p><blockquote class="fact">“${esc(q.fact)}”</blockquote>`;
  if (t === 'clues') body = `<p class="kicker">What am I?</p><div id="stagebox" class="stagebox">${stageHTML()}</div>`;
  if (t === 'culture') body = `<p class="kicker">Which country is this?</p><div class="twocol"><div id="stagebox" class="stagebox">${stageHTML()}</div><div class="mapbox small">${mapSVG()}</div></div>`;
  if (t === 'street') body = `<figure class="photo walkfig"><div id="tvwalk" class="tvwalk"></div><figcaption><b>Walk around on your phone.</b> Where in the world is this? Closer pins score more, and the closest three get a bonus.</figcaption></figure>`;
  if (t === 'song') {
    const Q = S.qs[S.qi];
    body = `<div class="vinyl ${songPlaying ? 'spin' : ''}" id="vinyl"><div class="label"></div></div><p class="kicker">Song ${q.i + 1} of ${q.of}</p><div id="stagebox" class="stagebox">${stageHTML()}</div>
      <div class="row gap center" id="songbtns">${songBtns()}</div><p class="lede songnote" id="songnote"></p>
      ${Q.prev && !Q.yt ? '<p class="muted small">Song previews courtesy of Apple Music.</p>' : Q.yt ? '<div id="ytwrap" class="ytwrap"><div id="yt"></div><div class="ytcover">Listening…</div></div>' : `<p class="muted">No link for this song. Use the host remote, or peek, then play ${SONG_CLIPS[q.stage]} seconds from your music app.</p>`}`;
  }
  if (t === 'buzz') {
    const w = S.buzz?.winner && S.players[S.buzz.winner];
    body = `<h1 class="qtext">${esc(q.prompt)}</h1>${w ? `<div class="buzzed"><span class="av huge">${avi(w.av)}</span><h2>${esc(w.name)} buzzed!</h2><div class="row gap center"><button class="btn big good" id="bOk">Correct</button><button class="btn big bad" id="bNo">Wrong</button></div></div>`
      : `<div class="buzz-wait"><div class="buzz-ring"></div><p class="lede">${ic('bell', 'big')}</p>${S.buzz?.out?.length ? `<p class="muted">Out this time: ${S.buzz.out.map(id => esc(S.players[id]?.name)).join(', ')}</p>` : ''}</div>`}`;
  }
  const ctrls = t === 'buzz' ? `<button class="btn ghost" id="skip">Skip</button>` : `<button class="btn ghost" id="revealNow" data-next>${isLive(t) || isArcade(t) ? "Finish now" : "Reveal now"}</button>`;
  app.innerHTML = shell(`<main class="qstage">${head}<div class="qbody">${body}</div><footer class="qfoot">${t === 'buzz' ? '<div></div>' : statusHTML()}${timerHTML(q.dur)}<div class="ctrls">${ctrls}</div></footer></main>`, 'tint-' + t);
  $('#revealNow') && ($('#revealNow').onclick = doReveal);
  if (t === 'spell') wireSpell(q);
  $('#skip') && ($('#skip').onclick = () => { S.reveal = { text: 'Skipped', res: {} }; S.phase = 'reveal'; changed(); render(); });
  $('#bOk') && ($('#bOk').onclick = () => judgeBuzz(true));
  if (t === 'song') wireSong();
  if (t === 'street') { if (q.g) { const p = mountGSV($('#tvwalk'), q, { tv: true }); tvWalk = { destroy: () => p.then(x => x?.destroy()) }; } else tvWalk = mountWalk($('#tvwalk'), q, { auto: true }); }
  $('#bNo') && ($('#bNo').onclick = () => judgeBuzz(false));
  if (t === 'pong' && LV._g?.type === 'pong' && LV._g.count > 1) { const L = LV._g.lad; showLadder({ L, next: L.rounds[0].find(e => e.b) }); }
  renderStatus(); runTimer();
}
function hexHTML(l, c) {
  const pos = [[50, 14], [82, 32], [82, 68], [50, 86], [18, 68], [18, 32]];
  return `<div class="hexes">${[...l].map((ch, i) => `<span style="left:${pos[i][0]}%;top:${pos[i][1]}%">${esc(ch.toUpperCase())}</span>`).join('')}<span class="mid" style="left:50%;top:50%">${esc(c.toUpperCase())}</span></div>`;
}
const px = (lat, lon) => [(lon + 180) / 360 * MAP.W, (MAP.LAT0 - lat) / (MAP.LAT0 - MAP.LAT1) * MAP.H];
function mapSVG(inner = '') { return `<svg class="worldmap" viewBox="0 0 ${MAP.W} ${MAP.H}" preserveAspectRatio="xMidYMid meet"><rect width="${MAP.W}" height="${MAP.H}" class="sea"/><path d="${MAP.d}" class="land"/>${inner}</svg>`; }

// a character always comes with its name
const named = (p, mood = '') => p ? `<span class="cn">${buddy(p, mood)}<small>${esc(p.name)}</small></span>` : '';
const revAgo = () => Math.min(9000, Date.now() - revStart); // a redraw after the reveal has played must not play it again
function renderReveal() {
  const q = S.q, t = q.type, R = S.reveal, ps = Object.values(S.players);
  let body = '';
  if (t === 'trivia') body = `<h1 class="qtext small">${esc(q.text)}</h1><div class="choices">${q.choices.map((c, i) => `<div class="choice c${i} ${i === R.correct ? 'right' : 'dim'}" style="--k:${(i > R.correct ? i - 1 : i) * 260 + 250 - revAgo()}ms"><span class="shape s${i}"></span>${esc(c)}<span class="pickers">${Object.keys(S.ans).filter(id => S.ans[id].a === i && S.players[id]).slice(0, 5).map(id => buddy(S.players[id], i === R.correct ? 'happy' : 'sad')).join('')}</span><span class="cnt">${Object.values(S.ans).filter(a => a.a === i).length || ''}</span></div>`).join('')}</div>`;
  else if (t === 'hilo') body = `<h1 class="qtext small hl-q">${esc(q.prompt)}</h1>${hiloCards(q, R)}`;
  else if (t === 'pin' || t === 'street' || t === 'culture') {
    const [tx, ty] = px(R.truth.lat, R.truth.lon);
    const near = [...(R.pins || [])].sort((a, b) => a.d - b.d), nameIt = new Set(near.length > 8 ? [near[0], near[1], near[near.length - 1]].map(p => p.pid) : near.map(p => p.pid));
    const pins = (R.pins || []).map(p => { const [x, y] = px(p.lat, p.lon); const pl = S.players[p.pid], tag = nameIt.has(p.pid) ? `<text class="nmz" x="13" y="6">${esc(pl?.name || '')}</text>` : ''; return `<line x1="${x}" y1="${y}" x2="${tx}" y2="${ty}" class="pinline"/><g class="ppin" transform="translate(${x},${y})"><circle r="9"/><text y="4" text-anchor="middle">${avi(pl?.av || '')}</text>${tag}</g>`; }).join('');
    const SQ = S.qs[S.qi];
    body = `${t === 'street' ? (q.g ? '' : `<img class="thumb" src="${esc(q.sd)}" alt="" referrerpolicy="no-referrer"><p class="muted small">Street view: ${esc(SQ?.credit || '')}</p>`) : `<h1 class="qtext small">${esc(q.clue || 'Which country?')}</h1>`}<div class="mapbox">${mapSVG(pins + `<g class="truth" transform="translate(${tx},${ty})"><circle r="14" class="pulse"/><circle r="7"/></g>`)}</div><p class="answer-line">${esc(R.text)}</p>${t === 'street' && R.rank?.length ? streetBoard(R.rank) : ''}`;
  } else if (t === 'groups') body = `<h1 class="qtext small">The four groups</h1><div class="gsolved">${R.groups.map((g, i) => `<div class="gband g${i}"><b>${esc(g[0])}</b><span>${g.slice(1).map(esc).join(', ')}</span></div>`).join('')}</div>`;
  else if (t === 'wheel') body = `<h1 class="qtext small">Letter Wheel</h1>${hexHTML(q.l, q.c)}<p class="answer-line">Words using every letter: ${R.top.map(w => esc(w.toUpperCase())).join(', ')}</p>`;
  else if (t === 'clues' || t === 'song') body = `<p class="kicker">${t === 'song' ? 'The song was' : 'The answer was'}</p><p class="answer-big">${esc(R.text)}</p>${t === 'song' && S.qs[S.qi]?.prev ? `<div class="songreveal">${S.qs[S.qi].art ? `<img src="${esc(S.qs[S.qi].art)}" alt="">` : ''}<a href="${esc(S.qs[S.qi].link)}" target="_blank" rel="noopener">Listen on Apple Music</a></div>` : t === 'song' && S.qs[S.qi]?.yt ? '<p class="muted">Playing the full chorus is up to you!</p>' : ''}`;
  else if (t === 'spell') body = `<p class="kicker">The word was</p><p class="answer-big sb-ans">${[...R.text].map((ch, i) => `<span style="--d:${i * 70}ms">${esc(ch)}</span>`).join('')}</p><p class="lede">${esc(S.qs[S.qi]?.def || '')}</p>${spellTries(R)}`;
  else if (t === 'pong' && LV._g?.lad) body = ladderHTML(LV._g.lad, ladderWho());
  else if (t === 'bumper' && LV._g?.kolog?.length) { const by = {}; LV._g.kolog.forEach(([a, b]) => ((by[a] ||= {})[b] = (by[a][b] || 0) + 1)); const who = (id, m, n) => `<span class="${m === 'sad' ? 'gone' : ''}">${buddy(S.players[id], m)}${esc(S.players[id]?.name || '')}${n > 1 ? ` ×${n}` : ''}</span>`;
    body = `<p class="kicker">${esc(LIVE[t].name)}</p><h1 class="qtext small">Who knocked off whom</h1><div class="koboard">${Object.entries(by).sort((a, b) => Object.keys(b[1]).length - Object.keys(a[1]).length).slice(0, 8).map(([a, l]) => `<div>${who(a, 'happy')}${ic('chevron-right')}${Object.entries(l).slice(0, 4).map(([b, n]) => who(b, 'sad', n)).join('')}</div>`).join('')}</div>`; }
  else if (isArcade(t) || isLive(t)) body = `<p class="kicker">${esc((ARCADE[t] || LIVE[t]).name)}</p><h1 class="qtext">Final scores</h1>`;
  else if (t === 'trail') { const ws = S.qs[S.qi]?.words || []; body = `<p class="kicker">${esc(q.clue)}</p>${trailGrid(q.grid, ws)}<p class="tr-list">${ws.map(w => `<b class="${w[2] ? 'sp' : ''}">${esc(w[0])}</b>`).join('')}</p>`; }
  else if (t === 'mini') body = `<p class="kicker">The solved crossword</p><div class="mx-tv">${miniGrid(q.shape, unhide(q.k))}${miniClues(q)}</div>`;
  else if (t === 'sudoku') body = `<p class="kicker">The solved grid</p>${sudokuGrid(q.n, q.puz, unhide(q.k))}`;
  else if (t === 'target') body = `<p class="kicker">The target was</p><p class="tg-target">${esc(R.text)}</p><p class="muted">One way to get there</p><ol class="tg-steps">${(S.qs[S.qi]?.steps || []).map(s => `<li>${esc(s)}</li>`).join('')}</ol>`;
  else if (t === 'emoji') body = `<div class="emoji-big small">${esc(q.emo)}</div><p class="answer-big">${esc(R.text)}</p>`;
  else if (t === 'gibberish') body = `<p class="gib small">${esc(q.gib)}</p><p class="answer-big">${esc(R.text)}</p>`;
  else if (t === 'whos') { const a = S.players[q.author];
    body = q.kind === 'tt' ? `<p class="kicker">${esc(q.name)}'s lie was</p><ol class="tt-list">${q.opts.map(o => `<li class="${o === R.text ? 'lie' : 'true'}">${esc(o)}</li>`).join('')}</ol>`
      : `${q.kind === 'profile' ? `<ul class="whos-lines small">${q.lines.map(l => `<li>${esc(l)}</li>`).join('')}</ul>` : `<blockquote class="fact small">“${esc(q.fact)}”</blockquote>`}<div class="author"><span class="av huge">${avi(a?.av || '')}</span><p class="answer-big">${esc(R.text)}</p></div>`; }
  else if (t === 'lock') body = `<p class="kicker">The secret word</p><p class="answer-big">${esc(R.text)}</p><div class="grids">${Object.entries(R.teamGrids || {}).filter(([, rows]) => rows.length).map(([t, rows]) => `<div class="pgrid tbg" style="--tc:${S.teams.find(x => x.id === t)?.color}"><b>${esc(S.teams.find(x => x.id === t)?.name || '')}</b>${rows.map(([w, id, pat]) => `<div class="tbrow">${[...w].map((ch, i) => `<i class="m-${pat[i]}">${ch.toUpperCase()}</i>`).join('')}<small>${esc(S.players[id]?.name || '')}</small></div>`).join('')}</div>`).join('')}${Object.entries(R.grids || {}).map(([pid, rows]) => `<div class="pgrid"><div class="mini-rows big">${rows.map(r => `<div>${[...r].map(c => `<i class="m-${c}"></i>`).join('')}</div>`).join('')}</div><span>${avi(S.players[pid]?.av || '')} ${esc(S.players[pid]?.name || '')}</span></div>`).join('')}</div>`;
  else body = `<p class="answer-big">${esc(R.text)}</p>`;
  if (t === 'ballpark') body = `<h1 class="qtext small">${esc(q.text)}</h1><p class="answer-big">${esc(R.text)}</p>`;
  if (CHOICE.includes(t) && !q.alts) body = choiceReveal(q, R);
  const rows = ps.map(p => ({ p, r: R.res[p.id] })).filter(x => x.r).sort((a, b) => b.r.pts - a.r.pts).slice(0, 24);
  const manual = ['emoji', 'gibberish'].includes(t), onMap = ['pin', 'street', 'culture'].includes(t) || S.mode === 'teams' && CHOICE.includes(t); // a map, or a choice question with every team's picks, needs the room, so the worst guess goes at the bottom
  const lad = t === 'pong' && !!LV._g?.lad, list = lad ? ladderPoints(R) : S.mode === 'teams' && R.tg ? teamResults(R, manual) : rows.length ? `<div class="results ${crowdedRoom(R) ? 'two' : ''} ${rows.length > 14 ? 'many' : ''}">${rows.map(({ p, r }, i) => `<div class="res ${r.ok ? 'ok' : 'no'}" style="--d:${i * 45}ms"><span class="av bdy">${buddy(p, r.ok ? 'happy' : 'sad')}${stamp(r)}</span><span class="nm">${esc(p.name)}</span><span class="tx">${esc(r.txt || '')}${r.best ? ' · closest!' : ''}</span>${ptsTag(r.pts)}${manual ? `<button class="icon flip" data-flip="${esc(p.id)}" aria-label="Change ${esc(p.name)}'s mark">${ic(r.ok ? 'x' : 'check')}</button>` : ''}</div>`).join('')}</div>` : '<p class="muted center">No answers this time.</p>';
  app.innerHTML = shell(`<main class="qstage reveal ${['trivia', 'hilo'].includes(t) ? 'staged' : ''}" style="--rv:${(['trivia', 'hilo'].includes(t) ? REV_MS : 0) - revAgo()}ms"><div class="qhead"><span class="qnum">${isArcade(t) || isLive(t) ? 'Results' : 'Answer'}</span></div><div class="revgrid ${lad ? 'withladder' : crowdedRoom(R) && !CHOICE.includes(t) && !q.alts ? 'wide' : ''}"><div class="qbody">${body}${onMap ? '' : deadHTML(R)}</div>${list}</div>
    <footer class="qfoot"><div>${onMap && deadHTML(R) || calloutHTML(tvCall, S.players, (['trivia', 'hilo'].includes(t) ? REV_MS + 350 : 500) - revAgo())}</div><div class="ctrls"><button class="btn big" data-next id="next">${S.qi + 1 >= S.qs.length ? 'See the scores' : 'Next'}</button></div></footer></main>`, 'tint-' + t);
  $('#next').onclick = nextQ;
  if (t === 'hilo') hiloCount();
  $$('[data-flip]').forEach(b => b.onclick = () => flip(b.dataset.flip));
  if (rows.some(x => x.r.ok) && revAgo() < 400) setTimeout(() => S.phase === 'reveal' && fx.burst(), ['trivia', 'hilo'].includes(t) ? REV_MS : 0);
  if (t === 'song' && S.qs[S.qi]?.prev) playFull();
}
const CHOICE = ['trivia', 'hilo'];
// would one line for each person still fit on the TV?
const crowdedRoom = R => { const n = Object.keys(R.res).length; return S.mode === 'teams' ? S.teams.length * 62 + n * 24 > 400 : n > 6; };
const pickersHTML = (i, good) => { const ids = Object.keys(S.ans).filter(id => S.ans[id].a === i && S.players[id]); return ids.length ? `<span class="pickers pk">${ids.slice(0, 12).map(id => named(S.players[id], good ? 'happy' : 'sad')).join('')}${ids.length > 12 ? `<span class="cn"><small>+${ids.length - 12}</small></span>` : ''}</span>` : ''; };
// a choice question everyone shared: the options, with the names of the people who picked each one
const choiceReveal = (q, R) => q.type === 'hilo' ? `<h1 class="qtext small hl-q">${esc(q.prompt)}</h1>${hiloCards(q, R)}<div class="hlpk">${[0, 1].map(i => `<div class="${R.correct === i ? 'yes' : ''}">${pickersHTML(i, R.correct === i)}</div>`).join('<i></i>')}</div>`
  : `<h1 class="qtext small">${esc(q.text)}</h1><div class="choices">${q.choices.map((c, i) => `<div class="choice c${i} ${i === R.correct ? 'right' : 'dim'}" style="--k:${(i > R.correct ? i - 1 : i) * 260 + 250 - revAgo()}ms"><span class="shape s${i}"></span>${esc(c)}<span class="cnt">${Object.values(S.ans).filter(a => a.a === i).length || ''}</span>${pickersHTML(i, i === R.correct)}</div>`).join('')}</div>`;
const ansLine = (p, r, manual) => `<div class="tans ${r.ok ? 'ok' : 'no'}">${buddy(p, r.ok ? 'happy' : 'sad')}<b>${esc(p.name)}</b><span title="${esc(r.txt || '')}">${esc(r.txt || '')}${r.best ? ' · closest!' : ''}</span>${manual ? `<button class="flip" data-flip="${esc(p.id)}" aria-label="Mark ${esc(p.name)} ${r.ok ? 'wrong' : 'right'}" title="Mark ${r.ok ? 'wrong' : 'right'}">${ic(r.ok ? 'check' : 'x')}</button>` : `<i class="mk ${stamp(r) && 'z0'}">${stamp(r) ? '0' : ic(r.ok ? 'check' : 'x')}</i>`}</div>`;
// The answer everyone wants to see: the one that was furthest from right.
function deadWrong(R) {
  if (S.q.alts) return null; // teammates had different questions
  const t = S.q.type, Q = S.qs[S.qi], L = Object.keys(S.ans).filter(id => S.players[id] && R.res[id] && !R.res[id].ok); if (Object.keys(S.ans).length < 3 || !L.length) return null;
  const raw = id => String(S.ans[id].a ?? '').trim(), top = (f, min) => { const b = L.map(id => [id, f(id)]).filter(x => Number.isFinite(x[1]) && x[1] >= min).sort((a, b) => b[1] - a[1])[0]; return b?.[0]; };
  if (t === 'ballpark') { const years = /year/i.test(Q.unit || '') || (Q.ans > 1000 && Q.ans < 2100 && /year|when/i.test(Q.text || '')), off = id => Math.abs(Number(raw(id)) - Q.ans), far = id => { const g = Number(raw(id)); return years ? off(id) / 25 : g > 0 && Q.ans > 0 ? Math.max(g / Q.ans, Q.ans / g) : off(id); }, id = top(far, 2), g = id && Number(raw(id)), x = id && !years && g > 0 ? g / Q.ans : 0;
    return id && { id, say: fmt(g), why: x >= 2 ? `${fmt(+x.toPrecision(2))} times too high` : x && x <= .5 ? `${fmt(+(1 / x).toPrecision(2))} times too low` : `off by ${fmt(+off(id).toPrecision(3))}` }; }
  if (['pin', 'culture', 'street'].includes(t)) { const d = id => (R.pins || []).find(p => p.pid === id)?.d, id = top(d, 2000); return id && { id, say: `${fmt(d(id))} km away`, why: 'Wrong side of the map' }; }
  if (t === 'emoji' || t === 'gibberish' || t === 'spell') {
    const say = id => t === 'spell' ? String(S.ans[id].a?.w || '') : raw(id), n = x => x.toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''), ans = (Q.answers || [Q.word]).map(n);
    // no letters in common, and enough of them to be a real guess
    const gap = id => { const g = n(say(id)); if (g.length < 3) return NaN; const two = w => new Set([...w].slice(1).map((c, i) => w[i] + c)); return Math.min(...ans.map(a => { const A = two(a), B = two(g); return 1 - 2 * [...A].filter(x => B.has(x)).length / Math.max(1, A.size + B.size); })) + Math.min(g.length, 24) / 1000; }, id = top(gap, .55);
    return id && { id, say: `“${say(id).slice(0, 48)}”`, why: '' }; }
  if (t === 'trivia') { const id = L.find(x => L.filter(y => S.ans[y].a === S.ans[x].a).length === 1); return id && L.length > 2 ? { id, say: Q.choices[S.ans[id].a], why: 'Nobody else picked that' } : null; }
  return null;
}
const deadHTML = R => { const d = deadWrong(R); return d ? `<div class="deadw">${buddy(S.players[d.id], 'sad')}<div><small>${d.nice || (S.q.type === 'trivia' ? 'All alone' : 'Dead wrong')} · ${esc(S.players[d.id].name)}</small><b>${esc(d.say)}</b>${d.why ? `<em>${esc(d.why)}</em>` : ''}</div></div>` : ''; };
// team play: one card per team with the points the team earned, and what each player answered under it
// a real 0 should be seen: a red stamp on the character, and the word instead of +0
const stamp = r => !S.soft && !r.pts && !r.ko ? '<em class="zstamp">0</em>' : '';
const ptsTag = n => !S.soft && !n ? '<span class="pts zero">ZERO</span>' : `<span class="pts">+${fmt(n)}</span>`;
// under the tournament ladder, which needs the whole width: what everyone earned, on one strip
function ladderPoints(R) {
  const teams = S.mode === 'teams' && R.tg, top = (a, b) => b[1] - a[1];
  const list = teams ? S.teams.filter(x => R.tg[x.id]).map(x => [x, R.tg[x.id].pts]).sort(top) : activePlayers().filter(p => R.res[p.id]).map(p => [p, R.res[p.id].pts]).sort(top);
  return `<div class="ldpts ${teams ? 'teams' : ''} ${list.length > 12 ? 'many' : ''}">${list.map(([x, n], i) => `<span style="--d:${i * 45}ms;${teams ? `--tc:${x.color}` : ''}">${teams ? '' : buddy(x, n ? 'happy' : 'sad')}<b>${esc(x.name)}</b>${ptsTag(n)}</span>`).join('')}</div>`;
}
function teamResults(R, manual) {
  const cards = S.teams.filter(t => R.tg[t.id]).sort((a, b) => R.tg[b.id].pts - R.tg[a.id].pts);
  // a full room gets two answers to a line, so every team and every answer fits on the TV; choice questions already show who picked what
  const full = crowdedRoom(R), wall = full && !R.sum && !CHOICE.includes(S.q.type), tight = (full && !wall) || !!R.sum && Object.keys(R.res).length + cards.length * 2 - 3 > 10;
  return `<div class="results">${cards.map((t, i) => {
    const mem = Object.values(S.players).filter(p => p.team === t.id && R.res[p.id]).sort((a, b) => R.res[b.id].pts - R.res[a.id].pts);
    return `<div class="tres" style="--tc:${t.color};--d:${i * 70}ms"><div class="tres-h"><b>${esc(t.name)}</b>${S.q.turns && !mem.length && !R.tg[t.id].pts ? '<span class="pts">+0</span>' : ptsTag(R.tg[t.id].pts)}${R.tg[t.id].by ? `<span class="tres-by">${esc(R.tg[t.id].by)}</span>` : ''}</div>${tight && mem.length ? `<div class="tres-crew">${mem.map(p => `<span class="${R.res[p.id].ok ? 'ok' : 'no'}">${buddy(p, R.res[p.id].ok ? 'happy' : 'sad')}${stamp(R.res[p.id])}<small>${esc(p.name)}</small></span>`).join('')}</div>` : wall && mem.length ? `<div class="tres-a">${mem.map(p => ansLine(p, R.res[p.id], manual)).join('')}</div>` : mem.map(p => { const r = R.res[p.id];
      return `<div class="tres-m ${r.ok ? 'ok' : 'no'}"><span class="av bdy">${buddy(p, r.ok ? 'happy' : 'sad')}${stamp(r)}</span><span class="nm">${esc(p.name)}</span><span class="tx">${esc(r.txt || '')}${r.best ? ' · closest!' : ''}</span><i class="mk">${ic(r.ok ? 'check' : 'x')}</i>${manual ? `<button class="btn small flip" data-flip="${esc(p.id)}" aria-label="Change ${esc(p.name)}'s mark">${r.ok ? 'Mark wrong' : 'Mark right'}</button>` : ''}</div>`; }).join('') || '<div class="tres-m none">No answer this time</div>'}</div>`; }).join('')}</div>`;
}
function flip(pid) {
  const R = S.reveal, r = R.res[pid], a = S.ans[pid], p = S.players[pid]; if (!r || !p) return;
  const val = r.ok ? 0 : 500 + speedPts(a?.ms ?? S.q.dur * 1000, S.q.dur);
  const delta = val - r.pts; p.score += delta; r.pts = val; r.ok = !r.ok; koCheck(R.res);
  const g = S.mode === 'teams' && R.tg?.[p.team];
  if (g) for (const [id, x] of Object.entries(teamGain(R.res))) { const o = R.tg[id]; if (!o) continue; S.teamPts[id] = (S.teamPts[id] || 0) + x.pts - o.pts; Object.assign(o, x); } // every team, because a power card can move points between two of them
  changed(); renderReveal();
}

function standings() {
  if (S.mode === 'teams') return S.teams.map(t => ({ id: t.id, name: t.name, color: t.color, score: S.teamPts[t.id] || 0, sub: Object.values(S.players).filter(p => p.team === t.id) })).sort((a, b) => b.score - a.score);
  return Object.values(S.players).map(p => ({ id: p.id, name: p.name, av: p.av, score: p.score })).sort((a, b) => b.score - a.score);
}
let lastOrder = [], lastScore = {};
function renderBoard() {
  const st = standings(), max = Math.max(1, ...st.map(x => x.score)), more = S.ri + 1 < S.plan.length || !!(S.tp && S.tp.i < S.tp.total);
  SD.onBoard(); roadEnd(S, st);
  app.innerHTML = shell(`<main class="board"><p class="kicker">${more ? `After round ${S.ri + 1}` : 'Final round done'}</p><h1 class="mega">Leaderboard</h1>${roadHTML(S, TWISTS)}
    <div class="bars ${S.mode !== 'teams' && st.length > 6 ? 'packed' : ''}" style="--rows:${Math.min(st.length, 10)}">${st.slice(0, 10).map((x, i) => `<div class="bar" data-id="${esc(x.id)}" style="--i:${i};--w:${Math.max(6, x.score / max * 100)}%;--c:${x.color || TEAM_COLORS[i % 6]}">
      <span class="rank">${i + 1}</span>${x.sub ? '<span></span>' : `<span class="av bdy">${buddy(S.players[x.id], i ? '' : 'happy')}</span>`}<span class="nm">${esc(x.name)}${x.sub ? `<small class="crew">${x.sub.map(p => named(p, i ? '' : 'happy')).join('')}</small>` : ''}<span class="track"><span class="fill"></span></span></span><span class="pts">${fmt(x.score)}</span></div>`).join('')}</div>${outStrip(S, more)}
    <footer class="qfoot"><div class="row gap"><button class="btn ghost" id="mid">Midnight countdown</button><button class="btn ghost" id="adj">Adjust points</button><button class="btn ghost" id="twist">Play a twist</button></div><div class="ctrls"><button class="btn big" data-next id="next">${more ? 'Next round' : 'Crown the winner'}</button></div></footer></main>`);
  const order = st.map(x => x.id);
  $$('.bar').forEach(el => { const prev = lastOrder.indexOf(el.dataset.id), now = order.indexOf(el.dataset.id); if (prev >= 0 && prev !== now) el.animate([{ transform: `translateY(${(prev - now) * 100}%)` }, { transform: 'none' }], { duration: 700, easing: 'cubic-bezier(0.77,0,0.175,1)' }); });
  // scores climb from where they were, and a change at the top gets its own moment
  $$('.bar').forEach((el, i) => { const id = el.dataset.id, to = st.find(x => x.id === id).score, was = lastScore[id] ?? 0; countUp($('.pts', el), was, to, 1100, 350 + i * 60, fmt); });
  if (lastOrder.length > 1 && lastOrder[0] !== order[0] && st[0]?.score > (st[1]?.score || 0)) { const b = document.createElement('div'); b.className = 'newlead'; b.innerHTML = `${ic('crown')}<b>${esc(st[0].name)}</b> <span>takes the lead!</span>`; $('main.board').append(b); setTimeout(() => S.phase === 'board' && showSound.hit(.8), 900); }
  lastScore = Object.fromEntries(st.map(x => [x.id, x.score]));
  lastOrder = order;
  abuStandings(st);
  const on = () => more ? nextRound() : finish();
  $('#next').onclick = () => { if (!SD.between(on, more)) on(); };
  $('#twist').onclick = twistMenu;
  $('#mid').onclick = midnight;
  $('#adj').onclick = adjust;
}
function adjust() {
  const tm = S.mode === 'teams', list = tm ? S.teams.map(t => ({ id: t.id, name: t.name, color: t.color, score: S.teamPts[t.id] || 0 })) : Object.values(S.players);
  const dlg = openDialog('Adjust points', `<div class="adjlist">${list.map(p => `<div class="adjrow">${tm ? `<i class="tdot" style="--tc:${p.color}"></i>` : `<span class="av">${avi(p.av)}</span>`}<span class="nm">${esc(p.name)}</span><b data-sc="${esc(p.id)}">${fmt(p.score)}</b><button class="btn small ghost" data-adj="${esc(p.id)}:-100">−100</button><button class="btn small ghost" data-adj="${esc(p.id)}:100">+100</button><button class="btn small ghost" data-adj="${esc(p.id)}:500">+500</button></div>`).join('')}</div>
    <div class="addrow"><input id="manName" placeholder="Add a player without a phone" maxlength="16"><button class="btn small" id="manAdd">Add</button></div>`);
  $$('[data-adj]', dlg).forEach(b => b.onclick = () => { const [id, d] = b.dataset.adj.split(':');
    const now = tm ? (S.teamPts[id] = (S.teamPts[id] || 0) + +d) : (S.players[id].score += +d);
    $(`[data-sc="${id}"]`, dlg).textContent = fmt(now); changed(); });
  $('#manAdd', dlg).onclick = () => { const n = $('#manName', dlg).value.trim(); if (!n) return; const id = 'm' + uid(6); S.players[id] = { id, name: n.slice(0, 16), av: pick(['gift', 'star', 'gem', 'crown']), score: 0, manual: true, seen: Date.now() + 864e5, team: S.mode === 'teams' ? smallestTeam() : undefined }; changed(); dlg.remove(); adjust(); };
}
// the awards come one at a time: the title first, then a beat, then the name
function renderAward() {
  const [id, title, icon, line] = S.awl[S.awi], p = S.players[id], last = S.awi === S.awl.length - 1;
  app.innerHTML = shell(`<main class="final award" style="--tc:${S.teams.find(t => t.id === p?.team && S.mode === 'teams')?.color || 'var(--sun)'}"><p class="kicker">Award ${S.awi + 1} of ${S.awl.length}</p><div class="sdicon">${ic(icon)}</div><h2 class="awt">${esc(title)}</h2>
    <div class="aww"><div class="awb">${p ? buddy(p, 'happy') : ''}</div><h1 class="mega">${esc(p?.name || 'Someone')}</h1><p class="lede">${esc(line)}</p></div>
    <div class="row gap center"><button class="btn big" id="awnext" data-next>${last ? 'Back to the winners' : 'Next award'}</button></div></main>`);
  $('#awnext').onclick = () => last ? (S.awi = null, S.awdone = true, changed(), render()) : showAward(S.awi + 1);
}
function showAward(i) { S.awi = i; S.awOn = false; changed(); render(); showSound.riser(.3); const n = S.awi; setTimeout(() => { showSound.stopRiser(); if (S.phase !== 'final' || S.awi !== n) return; S.awOn = true; changed(); showSound.hit(1); showSound.crowd(2.5, .16); fx.confetti(700); }, 2200); }
function renderFinal() {
  if (S.awi != null && S.awl?.[S.awi]) return renderAward();
  const st = standings(), [a, b, c] = st;
  const pod = (x, place) => x ? `<div class="pod p${place}"><div class="podcrew">${x.sub ? x.sub.slice(0, 8).map(p => named(p, 'happy')).join('') : buddy(S.players[x.id], 'happy')}</div><b>${esc(x.name)}</b><span>${fmt(x.score)}</span><div class="step">${place}</div></div>` : '<div class="pod"></div>';
  const t = Date.now() - ((S.finAt || 0) - FIN_MS);
  app.innerHTML = shell(`<main class="final slow" style="--t:${-Math.max(0, t)}ms"><p class="kicker">And the winner is</p><h1 class="mega">${esc(a?.name || 'Everyone')}</h1>
    <div class="podium">${pod(b, 2)}${pod(a, 1)}${pod(c, 3)}</div>
    <div class="row gap center">${S.awl?.length ? `<button class="btn ${S.awdone ? 'ghost' : 'big'}" id="aws">${ic('trophy')}The night's awards</button>` : ''}<button class="btn ${S.awl?.length && !S.awdone ? 'ghost' : 'big'}" id="mid">Midnight countdown</button><button class="btn ghost" id="again">Play again with the same people</button></div></main>`);
  $('#mid').onclick = midnight;
  $('#aws') && ($('#aws').onclick = () => showAward(0));
  $('#again').onclick = () => { if (abuOn()) speak(abuLine('bye')); restorePlan(); S.phase = 'lobby'; S.ri = -1; S.round = null; Object.values(S.players).forEach(p => { p.score = 0; delete p.out; }); S.teamPts = {}; changed(); render(); };
}

// ---------- host controls (menu on the big screen) ----------
const NO_EXTRA = ['whos', 'buzz'];
function hostMenu() {
  const ph = S.phase, inRound = ['intro', 'q', 'reveal'].includes(ph), t = S.round?.type;
  const play = isLive(t) || isArcade(t), canExtra = inRound && S.qs.length && !play && !NO_EXTRA.includes(t), name = esc(ROUNDS[t]?.name || 'round');
  // the words follow the game: one game at a time has no questions, a puzzle is a puzzle, a song is a song
  const one = { song: 'song', whos: 'clue', clues: 'mystery', street: 'street', culture: 'country', pin: 'place', spell: 'word', emoji: 'emoji puzzle', gibberish: 'phrase', hilo: 'pair', buzz: 'prompt' }[t] || (['lock', 'groups', 'wheel', 'sudoku', 'trail', 'mini', 'target'].includes(t) ? 'puzzle' : 'question');
  const left = S.tp ? Math.max(0, S.tp.total - S.tp.i) : Math.max(0, S.plan.length - S.ri - 1), leftTxt = n => `${n === 1 ? 'Game' : 'Games'} left after this one: ${n}`;
  const dlg = openDialog('Host controls', `<div class="hmenu">
    ${ph === 'q' ? `<button class="btn" data-h="reveal">${ic(play ? 'flag' : 'eye')}${play ? `Finish ${name} now and count the scores` : 'Reveal the answer now'}</button><button class="btn ghost" data-h="skipq">${ic('skip-forward')}Skip this ${play ? 'game' : one} (no points)</button>` : ''}
    ${canExtra ? `<button class="btn ghost" data-h="extra1">${ic('plus')}Add 1 more ${one}</button><button class="btn ghost" data-h="extra3">${ic('plus')}Add 3 more</button>` : ''}
    ${inRound && canSpeak() && S.round?.how ? `<button class="btn ghost" data-h="explain">${ic('volume-2')}Explain ${name} out loud</button>` : ''}
    ${inRound && !(play && ph === 'q') ? `<button class="btn ghost" data-h="endround">${ic('skip-forward')}End ${name}, show the leaderboard</button>` : ''}
    ${t === 'song' ? `<label class="field hadd"><b>Time between clips</b><select id="hGap">${[5, 10, 15, 20, 30].map(v => `<option value="${v}" ${songGapSecs() === v ? 'selected' : ''}>${v} seconds</option>`).join('')}</select></label>` : ''}
    <label class="field hadd"><b>Add a game after this one</b><select id="hAddType"><option value="">Choose a game…</option>${roundCats().map(c => `<optgroup label="${esc(c.name)}">${c.types.map(k => `<option value="${k}">${esc(ROUNDS[k].name)}</option>`).join('')}</optgroup>`).join('')}</select></label>
    <button class="btn ghost" data-h="roster">${ic('users')}Players and teams</button>
    <button class="btn ghost" data-h="adjust">${ic('pencil')}Adjust points</button>
    <button class="btn ghost" data-h="midnight">${ic('clock-12')}Midnight countdown</button>
    <button class="btn ghost" data-h="crowd">${ic('megaphone')}Crowd reactions: ${S.quiet ? 'off' : 'on'}</button>
    <button class="btn ghost" data-h="music">${ic('music')}Music: ${music.on() ? 'on' : 'off'}</button>
    <button class="btn bad" data-h="end">${ic('flag')}End the game now</button>
    <p class="muted small" id="hmsg">${leftTxt(left)}</p></div>`);
  const msg = t => { const m = $('#hmsg', dlg); if (m) m.textContent = t; };
  const close = () => { dlg.classList.add('out'); setTimeout(() => dlg.remove(), 180); };
  $$('[data-h]', dlg).forEach(b => b.onclick = async () => {
    const h = b.dataset.h;
    if (h === 'reveal') { close(); doReveal(); }
    if (h === 'skipq') { close(); skipQuestion(); }
    if (h === 'extra1' || h === 'extra3') { b.disabled = true; msg('Getting more…'); const n = await addExtra(h === 'extra1' ? 1 : 3); msg(n ? `Added ${n}. This round now has ${S.qs.length}.` : 'No more of this kind right now.'); b.disabled = false; }
    if (h === 'endround') { close(); endRound(); }
    if (h === 'explain') { close(); narrateRound(true); }
    if (h === 'adjust') { adjust(); }
    if (h === 'roster') RO.open();
    if (h === 'crowd') { S.quiet = !S.quiet; if (S.quiet) crowdClear(); b.innerHTML = `${ic('megaphone')}Crowd reactions: ${S.quiet ? 'off' : 'on'}`; changed(); }
    if (h === 'music') { const on = music.toggle(); b.innerHTML = `${ic('music')}Music: ${on ? 'on' : 'off'}`; }
    if (h === 'midnight') { close(); midnight(); }
    if (h === 'end') { if (!b.dataset.sure) { b.dataset.sure = 1; b.innerHTML = `${ic('flag')}Tap again to end the game`; return; } close(); endGame(); }
  });
  $('#hGap', dlg) && ($('#hGap', dlg).onchange = e => { if (S.plan[S.ri]) { S.plan[S.ri].gap = +e.target.value; changed(); msg(`Clips now wait ${e.target.value} seconds.`); } });
  $('#hAddType', dlg).onchange = e => { const ty = e.target.value; if (!ty) return; addRoundNext(ty); e.target.value = ''; msg(`Added ${ROUNDS[ty].name}. It comes next.`); };
}
function stopQ() { clearTimeout(revealTimer); cancelAnimationFrame(timerRAF); songAuto = false; songHalt(); stopSong(); }
function skipQuestion() { if (S.phase !== 'q') return; stopQ(); nextQ(); }
function endRound() { stopQ(); S.qi = S.qs.length; S.phase = 'board'; S.q = null; S.reveal = null; changed(); render(); fx.sound('board'); }
function endGame() { stopQ(); S.ri = S.plan.length; finish(); }
function addRoundNext(type) {
  const r = newRound(type);
  S.plan.splice(Math.max(0, S.ri + 1), 0, r);
  if (S.round) S.round.of = S.plan.length;
  changed(); if (S.phase === 'board') render();
}
async function addExtra(k) {
  const r = S.plan[S.ri]; if (!r) return 0;
  const more = await buildRound({ ...r, n: k }).catch(() => []);
  if (!more?.length) return 0;
  S.qs.push(...more);
  if (S.q) S.q.of = S.qs.length;
  changed();
  const qn = $('.qnum'); if (qn && S.phase === 'q') qn.textContent = qn.textContent.replace(/of \d+/, `of ${S.qs.length}`);
  if (S.phase === 'reveal') renderReveal();
  if (S.phase === 'intro') renderIntro();
  return more.length;
}

// ---------- midnight ----------
// test hook: ?midnightIn=70 pretends midnight is 70 seconds after the page loads
const FAKE_MID = +new URLSearchParams(location.search).get('midnightIn') || 0, LOADED = Date.now();
function nextMidnight() { if (FAKE_MID) return new Date(LOADED + FAKE_MID * 1000); const t = new Date(); t.setHours(24, 0, 0, 0); return t; }
let midHeld = false, midAuto = '';
function midnight(auto) {
  $('.midnight')?.remove();
  // the game pauses for the countdown and picks up again when it closes
  if (S.phase === 'conquest' && CQ.hold) { midHeld = CQ.hold(true); }
  const target = nextMidnight(), year = target.getFullYear();
  if (auto && S.narr) speak(MIDNIGHT_LINES[0]); else if (abuOn() && target - Date.now() > 70000) speak(abuLine('countdown'));
  const el = document.createElement('div'); el.className = 'midnight mid2'; music.mood(null);
  el.innerHTML = `<div class="mid-in"><p class="mid-brand">${ic('circle-dot')}Midnight Rounds</p>
    <p class="mid-label" id="mlabel">Countdown to ${year}</p>
    <div class="mid-flip" id="mflip"></div>
    <div class="mid-big" id="mbig" aria-live="off"></div>
    <p class="mid-sub" id="msub"></p></div>
    ${CITY_SVG}<button class="icon close" aria-label="Close">${ic('x')}</button>`;
  document.body.append(el);
  const show = mountShow(el, { rate: .5 });
  let done = false, lastS = -1;
  const flip = $('#mflip', el), big = $('#mbig', el), sub = $('#msub', el), label = $('#mlabel', el);
  const digits = (n, l) => `<div class="mf-unit"><div class="mf-d">${[...String(n).padStart(2, '0')].map(c => `<b>${c}</b>`).join('')}</div><small>${l}</small></div>`;
  const tick = () => {
    if (!el.isConnected) return;
    const left = target - Date.now();
    if (left <= 0) {
      if (!done) {
        done = true; showSound.stopRiser(); el.classList.remove('last60', 'last10'); el.classList.add('boom');
        label.textContent = 'Happy New Year'; big.textContent = String(year); sub.textContent = 'كل عام وأنتم بخير';
        show.finale(60000); fx.confetti(20000);
        if (S.narr || abuOn()) setTimeout(() => speak([S.narr ? MIDNIGHT_LINES[1] : '', abuLine('newyear')]), 2500);
        el.insertAdjacentHTML('beforeend', `<p class="mfoot">${S.phase === 'conquest' ? 'The game carries on in a moment' : ''}</p>`);
        setTimeout(() => el.isConnected && closeMid(), 75000);
      }
      return;
    }
    const s = Math.ceil(left / 1000);
    if (s !== lastS) {
      lastS = s;
      if (s > 60) {
        flip.innerHTML = digits(Math.floor(s / 3600), 'hours') + '<span class="mf-c">:</span>' + digits(Math.floor(s / 60) % 60, 'minutes') + '<span class="mf-c">:</span>' + digits(s % 60, 'seconds');
      } else {
        // the last minute takes over the screen: one big number that grows as midnight nears
        el.classList.add('last60'); el.classList.toggle('last10', s <= 10);
        el.style.setProperty('--grow', String(1 + (60 - s) / 60 * .9));
        big.textContent = String(s); big.classList.remove('beat'); void big.offsetWidth; big.classList.add('beat');
        label.textContent = s <= 10 ? 'Everyone count down!' : 'Get ready';
        sub.textContent = s <= 10 ? '' : `Seconds until ${year}`;
        showSound.riser((60 - s) / 60);
        if (s <= 10) { showSound.hit(1 + (10 - s) * .05); show.rate(0); } else { showSound.heart((60 - s) / 60); show.rate(.3); }
      }
    }
    setTimeout(tick, Math.min(250, 1000 - (Date.now() % 1000) + 5));
  };
  tick();
  const closeMid = () => { show.stop(); showSound.stopRiser(); el.remove(); setMood(); if (midHeld) { midHeld = false; CQ.hold(false); } };
  $('.close', el).onclick = closeMid;
  net.send({ t: 'midnight', at: target.getTime() - Date.now() });
}
const CITY_SVG = `<svg class="mid-city" viewBox="0 0 1440 150" preserveAspectRatio="none" aria-hidden="true"><path d="M0 150V96h40V70h30v26h22V54h46v42h18V80h40V40h14V20h8v20h14v56h30V66h52v30h24V58h18V44h40v14h18v38h28V76h50v20h26V34h12V12h6v22h12v62h34V70h44v26h22V60h48v36h30V84h38V48h56v48h24V64h40v32h28V40h30v56h40V74h44v22h30V52h52v44h24V82h36v-18h32v32h26V58h44v38h40V90h46v60z"/><g class="win"><rect x="150" y="70" width="4" height="5"/><rect x="160" y="84" width="4" height="5"/><rect x="300" y="72" width="4" height="5"/><rect x="420" y="80" width="4" height="5"/><rect x="560" y="60" width="4" height="5"/><rect x="580" y="74" width="4" height="5"/><rect x="760" y="56" width="4" height="5"/><rect x="900" y="66" width="4" height="5"/><rect x="1010" y="78" width="4" height="5"/><rect x="1100" y="60" width="4" height="5"/><rect x="1300" y="66" width="4" height="5"/></g></svg>`;
// at one minute to midnight the TV takes over by itself, once
setInterval(() => {
  const left = nextMidnight() - Date.now(), key = String(nextMidnight().getTime());
  if (left <= 60000 && left > 1000 && midAuto !== key && !$('.midnight')) { midAuto = key; midnight(true); }
}, 1000);

function tickMidnight() {
  const el = $('#mtill'); if (el) { const t = nextMidnight(); const s = Math.floor((t - Date.now()) / 1000); el.innerHTML = `Midnight in <b>${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}</b>`; }
}
setInterval(tickMidnight, 15000);
function toast(msg) { const t = $('#toast'); if (!t) return; t.textContent = msg; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 4000); }

// ---------- Song Snippet ----------
let songPlaying = false, yt = null, ytReady = null, clipTimer = 0, audio = null;
// Guess the Song: pick songs of the chosen kind (a mixed round takes at most one movie song),
// then get each one's clip. A clip is used only when Apple's track has the same title and artist,
// so a song can never play under another song's name. Songs with no matching clip are swapped out.
async function pickSongs(r, n, C, take) {
  const own = C.song || [], kind = r.kind || 'mix';
  let pool = r.ownOnly && own.length ? own : [...own, ...SONGS.filter(x => kind === 'mix' || songCat(x[0]) === kind)];
  if (pool.length < n) pool = [...own, ...SONGS];
  const mk = x => { const names = String(x[0]).split(/\s+\/\s+/).filter(Boolean); return { title: names[0], names, artist: x[1] || '', yt: ytId(x[2] || ''), start: +x[3] || 0, answers: [...names, ...(SONG_ALT[names[0]] || [])], own: own.includes(x) }; };
  const cand = take('song', pool, Math.min(pool.length, n * 3)).map(mk), out = [];
  let movies = 0;
  for (const q of cand) {
    if (out.length >= n) break;
    if (kind === 'mix' && !q.own && songCat(q.title) === 'movies') { if (movies >= 1) continue; }
    if (!q.yt && !q.own && !SONG_IDS[`${q.title}|${q.artist}`]) continue; // only songs the song check matched
    if (!q.yt) { const t = await songClip(q); if (!t) continue; Object.assign(q, { prev: t.previewUrl, art: (t.artworkUrl100 || '').replace('100x100', '600x600'), link: t.trackViewUrl || '' }); }
    if (!q.own && songCat(q.title) === 'movies') movies++;
    out.push(q);
  }
  return out;
}
async function songClip(q) {
  const id = SONG_IDS[`${q.title}|${q.artist}`];
  if (id) { const j = await itunesJSON(`lookup?id=${id}&entity=song`); const t = (j?.results || []).find(x => x.trackId === id); if (t?.previewUrl) return t; }
  const term = `${q.title} ${songArtistWords(q.artist).slice(0, 2).join(' ')}`;
  const j = await itunesJSON(`search?term=${encodeURIComponent(term)}&entity=song&limit=25`);
  return bestTrack(j?.results, q, SONG_ALT[q.title] || []);
}
function itunesJSON(path) {
  return new Promise(res => {
    const cb = 'it' + Math.random().toString(36).slice(2), sc = document.createElement('script');
    const done = v => { clearTimeout(t); delete window[cb]; sc.remove(); res(v); }, t = setTimeout(() => done(null), 7000);
    window[cb] = j => done(j); sc.onerror = () => done(null);
    sc.src = `https://itunes.apple.com/${path}${path.includes('?') ? '&' : '?'}callback=${cb}`; document.head.append(sc);
  });
}
function itunes(term, artist = '') {
  const want = artist.toLowerCase().replace(/\(.*?\)|\bft\..*$|&.*$/g, '').trim().split(/\s+/).sort((a, b) => b.length - a.length)[0] || '';
  return new Promise(res => {
    const cb = 'it' + Math.random().toString(36).slice(2), sc = document.createElement('script');
    const done = v => { clearTimeout(t); delete window[cb]; sc.remove(); res(v); }, t = setTimeout(() => done(null), 7000);
    window[cb] = j => { const rs = (j?.results || []).filter(x => x.previewUrl); done(rs.find(x => !want || (x.artistName || '').toLowerCase().includes(want)) || null); }; sc.onerror = () => done(null);
    sc.src = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&entity=song&limit=10&callback=${cb}`; document.head.append(sc);
  });
}
function playFull() { const Q = S.qs[S.qi]; if (!Q?.prev) return; audio ||= new Audio(); audio.src = Q.prev; audio.currentTime = 0; audio.play().catch(() => {}); }
function loadYT() {
  if (ytReady) return ytReady;
  ytReady = new Promise(res => {
    window.onYouTubeIframeAPIReady = () => res(window.YT);
    const sc = document.createElement('script'); sc.src = 'https://www.youtube.com/iframe_api'; sc.onerror = () => res(null); document.head.append(sc);
    setTimeout(() => res(window.YT || null), 8000);
  });
  return ytReady;
}
// Clips play by themselves: each clip, a short pause, then the next longer clip, until someone gets it or the last clip ends.
let songAuto = false, songGap = 0, songFor = '';
const songGapSecs = () => +S.plan[S.ri]?.gap || 10;
function songHasAudio() { const Q = S.qs[S.qi]; return !!(Q?.yt || Q?.prev); }
function songBtns() {
  const q = S.q, last = q.stage >= SONG_CLIPS.length - 1;
  if (!songHasAudio()) return `<button class="btn big" id="playClip">Play it from your phone</button><button class="btn ghost" id="nextClip" ${last ? 'disabled' : ''}>Longer clip</button><button class="btn ghost" id="peek">Peek (host only)</button>`;
  return `<button class="btn big" id="playClip">${songAuto ? `${ic('pause')}Pause` : `${ic('play')}${songPlaying ? 'Keep going' : q.stage || songFor === songKey() ? 'Resume' : 'Play'}`}</button><button class="btn ghost" id="replayClip">${ic('rotate-ccw')}Replay ${SONG_CLIPS[q.stage]}s</button><button class="btn ghost" id="nextClip" ${last ? 'disabled' : ''}>${ic('skip-forward')}Longer clip now</button><button class="btn ghost" id="peek">Peek</button>`;
}
const songKey = () => S.round?.n + ':' + S.qi;
function songRefresh() { const b = $('#songbtns'); if (b) { b.innerHTML = songBtns(); wireSong(); } }
function songNote(t) { const n = $('#songnote'); if (n) n.textContent = t || ''; }
function wireSong() {
  const Q = S.qs[S.qi];
  $('#playClip').onclick = () => !songHasAudio() ? peek(true) : songAuto ? songPause() : songGo();
  $('#replayClip') && ($('#replayClip').onclick = () => { songHalt(); playClip(); });
  $('#nextClip').onclick = () => { if (songHasAudio()) { songHalt(); songAuto = true; setStage(S.q.stage + 1); playClip(); songRefresh(); } else { setStage(S.q.stage + 1); render(); } };
  $('#peek').onclick = () => peek(false);
  if (songHasAudio() && songFor !== songKey()) { songFor = songKey(); songAuto = true; clearTimeout(songGap); songGap = setTimeout(() => { if (S.phase === 'q' && S.q?.type === 'song' && songAuto) playClip(); }, 1200); songRefresh(); }
}
function songGo() { songAuto = true; clearTimeout(songGap); playClip(); songRefresh(); }
function songPause() { songAuto = false; clearTimeout(songGap); stopSong(); songNote('Paused'); songRefresh(); }
function songHalt() { clearTimeout(songGap); clearTimeout(clipTimer); }
function clipDone() {
  stopSong();
  if (!songAuto || S.phase !== 'q' || S.q?.type !== 'song') return;
  const last = S.q.stage >= SONG_CLIPS.length - 1;
  let left = last ? Math.max(8, songGapSecs()) : songGapSecs();
  const tick = () => {
    if (!songAuto || S.phase !== 'q') return;
    if (left <= 0) { songNote(''); if (last) return doReveal(); setStage(S.q.stage + 1); playClip(); songRefresh(); return; }
    songNote(last ? `Last chance! Answer in ${left}…` : `Longer clip in ${left}…`); left--; songGap = setTimeout(tick, 1000);
  };
  tick();
}
async function playClip() {
  const Q = S.qs[S.qi], secs = SONG_CLIPS[S.q.stage], qi = S.qi;
  songNote(`Playing ${secs} second${secs > 1 ? 's' : ''}…`);
  if (!Q.yt && Q.prev) {
    audio ||= new Audio(); if (audio.src !== Q.prev) audio.src = Q.prev;
    try { audio.currentTime = 0; await audio.play(); } catch { songAuto = false; songRefresh(); songNote(''); return toast('The song did not play. Tap Play.'); }
    if (S.qi !== qi || S.phase !== 'q') return stopSong();
    songPlaying = true; $('#vinyl')?.classList.add('spin'); clearTimeout(clipTimer); clipTimer = setTimeout(clipDone, secs * 1000 + 250); return;
  }
  const YT = await loadYT(); if (!YT) { songAuto = false; songRefresh(); return toast('YouTube did not load. Play the song from your phone instead.'); }
  const go = () => { yt.seekTo(Q.start, true); yt.playVideo(); songPlaying = true; $('#vinyl')?.classList.add('spin'); clearTimeout(clipTimer); clipTimer = setTimeout(clipDone, secs * 1000 + 350); };
  if (yt && yt._vid === Q.yt) return go();
  try { yt?.destroy(); } catch {}
  yt = new YT.Player('yt', { width: 200, height: 112, videoId: Q.yt, playerVars: { controls: 0, disablekb: 1, playsinline: 1, start: Q.start }, events: { onReady: go } });
  yt._vid = Q.yt;
}
function stopSong() { clearTimeout(clipTimer); songPlaying = false; try { audio?.pause(); } catch {} try { yt?.pauseVideo(); } catch {} $('#vinyl')?.classList.remove('spin'); }
function peek(withHelp) {
  const Q = S.qs[S.qi];
  const dlg = openDialog('Host only', `<p class="peek-title">${esc(Q.title)}</p><p>${esc(Q.artist)}</p>${withHelp ? `<p class="muted">Play the first ${SONG_CLIPS[S.q.stage]} seconds from your music app, then close this.</p>` : ''}<p class="muted">Tip: open the host remote on your own phone to see songs privately.</p>`);
  setTimeout(() => dlg.isConnected && $('.close', dlg).click(), 8000);
}

// ---------- host remote (host's own phone) ----------
function remoteCmd(cmd) {
  if (cmd === 'next') $('[data-next]')?.click();
  if (cmd === 'reveal' && S.phase === 'q') doReveal();
  if (cmd === 'clip' && S.q?.type === 'song' && songHasAudio()) songAuto ? songPause() : songGo();
  if (cmd === 'longer' && S.q?.stages) { if (S.q.type === 'song' && songHasAudio()) $('#nextClip')?.click(); else { setStage(S.q.stage + 1); render(); } }
  if (cmd === 'midnight') midnight();
  if (cmd === 'lobby') { backToLobby(); return pushSecret(); }
  if (cmd === 'skip') skipQuestion();
  if (cmd === 'extra' && ['intro', 'q', 'reveal'].includes(S.phase) && !NO_EXTRA.includes(S.round?.type)) addExtra(1).then(n => toast(n ? 'Added one more question.' : 'No more questions of this kind.'));
  if (cmd === 'endround' && ['intro', 'q', 'reveal'].includes(S.phase)) endRound();
  if (cmd === 'end' && S.phase === 'party') { PG.end(); return pushSecret(); }
  if (cmd === 'end' && S.phase !== 'lobby' && S.phase !== 'final' && S.game !== 'mafia') endGame();
  pushSecret();
}
function pushSecret() {
  if (!S.rkey || !net) return;
  const Q = S.phase === 'q' || S.phase === 'reveal' ? S.qs[S.qi] : null, t = S.q?.type;
  let secret = '';
  if (Q) secret = { song: `${Q.title} · ${Q.artist}`, clues: Q.answers?.[0], culture: Q.name, street: Q.name, trivia: Q.choices?.[Q.correct], emoji: Q.answers?.[0], gibberish: Q.answers?.[0], ballpark: `${fmt(Q.ans)} ${Q.unit}`, pin: Q.name, lock: Q.word, whos: S.players[Q.author]?.name }[t] || '';
  net.send({ t: 'secret', to: 'remote', k: S.rkey, phase: S.phase, round: S.round?.name || '', qi: S.qi, of: S.qs?.length || 0, type: t || '', secret, stage: S.q?.stage ?? null, stages: S.q?.stages || 0 });
}
export function remoteQR() {
  if (!S.rkey) { S.rkey = uid(12); changed(); }
  const url = location.origin + location.pathname + `?remote=${S.code}&k=${S.rkey}` + (LOCAL ? '&local=1' : '');
  let svg = ''; try { const qr = qrcode(0, 'M'); qr.addData(url); qr.make(); svg = qr.createSvgTag({ cellSize: 5, margin: 2, scalable: true }); } catch {}
  openDialog('Host remote', `<p>Scan this with <b>your own phone</b> to see answers privately and control the show from the couch.</p><div class="qrwrap small">${svg}</div><p class="muted small">Keep this code to yourself. Anyone with it can see the answers.</p>`);
}

// ---------- Spelling Bee ----------
function trailGrid(grid, words = []) {
  const own = {}; words.forEach((w, k) => w[1].forEach(i => own[i] = w[2] ? 'sp' : 'w' + (k % 6)));
  const pos = i => [(i % 6) * 60 + 30, Math.floor(i / 6) * 60 + 30];
  const lines = words.map(w => `<polyline class="${w[2] ? 'sp' : 'w'}" points="${w[1].map(i => pos(i).join(',')).join(' ')}"/>`).join('');
  return `<div class="trg tv"><svg viewBox="0 0 360 480" aria-hidden="true">${lines}</svg>${[...grid].map((ch, i) => `<i class="${own[i] || ''}">${ch}</i>`).join('')}</div>`;
}
function miniGrid(shape, sol = '') {
  const L = miniLayout(shape), C = L.C;
  return `<div class="mx-grid tv" style="--c:${C}">${shape.join('').split('').map((ch, i) => ch === '#' ? '<i class="blk"></i>' : `<i>${L.num[i] ? `<sup>${L.num[i]}</sup>` : ''}${sol ? esc(sol[i]) : ''}</i>`).join('')}</div>`;
}
function miniClues(q) { const list = (h, xs) => `<div class="mx-cl"><b>${h}</b><ol>${xs.map(([n, c]) => `<li><span>${n}</span>${esc(c)}</li>`).join('')}</ol></div>`; return `<div class="mx-clues">${list('Across', q.a)}${list('Down', q.d)}</div>`; }
function sudokuGrid(n, puz, sol = '') {
  const [br, bc] = n === 6 ? [2, 3] : [3, 3];
  return `<div class="sdk tv n${n}" style="--n:${n}">${[...puz].map((c, i) => { const r = Math.floor(i / n), col = i % n; const cls = `${c !== '0' ? 'gv' : sol ? 'fl' : ''} ${(col + 1) % bc === 0 && col < n - 1 ? 'br' : ''} ${(r + 1) % br === 0 && r < n - 1 ? 'bb' : ''}`; return `<i class="${cls}">${c !== '0' ? c : sol ? sol[i] : ''}</i>`; }).join('')}</div>`;
}
function spellTries(R) {
  const W = spellNorm(R.text), rows = Object.entries(R.tries || {}).filter(([pid, l]) => S.players[pid] && l.length);
  if (!rows.length) return '';
  return `<div class="sbtries"><p class="kicker">Every try</p>${rows.map(([pid, l]) => `<div class="sbtry"><span class="who">${avi(S.players[pid].av)} ${esc(S.players[pid].name)}</span><span class="tl">${l.map((w, i) => `<b class="${spellNorm(w) === W ? 'ok' : 'no'}"><small>${i + 1}</small>${esc(String(w).toUpperCase())}</b>`).join('')}</span></div>`).join('')}</div>`;
}
const spellNorm = w => String(w || '').trim().toLowerCase().replace(/[’']/g, "'");
const blankWord = (text, w) => text.replace(new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), '____');
let spellSaid = -1;
function wireSpell(q) {
  const Q = S.qs[S.qi]; if (!Q) return;
  q = { ...q, w: spellLine(Q.word), d: Q.def, s: Q.sent };
  const say = text => { if (!playLine(text)) speak(text); };
  $('#sbHear').onclick = () => { say(q.w); $('#sbHear').classList.remove('pulse'); void $('#sbHear').offsetWidth; $('#sbHear').classList.add('pulse'); };
  $('#sbDef').onclick = () => { $('#sbHint').textContent = q.db; say(q.d); };
  $('#sbSent').onclick = () => { $('#sbHint').textContent = q.sb; say(q.s); };
  // the TV says each word once when it appears, then again a few seconds later
  const key = S.qi + ':' + q.w, still = () => S.phase === 'q' && S.qs[S.qi]?.word === Q.word;
  if (spellSaid !== key) { spellSaid = key; setTimeout(() => still() && say(q.w), 700); setTimeout(() => still() && say(q.w), 6000); }
}

// Higher or Lower: years without a comma, everything else with one
const hiloNum = (v, unit) => unit === 'year' ? String(v) : fmt(v);
// both numbers stay hidden (and are not sent to phones) until the reveal, when they count up together
function hiloCards(q, R) {
  const card = (i, name, img) => `<div class="vs-card c${i} ${img ? 'pic' : ''} ${R ? (R.correct === i ? 'right' : 'dim') : ''}" ${img ? `style="--img:url('${esc(new URL(img, document.baseURI).href)}')"` : ''}><span class="hl-plate"><b>${esc(name)}</b><em ${R ? `data-hlup="${i ? R.bv : R.av}"` : ''}>?</em>${q.unit ? `<small>${esc(q.unit)}</small>` : ''}</span></div>`;
  return `<div class="versus hl">${card(0, q.a, q.ai)}<div class="vs">or</div>${card(1, q.b, q.bi)}</div>${!R && q.by ? `<p class="pcredit">Photos from Wikimedia Commons: ${esc(q.by)}</p>` : ''}`;
}
function hiloCount() {
  $$('[data-hlup]').forEach(el => {
  const to = +el.dataset.hlup, year = S.q.unit === '', dec = (String(to).split('.')[1] || '').length, show = v => { el.textContent = year ? String(Math.round(v)) : fmt(v.toFixed(dec)); };
  const step = () => { if (!el.isConnected) return; const k = Math.min(1, revAgo() / REV_MS); show(k >= 1 ? to : year ? to - 40 * (1 - k) ** 2 : to * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(step); };
  step();
  });
}
// load the pictures while the round is introduced, but never hold the game up for them
function preload(qs) {
  qs.flatMap(q => [q.a.img, q.b.img]).filter(Boolean).forEach(src => { new Image().src = src; });
  return qs;
}
