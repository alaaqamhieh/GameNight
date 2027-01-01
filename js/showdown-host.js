// Showdown, the TV side: the captain ceremony that opens a team night, and the twists that hit between rounds.
// Everything runs in one phase, 'sd'. S.sd holds the running piece: pub is what every phone may see, sec stays on the TV.
const POWER_ON = false;
import { $, $$, esc, shuffle, pick, fmt } from './shared.js';
import { fx } from './fx.js';
import { sound as show } from './show.js';
import { ic, avi } from './icons.js';
import { buddy } from './juice.js';
import { POWERS, ASKS } from './powers.js';
import { CAPGAMES, nextCapGame } from './capgames.js';
import { count } from './awards.js';
import { stepsHTML, LIKES } from './twist-steps.js';
import { funnelHTML, standHTML, roadTwist } from './ladder.js';
import { pickFakes, tag, CROSS } from './faker.js';
import { makeRun, publicPart, score as judge, tvArt, tvAnswer } from './blitz.js';

export const sdDefaults = () => ({ caps: 'both', twists: 'some', allin: true, blitz: true, turns: 8 });
export const TWISTS = {
  cut: { name: 'The Cut', icon: 'scissors', blurb: 'Every captain must knock out one teammate' },
  floor: { name: 'Crowded Floor', icon: 'users-round', blurb: 'The busiest floor falls' },
  freeze: { name: 'The Clock Is Watching', icon: 'eye', blurb: 'Run while it sleeps, freeze when it looks' },
  split: { name: 'Share or Snatch', icon: 'handshake', blurb: 'Two sides, one pot, one secret choice' },
  offer: { name: 'The Briefcase', icon: 'coins', blurb: 'How much to betray your people?' },
  fuse: { name: 'Last Nerve', icon: 'flame', blurb: 'Hold on until just before it blows' },
  circle: { name: 'The Circle', icon: 'users-round', blurb: 'Step in for points, if not too many do' },
  faker: { name: 'The Faker', icon: 'drama', blurb: 'One person has no idea what the question was' },
  rise: { name: 'The Comeback', icon: 'flame', blurb: 'The knocked-out players become one new team' },
  vault: { name: 'Three Vaults', icon: 'lock', blurb: 'Last place robs first place. Find the money, not the alarm' },
  pact: { name: 'Secret Handshake', icon: 'heart', blurb: 'Pick each other or get played' }
};
const QS = [
  ['Who is the best looking person here?', 'Best looking'], ['Who would you follow into battle?', 'Born leader'], ['Who could talk their way out of anything?', 'Smooth talker'],
  ['Who is the most competitive person here?', 'Most competitive'], ['Who would win a million dollar game show?', 'Game show winner'], ['Who would survive longest on a desert island?', 'Survivor'],
  ['Who would you hand your unlocked phone to?', 'Most trusted'], ['Who is secretly the smartest here?', 'Secret genius'], ['Who would win an arm wrestling match?', 'Strongest'], ['Who has the best style tonight?', 'Best dressed'], ['Who tells the best stories?', 'Storyteller'], ['Who would betray you for 100 dollars?', 'Would sell you out']
];
const OFFERS = [.6, 1, 1.5, 2.2, 3];
const LETTERS = ['A', 'B', 'C', 'D', 'E'];

export function createShowdown(ctx) {
  const S = () => ctx.S(), D = () => S().sd, P = () => D().pub, now = () => Date.now();
  const teams = () => S().mode === 'teams';
  const cfg = () => (S().sdc ||= sdDefaults());
  const pl = id => S().players[id], nm = id => pl(id)?.name || 'Someone';
  const here = () => ctx.active().filter(p => !p.manual);
  const teamOf = id => S().teams.find(t => t.id === id);
  const members = tid => Object.values(S().players).filter(p => p.team === tid);
  const phones = tid => here().filter(p => p.team === tid);
  let loopT = 0, done = null, after = [];

  // ---------- sides: teams in team play, players otherwise ----------
  const sides = () => teams() ? S().teams.filter(t => phones(t.id).length).map(t => t.id) : here().map(p => p.id);
  const score = id => teams() ? S().teamPts[id] || 0 : pl(id)?.score || 0;
  const ranked = () => sides().sort((a, b) => score(b) - score(a));
  const label = id => teams() ? teamOf(id)?.name || 'A team' : nm(id);
  const color = id => teams() ? teamOf(id)?.color : 'var(--sun)';
  const mySide = pid => teams() ? pl(pid)?.team : pid;
  // a captain acts for the team; if their phone is gone, anyone on the team can
  const capOf = tid => { const c = teamOf(tid)?.cap; return c && pl(c)?.team === tid && !pl(c).out && here().some(p => p.id === c) ? c : null; };
  const acts = (pid, side) => mySide(pid) === side && (!teams() || !capOf(side) || capOf(side) === pid);
  const give = (id, pts) => { pts = Math.round(pts / 10) * 10; if (teams()) S().teamPts[id] = Math.max(0, (S().teamPts[id] || 0) + pts); else if (pl(id)) pl(id).score = Math.max(0, pl(id).score + pts); if (pts) (P().gains ||= []).push([id, pts]); };
  // what a twist is worth: about a third of what the leader has made per round so far
  const unit = () => { const top = Math.max(0, ...sides().map(score)); return Math.round(Math.max(250, Math.min(1500, top / Math.max(1, S().ri + 1) * .35)) / 50) * 50; };

  // ---------- engine ----------
  function start(kind, step, secs, pub = {}, sec = {}) { S().sd = { kind, step, id: 1, end: 0, dur: 0, acted: [], pub, sec }; S().phase = 'sd'; S().q = null; S().reveal = null; go(step, secs); loop(); }
  function go(step, secs = 0, fresh = true) { const d = D(); d.step = step; d.id++; d.end = secs ? now() + secs * 1000 : 0; d.dur = secs; if (fresh) d.acted = []; ctx.changed(); ctx.render(); voice(step); }
  // the narrator, when it's on; lines live in narrator.js
  const say = key => key && ctx.say?.(key);
  const led = () => teams() && S().teams.some(t => t.cap); // are there captains tonight? The words follow it
  function voice(st) {
    const ask = `${D().kind}:${st}`; if (ASKS[ask] && !(st === 'offer' && P().i)) return say('ask:' + ask);
    if (D().kind === 'path') return say({ pwhich: 'path', pfight: 'pathfight', pask: 'pathoffer' }[st]);
    if (D().kind === 'power') return say(st === 'pwres' ? 'pw' + P().card : st === 'pw' ? 'power' : '');
    const p = P(), k = D().kind;
    if (st === 'intro') return say(['cut', 'allin'].includes(k) && !led() ? k + 'n' : k); if (st === 'cintro') return say(p.mode === 'hang' ? 'cintroh' : st); if (st === 'cnoms') return say('cg' + p.cg); if (['ccaps', 'cdone', 'bintro'].includes(st)) return say(st);
    if (st === 'cvote' && p.qn === 1) return say('cvote0'); if (st === 'draft' && !D().sec.dn) return say('draft'); if (st === 'bgo') return say(p.m.t);
    if (st === 'result' && k === 'cut') return say('cutres'); if (st === 'result' && k === 'offer') return say(p.took ? 'betrayal' : 'loyal');
  }
  // everyone who is knocked out right now
  const FALL = 'fallen', fallen = () => here().filter(p => p.out).map(p => p.id);
  // which background music fits this moment
  const mood = () => { const d = D(); return !d ? null : d.kind === 'blitz' || d.step === 'hang' ? 'quick' : d.kind === 'caps' ? 'party' : ['fuse', 'run'].includes(d.step) ? null : 'dark'; };
  function loop() { clearInterval(loopT); loopT = setInterval(() => {
    if (S().phase !== 'sd') return clearInterval(loopT);
    const d = D(); if (d.kind === 'freeze' && d.step === 'run') freezeTick();
    if (d.step === 'hang') hangTick();
    if (d.step === 'fuse') fuseTick();
    if (!d.end) return;
    const left = Math.max(0, d.end - now()), s = Math.ceil(left / 1000), el = $('#sdt');
    if (el && el.textContent !== String(s)) { el.textContent = s; el.classList.toggle('hurry', s <= 5); if (s <= 5 && s > 0) show.heart(1 - s / 6); }
    if (d.kind === 'floor' && d.step === 'stand' && s <= 5 && !P().dark) { P().dark = true; show.hit(.7); ctx.changed(); refresh(); }
    if (!left) { d.end = 0; timeout(); }
  }, 100); }
  function act(pid) { const d = D(); if (!d.acted.includes(pid)) d.acted.push(pid); fx.sound('tick2'); }
  const allIn = ids => ids.length && ids.every(id => D().acted.includes(id));
  const soon = () => { if (D().end - now() > 900) D().end = now() + 900; };
  function stop() { clearInterval(loopT); after.forEach(clearTimeout); after = []; S().sd = null; done = null; }
  function finish() { const f = done, k = D()?.kind; if (TWISTS[k] || (k === 'allin' && D().step === 'result')) roadTwist(S(), k, P().gains); stop(); f?.(); }
  // results come out in beats: each beat bumps pub.beat, re-renders and plays a hit
  function beats(n, ms, end) { P().beat = 0; go('result'); for (let i = 1; i <= n; i++) after.push(setTimeout(() => { if (S().phase !== 'sd') return; P().beat = i; i === n ? (show.hit(1), end?.()) : show.hit(.6); ctx.changed(); ctx.render(); }, ms * i)); }
  const win = () => { ctx.winTune?.(); fx.confetti(3000); show.crowd(3, .14); };

  // ---------- captain ceremony ----------
  const nT = () => S().teams.length;
  function wantsCeremony() { return S().game === 'night' && teams() && cfg().caps !== 'off' && here().length >= Math.max(4, nT() * 2); }
  function ceremony(cb) {
    done = cb; Object.values(S().players).forEach(p => { delete p.team; delete p.out; }); S().teams.forEach(t => delete t.cap);
    start('caps', 'cintro', 0, { mode: cfg().caps, n: nT() }, { votes: {}, qs: [QS[0], ...shuffle(QS.slice(1)).slice(0, 3)], qi: -1 });
    show.riser(.3); after.push(setTimeout(() => show.stopRiser(), 2500));
  }
  function nextVote() { const c = D().sec; c.qi++; if (c.qi >= c.qs.length) return nominees(); c.now = {}; Object.assign(P(), { q: c.qs[c.qi][0], qn: c.qi + 1, qof: c.qs.length, top: null }); go('cvote', 20); }
  function voteResult() {
    const c = D().sec, cnt = {}; Object.values(c.now).forEach(id => cnt[id] = (cnt[id] || 0) + 1);
    for (const [id, n] of Object.entries(cnt)) c.votes[id] = (c.votes[id] || 0) + n;
    P().title = c.qs[c.qi][1]; P().top = Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 3); show.hit(1); go('cres', 7);
  }
  function nominees() {
    const v = D().sec.votes, able = shuffle(here().map(p => p.id)).sort((a, b) => (v[b] || 0) - (v[a] || 0));
    if (cfg().caps === 'vote') return crown(able.slice(0, nT()));
    P().cg = nextCapGame(); P().noms = cfg().caps === 'hang' ? able : able.slice(0, Math.min(able.length, nT() * 2)); go('cnoms');
  }
  function hangStart() { const p = P(); p.alive = p.noms.slice(); p.fin = []; D().sec.t0 = now(); D().sec.pos = {}; go('hang', 64); }
  // somebody crossed the line; the race is over once there is a captain for every team
  function crossed(pid) {
    const p = P(); if (D().step !== 'hang' || !p.noms.includes(pid) || p.fin.includes(pid) || p.fin.length >= nT()) return;
    p.fin.push(pid); D().sec.pos[pid] = 1; fx.sound('capture'); show.hit(.7);
    if (p.fin.length >= Math.min(nT(), p.noms.length)) after.push(setTimeout(() => D()?.step === 'hang' && hangEnd(), 2200));
    ctx.changed(); refresh();
  }
  function hangEnd() { show.stopRiser(); const p = P(), at = D().sec.pos; D().end = 0; crown(p.fin.concat(p.noms.filter(id => !p.fin.includes(id)).sort((a, b) => (at[b] || 0) - (at[a] || 0))).slice(0, nT())); }
  function hangTick() { if (now() - D().sec.t0 > 4000 && !D().sec.go) { D().sec.go = 1; show.hit(1); show.riser(.5); refresh(); } }
  function crown(ids) { ids = ids.filter(id => !pl(id)?.left); S().teams.forEach((t, i) => { if (ids[i]) { t.cap = ids[i]; pl(ids[i]).team = t.id; } }); P().caps = S().teams.map(t => [t.id, t.cap]); win(); go('ccaps'); }
  const pool = () => Object.values(S().players).filter(p => !p.team && !p.left).map(p => p.id);
  const roster = () => { P().rosters = S().teams.map(t => [t.id, members(t.id).map(p => p.id)]); };
  function draftNext() {
    const left = pool(), T = S().teams, c = D().sec; roster();
    if (!left.length) { win(); return go('cdone'); }
    const small = Math.min(...T.map(t => members(t.id).length));
    c.dn = (c.dn ?? -1) + 1; P().pool = left;
    if (left.length <= T.length && left.every(id => !pl(id).manual)) { // the last ones standing choose their own captain
      P().chooser = left[0]; P().open = T.filter(t => members(t.id).length === small).map(t => t.id); return go('free', 15);
    }
    // snake order: 1 2 3 4, then 4 3 2 1
    const row = Math.floor(c.dn / T.length), i = c.dn % T.length; P().turn = T[row % 2 ? T.length - 1 - i : i].id; go('draft', 20);
  }
  function drafted(pid, tid) { pl(pid).team = tid; P().last = [pid, tid]; fx.sound('capture'); draftNext(); }
  // fill every open seat at random (host skip)
  function autofill() { const T = S().teams; shuffle(pool()).forEach(id => { pl(id).team = T.slice().sort((a, b) => members(a.id).length - members(b.id).length)[0].id; }); T.forEach(t => { if (!t.cap || pl(t.cap)?.team !== t.id) t.cap = phones(t.id)[0]?.id; }); }

  // ---------- Quick Fire: the opening run of tiny games ----------
  const wantsBlitz = () => S().game === 'night' && cfg().blitz !== false && here().length >= 2 && (!teams() || sides().length > 1);
  function blitz(cb) { done = cb; const list = makeRun(); start('blitz', 'bintro', 0, { of: list.length, tot: {} }, { list, i: -1 }); show.hit(.8); }
  function blitzNext() { const s = D().sec, p = P(); s.i++; if (s.i >= s.list.length) { sides().forEach(id => p.tot[id] && give(id, p.tot[id])); win(); return go('result'); } s.got = {}; s.t0 = 0; Object.assign(p, { m: publicPart(s.list[s.i]), n: s.i + 1, res: null }); show.hit(.5); go('bgo', 3.2); }
  function blitzPlay() { const m = P().m; D().sec.t0 = now(); go('bq', m.s + .9); D().end = now() + (m.s + .9) * 1000; }
  function blitzRes() {
    const s = D().sec, p = P(), m = s.list[s.i], ids = here().map(x => x.id), r = judge(m, s.got, ids, nm); p.was = { ...p.tot }; p.add = {};
    sides().forEach(t => { const mine = teams() ? ids.filter(id => pl(id).team === t) : [t]; const x = mine.length ? Math.round(mine.reduce((a, id) => a + (r.out[id] || 0), 0) / mine.length * 10) * 10 : 0; p.add[t] = x; p.tot[t] = (p.tot[t] || 0) + x; });
    s.rows = r.rows || []; s.sad = r.sad; p.res = { big: r.big, line: r.line, v: r.v, rk: r.rk, of: r.of, ans: r.ans, win: r.win }; fx.sound('hold'); go('bres', 5.2);
  }

  // ---------- which twist, and when ----------
  // the night builds: everybody moves, then somebody goes home, then lies, then duels, and the big steals come last
  const ACTS = [['freeze', 'floor'], ['cut'], ['faker', 'circle'], ['fuse', 'pact'], ['offer', 'split', 'vault']];
  function can(k) {
    const sd = sides(), n = here().length;
    if (k === 'cut') return teams() && sd.length > 1 && sd.every(t => phones(t).filter(p => !p.out).length >= 3) && S().ri >= 1;
    if (k === 'fuse') return teams() ? sd.length > 1 && sd.every(t => phones(t).filter(p => !p.out).length >= 2) : n >= 3;
    if (k === 'circle') return n >= 5;
    if (k === 'rise') return teams() && !teamOf(FALL) && fallen().length >= 2 && sides().every(t => phones(t).filter(p => !fallen().includes(p.id)).length >= 2);
    if (k === 'faker') return n >= 5 && sd.length > 1;
    if (k === 'floor') return n >= 4; if (k === 'freeze') return n >= 2;
    if (k === 'split') return sd.length >= 2;
    if (k === 'offer') return teams() ? sd.length > 1 && !!traitor() : n >= 3;
    if (k === 'vault') return sd.length >= 2 && score(ranked()[0]) > 0;
    if (k === 'pact') return n >= 4 && sd.length > 1;
  }
  const roundsLeft = () => S().tp ? S().tp.total - S().tp.i : S().plan.length - S().ri - 1;
  const lastNext = () => S().tp ? S().tp.i === S().tp.total - 1 : S().ri + 2 === S().plan.length;
  // called when the host moves on from the leaderboard; returns true when something plays first
  function between(cb, more) {
    const c = cfg();
    if (S().bets) { settle(cb); return true; }
    if (!more) return false;
    if (c.allin && lastNext() && sides().length > 1 && Math.max(...sides().map(score)) > 0) { Object.values(S().players).forEach(p => delete p.out); allinStart(cb); return true; }
    // a second Cut, two rounds after the first knockout. Its players can become The Fallen, which happens once a night (see pathStart)
    if (c.twists !== 'off' && S().sdfellAt != null && !S().sdcut2 && !teamOf(FALL) && roundsLeft() >= 2 && S().ri >= S().sdfellAt + (roundsLeft() <= 3 ? 1 : 2) && can('cut')) { S().sdcut2 = true; play('cut', cb); return true; }
    if (c.twists === 'off' || (c.twists === 'some' && S().ri % 2 === 0 && S().ri > 0)) return false;
    const inBag = k => k !== 'rise' && can(k); // The Comeback has its own moment, above
    let bag = (S().sdbag || []).filter(inBag); if (!bag.length) bag = ACTS.flatMap(x => shuffle(x)).filter(inBag);
    if (!bag.length) return false;
    // a team night always gets its first elimination early
    let k = bag[0]; if (!S().sdcut && can('cut')) k = 'cut'; if (k === 'cut') S().sdcut = true;
    else if (!S().sdfake && S().ri >= 2 && can('faker')) k = 'faker'; if (k === 'faker') S().sdfake = true; // the best talker of the lot, so it always gets played
    S().sdbag = bag.filter(x => x !== k); play(k, cb); return true;
  }
  // the names and numbers the three pictures talk about
  const facts = (k, u) => { const r = ranked(); return { teams: teams(), led: !!led(), last: label(r[r.length - 1]), first: label(r[0]), lim: Math.max(2, Math.round(here().length / 4)), prize: fmt(u * 3) }; };
  const safe = c => Object.fromEntries(Object.entries(c).map(([k, v]) => [k, typeof v === 'string' ? esc(v) : v]));
  function play(kind, cb) { done = cb; const u = unit(), r = ranked(); start(kind, 'intro', 0, { u, c: facts(kind, u), ...(kind === 'vault' ? { thief: r[r.length - 1], target: r[0], loot: Math.round(Math.min(score(r[0]), Math.max(u, score(r[0]) * .15)) / 10) * 10 } : {}) }); show.hit(1); fx.sound('event'); }
  function begin() {
    const k = D().kind, u = P().u, r = ranked();
    if (k === 'cut') { D().sec.pick = {}; go('choose', 30); }
    if (k === 'floor') { const ids = here().map(p => p.id); Object.assign(P(), { alive: ids, all: ids, fallen: [], rd: 0 }); floorRound(); }
    if (k === 'freeze') { const ids = here().map(p => p.id); Object.assign(P(), { all: ids, light: 'ready', out: [], safe: [] }); D().sec = { pos: {}, next: now() + 4000 }; go('run', 64); }
    if (k === 'split') { const last = r[r.length - 1], rest = r.slice(0, -1); Object.assign(P(), { a: teams() ? r[0] : pick(rest), b: last, pot: u * 3 }); D().sec.c = {}; D().sec.bet = {}; go('choose', 45); }
    if (k === 'offer') { const who = teams() ? traitor() : pick(here()).id; Object.assign(P(), { who, home: teams() ? pl(who).team : null, rival: teams() ? r[r.length - 1] : null, i: 0, amts: OFFERS.map(x => Math.round(x * u / 50) * 50) }); go('offer', 12); }
    if (k === 'faker') { const id = pick(here()).id, salt = String(Math.random()).slice(2, 8); Object.assign(P(), { salt, fk: tag(id + salt), rd: 0, of: 2 }); Object.assign(D().sec, { id, v: {}, qs: pickFakes(shuffle) }); fakeRound(); }
    if (k === 'rise') {
      const ids = fallen(), base = Math.min(...r.map(score)); S().teams.push({ id: FALL, name: 'The Fallen', color: '#c3cfe2' });
      ids.forEach(id => { delete pl(id).out; pl(id).team = FALL; }); S().teams.forEach(t => { if (t.cap && pl(t.cap)?.team !== t.id) t.cap = phones(t.id).sort((a, b) => b.score - a.score)[0]?.id; });
      teamOf(FALL).cap = ids.slice().sort((a, b) => pl(b).score - pl(a).score)[0]; S().teamPts[FALL] = base;
      Object.assign(P(), { crew: ids, base }); D().sec.n = {}; show.crowd(3, .2); go('rcrew', 8);
    }
    if (k === 'circle') { P().lim = P().c.lim; D().sec.in = {}; go('choose', 25); }
    if (k === 'fuse') { if (teams()) { D().sec.pick = {}; go('champ', 25); } else fuseStart(here().map(x => x.id)); }
    if (k === 'vault') { D().sec.bet = {}; go('hide', 25); }
    if (k === 'pact') { D().sec.p = {}; go('choose', 40); }
  }
  // someone on the leading team, not its captain, so the captain has to keep them
  function traitor() { const r = ranked(); for (const t of r.slice(0, -1)) { const m = phones(t).filter(p => !p.out && p.id !== teamOf(t).cap); if (phones(t).length >= 3 && m.length) { const x = D()?.sec?.tr; return x && m.some(p => p.id === x) ? x : pick(m).id; } } return null; }

  // survivors share the prize; team shares go by how much of the team survived, so a big team has no edge
  function payout(surv, all) {
    surv.forEach(id => count(S(), id, 'alive')); all.filter(id => !surv.includes(id)).forEach(id => count(S(), id, 'out'));
    const u = P().u, stash = u * .5 * (all.length - surv.length); P().stash = Math.round(stash); if (!surv.length) return;
    if (!teams()) { surv.forEach(id => give(id, u * .5 + stash / surv.length)); return; }
    const w = sides().map(t => { const n = all.filter(id => pl(id)?.team === t).length; return [t, n ? surv.filter(id => pl(id)?.team === t).length / n : 0]; }), sum = w.reduce((s, x) => s + x[1], 0) || 1, cap = Math.min(stash, u * 3);
    P().stash = Math.round(cap); w.forEach(([t, x]) => x && give(t, u * .5 * x + cap * x / sum));
  }

  // taps per person, so four people can beat twenty
  const riseAvg = () => { const n = D().sec.n, c = P().crew, avg = l => l.length ? l.reduce((s, id) => s + (n[id] || 0), 0) / l.length : 0; return [avg(c), avg(here().map(x => x.id).filter(id => !c.includes(id)))]; };
  const riseHTML = () => { const [a, b] = D().step === 'result' ? [P().a, P().b] : riseAvg(), g = a + b ? a / (a + b) : .5; return `<div class="sdrise" style="--g:${Math.max(.06, Math.min(.94, .5 + (g - .5) * 2.4))}"><i></i><b>The Fallen<small>${Math.round(a)} taps each</small></b><b>Everyone else<small>${Math.round(b)} taps each</small></b></div>${riseTop()}`; };
  const riseTop = () => { const n = D().sec?.n; if (!n) return ''; const t = Object.entries(n).filter(([id, v]) => v > 0 && pl(id)).sort((a, b) => b[1] - a[1]).slice(0, 3); return t.length ? `<p class="sdfast">${ic('hand')}<span>Fastest hands: ${t.map(([id, v]) => `<b>${esc(nm(id))}</b> ${v}`).join(', ')}</span></p>` : ''; };

  // ---------- The Faker ----------
  function fakeRound() { const p = P(), [how, q] = D().sec.qs[p.rd]; p.rd++; Object.assign(p, { how, q }); go('fq', 11); }
  function fakeEnd() {
    const p = P(), s = D().sec, cnt = {}; Object.values(s.v).forEach(id => cnt[id] = (cnt[id] || 0) + 1);
    p.top = Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 3); const got = cnt[s.id] || 0;
    beats(2, 2400, () => {
      p.who = s.id; p.got = got; p.caught = got >= 2 && got === p.top[0][1]; const home = mySide(s.id);
      if (!p.caught) { count(S(), s.id, 'liar'); give(home, p.u * 1.2); show.crowd(3, .2); return fx.sound('broken'); }
      if (teams()) sides().filter(t => t !== home).forEach(t => { const m = phones(t), r = m.filter(x => s.v[x.id] === s.id).length; if (r) give(t, p.u * (.3 + .6 * r / m.length)); });
      else Object.entries(s.v).forEach(([id, x]) => x === s.id && give(id, p.u * .6)); win();
    });
  }

  // ---------- Crowded Floor ----------
  function floorRound() { const p = P(), n = p.alive.length; p.rd++; p.k = Math.max(2, Math.min(5, Math.ceil(n / 3) + 1)); p.dark = false; p.at = {}; p.broke = null; D().sec.at = {}; go('stand', p.ties ? 8 : p.rd === 1 ? 20 : 15); }
  function floorDrop() {
    const p = P(), s = D().sec, cnt = Array(p.k).fill(0); p.at = { ...s.at };
    // whoever didn't pick is put on a random floor, so only the floor decides who falls
    p.alive.forEach(id => { s.at[id] ??= Math.floor(Math.random() * p.k); cnt[s.at[id]]++; }); p.at = { ...s.at };
    // only one floor ever falls. A tie means everyone picks again; after three ties in a row one of the tied floors goes
    const max = Math.max(...cnt), busy = cnt.map((c, i) => c === max ? i : -1).filter(i => i >= 0); p.tie = busy.length > 1 && (p.ties = (p.ties || 0) + 1) <= 3; if (!p.tie) p.ties = 0;
    p.broke = p.tie ? [] : [pick(busy)]; p.fell = p.alive.filter(id => p.broke.includes(s.at[id])); if (!p.tie) (s.hist ||= []).push([`Floor ${LETTERS[p.broke[0]]} fell`, p.fell]); p.alive = p.alive.filter(id => !p.fell.includes(id)); p.fallen = [...p.fallen, ...p.fell];
    if (p.tie) { fx.sound('tick'); return go('drop', 4); }
    show.hit(1.2); fx.sound('boom'); go('drop', 6);
  }
  function floorNext() { const p = P(); if (p.tie) { p.rd--; return floorRound(); } if (p.alive.length <= Math.max(1, Math.floor(p.all.length / 6)) || p.rd >= 5) { payout(p.alive, p.all); if (p.alive.length) win(); return go('result'); } floorRound(); }

  // ---------- The Clock Is Watching ----------
  function freezeTick() {
    const p = P(), s = D().sec, t = now(); if (p.over) return;
    // the phones say when someone starts and stops; in between the TV moves them itself, so there is no lag
    for (const id in s.mv || {}) { const m = s.mv[id]; s.pos[id] = Math.min(.97, m.x + (m.on ? Math.min(6000, t - m.t) / 1000 / CROSS : 0)); } moveRun();
    if (t >= s.next) {
      if (p.light === 'ready' || p.light === 'red') { p.light = 'go'; s.next = t + 1600 + Math.random() * 3000; show.stopRiser(); fx.sound('q'); }
      else if (p.light === 'go') { p.light = 'turn'; s.next = t + 800; fx.sound('hurry'); }
      else { p.light = 'red'; s.next = t + 1600 + Math.random() * 1400; show.hit(1); }
      S().save?.(); ctx.now(); refresh();
    }
    if (p.all.every(id => p.out.includes(id) || p.safe.includes(id))) freezeEnd();
  }
  function freezeEnd() { const p = P(); if (p.over) return; p.over = true; show.stopRiser(); payout(p.safe, p.all); if (p.safe.length) { give(mySide(p.safe[0]), p.u * .3); win(); } go('result'); }

  // ---------- Last Nerve ----------
  function fuseStart(ids) { Object.assign(P(), { champs: ids, drops: [], blown: false }); D().sec = { t0: now() + 4000, blow: now() + 4000 + 9000 + Math.random() * 21000 }; go('fuse'); }
  const potNow = () => Math.round(P().u * (.5 + Math.max(0, now() - D().sec.t0) / 14000) / 10) * 10;
  function fuseTick() {
    const p = P(), s = D().sec, t = now(); if (p.blown) return; const el = $('#sdpot'); if (el && t > s.t0) el.textContent = fmt(potNow());
    if (t > s.t0 && t - (s.hb || 0) > Math.max(280, 1000 - (t - s.t0) / 32)) { s.hb = t; show.heart(Math.min(1, (t - s.t0) / 24000)); }
    if (t >= s.blow) return blast(true); if (p.drops.length === p.champs.length) blast(false);
  }
  // a let-go already on its way when it blows still counts
  function blast(boom) {
    const p = P(); p.blown = true; p.boom = boom; const pot = potNow(); if (boom) { fx.sound('boom'); show.hit(1.4); $('#sdfuse')?.classList.add('boom'); }
    after.push(setTimeout(() => { if (D()?.step !== 'fuse') return;
      p.burned = p.champs.filter(id => !p.drops.includes(id)); p.win = p.drops[p.drops.length - 1] || null; p.pot = pot;
      if (p.win) { give(mySide(p.win), pot); win(); }
      p.burned.forEach(id => { if (!teams()) return give(id, -p.u * .5); if (pl(id)) knockOut(id, 'Held on too long in Last Nerve'); }); go('result');
    }, boom ? 1100 : 600));
  }
  function knockOut(id, how = 'Knocked out', by = null) { (S().sdko ||= {})[id] = { how, by }; (P().gone ||= []).push(id); S().sdfellAt ??= S().ri; count(S(), id, 'out'); const t = pl(id).team; pl(id).out = S().ri + 1; if (teamOf(t)?.cap === id) teamOf(t).cap = phones(t).filter(x => !x.out).sort((a, b) => b.score - a.score)[0]?.id; }

  // ---------- All In ----------
  function allinStart(cb) { done = cb; start('allin', 'intro', 0, { u: unit(), c: facts('allin', 0) }, { bet: {} }); show.hit(1); fx.sound('event'); }
  function settle(cb) {
    const b = S().bets, gain = id => score(id) - (b.snap[id] || 0), order = sides().filter(id => b.bet[id] != null).sort((x, y) => gain(y) - gain(x)), cut = Math.max(1, Math.floor(order.length / 2)); S().bets = null; done = cb;
    start('allin', 'result', 0, { u: unit(), rows: [] });
    P().rows = order.map((id, i) => { const pct = b.bet[id], amt = Math.round((b.snap[id] || 0) * pct / 100 / 10) * 10, won = i < cut; if (amt) give(id, won ? amt : -amt); return [id, pct, won ? amt : -amt, i + 1]; });
    win(); ctx.changed(); ctx.render();
  }

  // ---------- three ways back for knocked-out players; the game picks one after each knockout ----------
  const size = t => phones(t).length;
  // the team that needs help most gets to make the offer, for someone whose own team can spare them
  function offerFor() { for (const t of ranked().reverse()) { const c = here().filter(p => p.out && p.team !== t && p.team !== FALL && size(p.team) >= Math.max(3, size(t))).map(p => p.id); if (c.length && phones(t).some(p => !p.out)) return { t, c }; } return null; }
  function pathStart() {
    const d = D(); if (!teams() || !TWISTS[d.kind] && d.kind !== 'power' || d.kind === 'rise') return false;
    const out = here().filter(p => p.out === S().ri + 1).map(p => p.id); if (!out.length) return false;
    const r = ranked().map(score), lead = r[0] ? (r[0] - r.at(-1)) / r[0] : 0, seen = S().sdpaths ||= [], off = offerFor();
    const fall = fallen().length >= 3 && can('rise') && roundsLeft() >= 2, want = cfg().path;
    // the first time it's a smaller path: an offer when the race is close, because one player can tip it, otherwise fight back. The Fallen come later, when everyone knows what being out means (or now, if the night is short)
    let path = fall && (seen.length || roundsLeft() <= 3) ? 'fallen' : off && seen.at(-1) !== 'offer' && (seen.length || lead < .5) ? 'offer' : 'fight';
    if (want === 'fight' || want === 'fallen' && fall || want === 'offer' && off) path = want;
    if (TWISTS[d.kind]) roadTwist(S(), d.kind, P().gains); // the road on the leaderboard still shows the twist
    seen.push(path); start('path', 'pwhich', 6, { path, out, ...(path === 'offer' ? { rival: off.t, cand: off.c.slice(0, 8) } : {}) }); show.riser(.4); return true;
  }
  function pathGo() {
    const p = P(), cb = done; show.stopRiser(); show.hit(1.1);
    if (p.path === 'fallen' && can('rise')) return play('rise', cb);
    return p.path === 'offer' ? go('pask', 20) : go('pfight', 9);
  }
  function pathAnswer(yes) { const p = P(), x = pl(p.who); p.home = x?.team; p.took = !!(yes && x); if (p.took) { x.team = p.rival; delete x.out; count(S(), p.who, 'traitor'); show.crowd(3, .2); } fx.sound(p.took ? 'broken' : 'hold'); show.hit(1); go('pdone', 9); }

  // ---------- power cards: the winner of a twist changes the next game ----------
  function powerStart() {
    if (!POWER_ON) return false;
    const d = D(); if (!teams() || !TWISTS[d.kind] || d.kind === 'rise' || sides().length < 2) return false;
    const g = {}; (P().gains || []).forEach(([id, x]) => g[id] = (g[id] || 0) + x);
    const top = sides().filter(id => g[id] > 0).sort((a, b) => g[b] - g[a])[0], w = top || ranked().at(-1);
    const free = t => phones(t).filter(p => p.id !== teamOf(t).cap && !p.out), rivals = sides().filter(t => t !== w), ok = k => k === 'bench' ? rivals.some(t => free(t).length > 1) : k === 'swap' ? free(w).length && rivals.some(t => free(t).length) : true;
    const cards = shuffle(Object.keys(POWERS).filter(ok)).slice(0, 3); if (!cards.some(k => POWERS[k].target)) cards[0] = 'thief';
    start('power', 'pw', 25, { w, won: !!top, cards, rivals }); show.hit(1); return true;
  }
  function cardPicked(k) { const p = P(); p.card = k; show.hit(.7); if (!POWERS[k].target) return powerDo(null); if (['swap', 'bench'].includes(k)) p.rivals = p.rivals.filter(t => phones(t).some(x => x.id !== teamOf(t).cap && !x.out)); go('pwt', 20); }
  function powerDo(to) {
    const p = P(), w = p.w, k = p.card, by = (a, b) => b.score - a.score, free = t => phones(t).filter(x => x.id !== teamOf(t).cap && !x.out).sort(by); p.to = to; p.who = [];
    if (k === 'swap') { const a = free(to)[0], b = free(w).at(-1); if (a && b) { a.team = w; b.team = to; p.who = [a.id, b.id]; } }
    else if (k === 'bench') { const a = free(to)[0]; if (a) { knockOut(a.id, `Benched by ${label(w)}`); p.who = [a.id]; } }
    else S().fx = { k, by: w, to, ri: S().ri + 1 };
    fx.sound('event'); show.hit(1.2); show.crowd(3, .16); go('pwres');
  }

  // ---------- time ran out, or everyone has answered ----------
  function timeout() {
    const d = D(), p = P(), s = d.sec, k = d.kind, st = d.step;
    if (st === 'pwhich') return pathGo(); if (st === 'pask') { p.who ??= p.cand.slice().sort((a, b) => (pl(b)?.score || 0) - (pl(a)?.score || 0))[0]; return go('pans', 20); } if (st === 'pans') return pathAnswer(false); if (st === 'pfight' || st === 'pdone') return finish();
    if (st === 'pw') return cardPicked(pick(p.cards)); if (st === 'pwt') return powerDo(pick(p.rivals));
    if (st === 'bgo') return blitzPlay(); if (st === 'bq') return blitzRes(); if (st === 'bres') return blitzNext();
    if (st === 'cvote') return voteResult(); if (st === 'cres') return nextVote(); if (st === 'hang') return hangEnd();
    if (st === 'draft') return drafted(pick(pool()), p.turn); if (st === 'free') return drafted(p.chooser, pick(p.open));
    if (k === 'cut') {
      p.cuts = sides().map(t => [t, s.pick[t] || capOf(t) || phones(t)[0].id, !s.pick[t]]);
      beats(p.cuts.length, 2200, () => { const by = Object.fromEntries(p.cuts.map(([t]) => [t, capOf(t)])); p.cuts.forEach(([t, id]) => { if (pl(id)) knockOut(id, 'Cut', by[t]); }); }); return;
    }
    if (k === 'circle') {
      p.inside = shuffle(Object.keys(s.in).filter(id => s.in[id] === 1 && pl(id))); p.nb = Math.max(1, Math.min(14, p.inside.length));
      return beats(p.nb, 480, () => { const held = p.inside.length && p.inside.length <= p.lim; p.inside.forEach(id => give(mySide(id), p.u * (held ? teams() ? .5 : .8 : teams() ? -.2 : -.4))); if (held) win(); else if (p.inside.length) fx.sound('broken'); say(held ? 'circlewin' : p.inside.length ? 'circlelose' : ''); });
    }
    if (k === 'fuse') { if (st === 'champ') fuseStart(sides().map(t => s.pick[t] || (capOf(t) || phones(t).find(x => !x.out)?.id)).filter(Boolean)); return; }
    if (k === 'rise') {
      if (st === 'rcrew') { show.riser(.5); return go('rget', 3); }
      if (st === 'rget') { show.stopRiser(); show.hit(1.2); return go('rtap', 12); }
      if (st !== 'rtap') return; const [a, b] = riseAvg(); p.a = Math.round(a); p.b = Math.round(b); p.won = a > b;
      return beats(1, 2200, () => { if (p.won) { let sum = 0; S().teams.filter(t => t.id !== FALL).forEach(t => { const x = Math.round(score(t.id) * .1 / 10) * 10; if (x) { give(t.id, -x); sum += x; } }); give(FALL, sum); p.got = sum; } win(); });
    }
    if (k === 'faker') return st === 'fq' ? go('fgo', 4) : st === 'fgo' ? (show.hit(1.2), go('fshow', 15)) : st === 'fshow' ? p.rd < p.of ? fakeRound() : go('fvote', 35) : st === 'fvote' ? fakeEnd() : 0;
    if (k === 'floor') return st === 'stand' ? floorDrop() : floorNext();
    if (k === 'freeze') return freezeEnd();
    if (k === 'split') {
      p.ca = s.c[p.a] || 'share'; p.cb = s.c[p.b] || 'share'; const n = (p.ca === 'snatch') + (p.cb === 'snatch');
      return beats(2, 2600, () => {
        if (!n) { give(p.a, p.pot / 2); give(p.b, p.pot / 2); win(); } else if (n === 1) { const w = p.ca === 'snatch' ? p.a : p.b; count(S(), teams() ? capOf(w) : w, 'traitor'); give(p.ca === 'snatch' ? p.a : p.b, p.pot); fx.sound('broken'); } else fx.sound('wrong');
        const right = Object.entries(s.bet).filter(([, v]) => v === n).map(([id]) => id); p.right = right;
        if (teams()) sides().filter(t => t !== p.a && t !== p.b).forEach(t => { const m = phones(t).length, r = right.filter(id => pl(id)?.team === t).length; if (r) give(t, p.u * .5 * r / m); }); else right.forEach(id => give(id, p.u * .4));
      });
    }
    if (k === 'offer') { if (st !== 'offer') return; if (p.i < p.amts.length - 1) { p.i++; show.riser(p.i / 5); return go('offer', 12); } p.took = false; show.stopRiser(); if (teams()) give(p.home, p.u); else here().forEach(x => give(x.id, p.u * .5)); win(); return go('result'); }
    if (k === 'vault') {
      if (st === 'hide') { s.alarm ??= Math.floor(Math.random() * 3); return go('claim', 20); }
      if (st === 'claim') { p.claim ??= Math.floor(Math.random() * 3); return go('crack', 45); }
      if (st === 'crack') { p.open = s.open ?? Math.floor(Math.random() * 3); return beats(1, 2800, () => { p.alarm = s.alarm; p.caught = p.open === s.alarm; if (p.caught) { give(p.target, p.u * 1.2); fx.sound('broken'); } else { p.amt = p.loot; give(p.target, -p.amt); give(p.thief, p.amt); win(); }
        // everyone who watched guessed how it would end
        const right = Object.entries(s.bet || {}).filter(([id, v]) => pl(id) && v === (p.caught ? 1 : 0)).map(([id]) => id); p.right = right;
        if (teams()) sides().filter(t => t !== p.thief && t !== p.target).forEach(t => { const m = phones(t).length, n = right.filter(id => pl(id).team === t).length; if (n) give(t, p.u * .5 * n / m); }); else right.forEach(id => give(id, p.u * .4)); }); }
    }
    if (k === 'pact') {
      const pairs = [], played = {}; for (const [a, b] of Object.entries(s.p)) { if (s.p[b] === a) { if (a < b) pairs.push([a, b]); } else played[b] = (played[b] || 0) + 1; }
      p.pairs = pairs; p.played = Object.entries(played).sort((a, b) => b[1] - a[1]).slice(0, 5);
      const add = {}; const plus = (id, x) => { const sd = mySide(id); if (sd) add[sd] = (add[sd] || 0) + x / (teams() ? Math.max(1, phones(sd).length) * .5 : 1); };
      pairs.forEach(([a, b]) => { plus(a, p.u); plus(b, p.u); }); Object.entries(played).forEach(([id, n]) => plus(id, p.u * .25 * n));
      return beats(1, 1800, () => { Object.entries(add).forEach(([id, x]) => give(id, x)); win(); });
    }
    if (k === 'allin') { const bet = {}; sides().forEach(id => bet[id] = s.bet[id] ?? 10); S().bets = { bet, snap: Object.fromEntries(sides().map(id => [id, score(id)])) }; return finish(); }
  }

  // ---------- phones ----------
  function onMsg(pid, m) {
    const d = D(); if (S().phase !== 'sd' || !d) return; const p = P(), s = d.sec, k = d.kind, st = d.step, v = m.v;
    if (m.k === 'pos' && st === 'hang') { if (p.noms.includes(pid) && !p.fin.includes(pid) && Number.isFinite(v)) { s.pos[pid] = Math.max(0, Math.min(1, v)); refresh(); } return; }
    if (m.k === 'mv') { if (st === 'run' && Array.isArray(v) && Number.isFinite(v[0]) && !p.safe.includes(pid) && !p.out.includes(pid)) { (s.mv ||= {})[pid] = { x: Math.max(0, Math.min(1, v[0])), on: !!v[1], t: now() }; moveRun(); } return; }
    if (m.k === 'pos') { if (st === 'run' && Number.isFinite(v)) { s.pos[pid] = Math.max(0, Math.min(1, v)); if (v >= 1 && !p.safe.includes(pid) && !p.out.includes(pid)) { p.safe.push(pid); fx.sound('hold'); } refresh(); } return; }
    if (m.k === 'caught') { if (st === 'run' && p.all.includes(pid) && !p.out.includes(pid) && !p.safe.includes(pid)) { p.out.push(pid); if (s.mv?.[pid]) { s.mv[pid].x = s.pos[pid] || 0; s.mv[pid].on = false; } fx.sound('out'); refresh(); } return; }
    // the first slip only costs the way back to the start
    if (m.k === 'slip') { if (st === 'run' && p.all.includes(pid) && !p.out.includes(pid) && !p.safe.includes(pid) && !(s.slip ||= []).includes(pid)) { s.slip.push(pid); s.pos[pid] = 0; (s.mv ||= {})[pid] = { x: 0, on: false, t: now() }; fx.sound('wrong'); refresh(); } return; }
    if (m.k === 'react') { cheer(pid, v); return; }
    if (k === 'path') { if (m.id !== d.id) return; if (st === 'pask' && acts(pid, p.rival) && p.cand.includes(v)) { p.who = v; go('pans', 20); } else if (st === 'pans' && pid === p.who && ['switch', 'stay'].includes(v)) pathAnswer(v === 'switch'); return; }
    if (k === 'power') { if (m.id !== d.id || !acts(pid, p.w)) return; if (st === 'pw' && p.cards.includes(v)) cardPicked(v); else if (st === 'pwt' && p.rivals.includes(v)) powerDo(v); return; }
    if (m.k === 'drop') { if (st === 'fuse' && p.champs.includes(pid) && !p.drops.includes(pid) && !(p.burned)) { p.drops.push(pid); fx.sound('out'); refresh(); } return; }
    if (m.k === 'fin') return st === 'hang' && now() - s.t0 > 6000 ? crossed(pid) : undefined;
    if (m.k === 'tap') { if (st === 'rtap' && m.id === d.id && Number.isFinite(v)) { s.n[pid] = Math.max(s.n[pid] || 0, Math.min(160, v)); refresh(); } return; }
    if (m.k === 'shove') { if (st === 'hang' && p.noms.includes(v) && !p.fin.includes(v) && !p.noms.includes(pid)) ctx.net().send({ t: 'shove', to: v, by: nm(pid) }); return; }
    if (m.id !== d.id) return; // a tap that belongs to an earlier step
    if (st === 'bq') { if (Number.isFinite(v) && !s.got[pid] && pl(pid)) { s.got[pid] = { v: Math.max(-1, Math.min(120, v)), at: Math.max(0, Math.min(1, (d.end - now()) / 1000 / p.m.s)) }; act(pid); if (here().every(x => s.got[x.id])) d.end = Math.min(d.end, now() + 500); refresh(); } return; }
    const isP = id => typeof id === 'string' && !!pl(id);
    if (st === 'cvote' && isP(v) && v !== pid) { s.now[pid] = v; act(pid); if (allIn(here().map(x => x.id))) soon(); refresh(); }
    else if (st === 'draft' && pid === (capOf(p.turn) || pid) && pl(pid).team === p.turn && isP(v) && !pl(v).team) return drafted(v, p.turn);
    else if (st === 'free' && pid === p.chooser && p.open.includes(v)) return drafted(pid, v);
    else if (k === 'cut' && st === 'choose') { const t = pl(pid).team; if (acts(pid, t) && isP(v) && pl(v).team === t && !pl(v).out) { s.pick[t] = v; act(pid); p.ready = Object.keys(s.pick); if (sides().every(x => s.pick[x])) soon(); refresh(); } }
    else if (st === 'fvote' && isP(v) && v !== pid) { s.v[pid] = v; act(pid); if (allIn(here().map(x => x.id))) soon(); refresh(); }
    else if (k === 'circle' && st === 'choose' && (v === 0 || v === 1)) { s.in[pid] = v; act(pid); refresh(); }
    else if (k === 'fuse' && st === 'champ') { const t = pl(pid).team; if (acts(pid, t) && isP(v) && pl(v).team === t && !pl(v).out) { s.pick[t] = v; act(pid); p.ready = Object.keys(s.pick); if (sides().every(x => s.pick[x])) soon(); refresh(); } }
    else if (k === 'floor' && st === 'stand' && Number.isInteger(v) && v >= 0 && v < p.k) { if (p.alive.includes(pid)) { s.at[pid] = v; if (!p.dark) { p.at = { ...s.at }; ctx.push(); } } act(pid); refresh(); }
    else if (k === 'split' && st === 'choose') { if ([p.a, p.b].includes(mySide(pid))) { if (acts(pid, mySide(pid)) && ['share', 'snatch'].includes(v)) { s.c[mySide(pid)] = v; act(pid); p.ready = Object.keys(s.c); refresh(); } } else if ([0, 1, 2].includes(v)) { s.bet[pid] = v; act(pid); refresh(); } }
    else if (k === 'offer' && st === 'offer' && pid === p.who && v === 'take') { p.took = true; count(S(), pid, 'traitor'); const a = p.amts[p.i]; show.stopRiser(); if (teams()) { pl(pid).team = p.rival; give(p.rival, a); } else { const o = here().filter(x => x.id !== pid); give(pid, a); o.forEach(x => give(x.id, -a / o.length)); } fx.sound('broken'); show.crowd(3, .2); return go('result'); }
    else if (k === 'offer' && st === 'offer' && pid !== p.who && ['go', 'stay'].includes(v)) { (s.crowd ||= {})[pid] = v; refresh(); }
    else if (k === 'vault') {
      if (st === 'crack' && mySide(pid) === p.thief && !acts(pid, p.thief) && [0, 1, 2].includes(v)) { (s.tips ||= {})[pid] = v; return refresh(); }
      if (st === 'hide' && acts(pid, p.target) && [0, 1, 2].includes(v)) { s.alarm = v; return go('claim', 20); }
      if (st === 'claim' && acts(pid, p.target) && [0, 1, 2].includes(v)) { p.claim = v; return go('crack', 45); }
      if (st === 'crack' && ![p.thief, p.target].includes(mySide(pid)) && [0, 1].includes(v)) { s.bet[pid] = v; act(pid); return; }
      if (st === 'crack' && acts(pid, p.thief) && [0, 1, 2].includes(v)) { s.open = v; d.end = 0; return timeout(); }
    }
    else if (k === 'pact' && st === 'choose' && isP(v) && v !== pid && mySide(v) !== mySide(pid)) { s.p[pid] = v; act(pid); refresh(); }
    else if (k === 'allin' && st === 'choose' && [0, 10, 25, 50].includes(v) && acts(pid, mySide(pid))) { s.bet[mySide(pid)] = v; act(pid); p.ready = Object.keys(s.bet); if (sides().every(x => s.bet[x] != null)) soon(); refresh(); }
  }
  function next() {
    const d = D(), st = d.step;
    if (st === 'pwres') return pathStart() || finish();
    if (st === 'bintro') return blitzNext();
    if (st === 'cintro') return cfg().caps === 'hang' ? nominees() : nextVote();
    if (st === 'cvote' || st === 'cres') { d.end = 0; return timeout(); }
    if (st === 'cnoms') return hangStart();
    if (st === 'ccaps') return draftNext();
    if (st === 'cdone') return finish();
    if (st === 'intro') return d.kind === 'allin' ? go('choose', 35) : begin();
    if (st === 'result') { if (P().beat != null && !busyDone()) return; if (teams() && P().gone?.length) { show.hit(.8); return go('still'); } return powerStart() || pathStart() || finish(); }
    if (st === 'still') return powerStart() || pathStart() || finish();
    if (d.end) { d.end = 0; timeout(); }
  }
  // anyone watching can throw a reaction onto the TV
  const CHEERS = [['flame', '#ff8a5c'], ['heart', '#ff6f91'], ['party-popper', '#e6b84c'], ['drama', '#b79cf2']], cheerAt = {};
  function cheer(pid, v) {
    const c = CHEERS[v]; if (!c || now() - (cheerAt[pid] || 0) < 1500) return; cheerAt[pid] = now(); count(S(), pid, 'cheer');
    let box = $('#sdair'); if (!box) { box = document.createElement('div'); box.id = 'sdair'; document.body.append(box); } if (box.childElementCount > 24) return;
    const e = document.createElement('span'); e.style.cssText = `left:${4 + Math.random() * 88}%;color:${c[1]}`; e.innerHTML = ic(c[0]) + `<b>${esc(nm(pid))}</b>`; box.append(e); setTimeout(() => e.remove(), 3200);
  }
  const busyDone = () => { const p = P(), k = D().kind; return k === 'cut' ? p.beat >= p.cuts.length : ['split', 'faker'].includes(k) ? p.beat >= 2 : k === 'circle' ? p.beat >= p.nb : ['vault', 'pact', 'rise'].includes(k) ? p.beat >= 1 : true; };
  function skip() { const cb = done; if (D().kind === 'caps') autofill(); if (D().kind === 'allin') S().bets = null; show.stopRiser(); stop(); cb?.(); }

  // after each round: remember the scores. Knocked-out players get back in during the games (koCheck in host.js)
  function onBoard() {
    const s = S(); if (s.sdri === s.ri) return; s.sdri = s.ri; ctx.changed();
  }
  function pub() { const d = D(); if (!d) return null; if (d.kind === 'circle' && d.step === 'result' && !busyDone()) { const { inside, gains, ...q } = d.pub; return { kind: d.kind, step: d.step, id: d.id, leftMs: 0, dur: 0, acted: [], ...q }; } const { gains, boom, ...p } = d.pub; return { kind: d.kind, step: d.step, id: d.id, leftMs: d.end ? Math.max(0, d.end - now()) : 0, dur: d.dur, acted: d.acted, ...p, at: undefined, gains: d.step === 'result' && (p.beat == null || busyDone()) ? gains : undefined, ...(d.kind === 'split' && p.beat < 2 ? { cb: undefined, ...(p.beat < 1 ? { ca: undefined } : {}) } : {}), ...(d.kind === 'cut' && d.step === 'result' ? { cuts: p.cuts.slice(0, p.beat) } : {}) }; }

  // ---------- the TV ----------
  const chip = (id, x = '') => `<span class="sdp ${x}" data-p="${esc(id)}" ${teams() && pl(id)?.team ? `style="--tc:${color(pl(id).team)}"` : ''}><span class="av bdy">${pl(id) ? buddy(pl(id), /gone|hang/.test(x) ? 'sad' : '') : ''}</span>${esc(nm(id))}</span>`;
  const side = (id, x = '') => teams() ? `<span class="tpill big ${x}" style="--tc:${color(id)}">${esc(label(id))}${teamOf(id)?.cap ? `<small>${ic('crown')}${esc(nm(teamOf(id).cap))}</small>` : ''}</span>` : chip(id, 'big ' + x);
  const clock = () => D().end ? `<div class="sdclock"><b id="sdt">${Math.ceil((D().end - now()) / 1000)}</b></div>` : '';
  const gains = () => { const g = {}; (P().gains || []).forEach(([id, x]) => g[id] = (g[id] || 0) + x); const l = Object.entries(g).filter(x => x[1]).sort((a, b) => b[1] - a[1]).slice(0, 12); return l.length ? `<div class="sdgains">${l.map(([id, x], i) => `<div style="--i:${i}">${side(id)}<b class="${x < 0 ? 'neg' : ''}">${x > 0 ? '+' : '−'}${fmt(Math.abs(x))}</b></div>`).join('')}</div>` : ''; };
  const acted = ids => `<p class="muted sdn">${ids.filter(id => D().acted.includes(id)).length} of ${ids.length} have chosen</p>`;
  const vault = (i, x) => `<div class="sdvault ${x}"><span>${ic(x === 'alarm' ? 'bell' : x === 'loot' ? 'coins' : 'lock')}</span><b>${i + 1}</b></div>`;
  const CLOCK = '<svg viewBox="0 0 200 200" class="sdeye" aria-hidden="true"><circle cx="100" cy="100" r="92" class="f"/><g class="t">' + Array.from({ length: 12 }, (_, i) => `<path d="M100 16v${i % 3 ? 8 : 15}" transform="rotate(${i * 30} 100 100)"/>`).join('') + '</g><g class="shut"><path d="M44 92q20 18 40 0M116 92q20 18 40 0"/></g><g class="open"><ellipse cx="64" cy="88" rx="24" ry="19"/><ellipse cx="136" cy="88" rx="24" ry="19"/><circle cx="64" cy="88" r="9"/><circle cx="136" cy="88" r="9"/></g><path class="m" d="M70 142q30 -14 60 0"/></svg>';
  function body() {
    const d = D(), p = P(), st = d.step, k = d.kind, T = TWISTS[k], N = here().map(x => x.id);
    if (st === 'intro') { const t = k === 'allin' ? { name: 'All In', icon: 'flame' } : T; return `<p class="kicker">${LIKES[k] || 'Twist'}</p><div class="twhead">${ic(t.icon)}<h1 class="mega sdname">${t.name}</h1></div>${stepsHTML(k, safe(p.c))}`; }
    if (k === 'path') {
      const WAYS = [['fight', 'undo-2', 'Fight back', 'Win your way in, same team'], ['offer', 'handshake', 'The Offer', 'Switch teams, or stay loyal'], ['fallen', 'flame', 'The Fallen', 'Come back as a new team']], crew = ids => `<div class="sdps">${ids.map(id => chip(id, 'big')).join('')}</div>`;
      if (st === 'pwhich') return `<p class="kicker">Knocked out, but not finished</p><h1 class="mega">How do they get back?</h1><div class="ways w${WAYS.findIndex(w => w[0] === p.path)}">${WAYS.map(([, i, n, t], j) => `<div style="--i:${j}">${ic(i)}<b>${n}</b><span>${t}</span></div>`).join('')}</div>${crew(p.out)}`;
      if (st === 'pfight') return `<div class="twhead">${ic('undo-2')}<h1 class="mega">Fight back</h1></div>${crew(fallen())}<p class="lede">Next game, one right answer or a finish in the top half puts you back on your team. Until then your points don't count.</p>`;
      if (st === 'pask') return `<div class="twhead">${ic('handshake')}<h1 class="mega">The Offer</h1></div>${side(p.rival)}${clock()}${crew(p.cand)}<p class="lede">${esc(label(p.rival))} can offer one of these players a place. Who do they want?</p>`;
      if (st === 'pans') return `<p class="kicker">${esc(label(p.rival))} want ${esc(nm(p.who))}</p><h1 class="mega">Switch or stay?</h1>${clock()}${chip(p.who, 'big')}<p class="lede">Switch to ${side(p.rival)} and be back in now, or stay with ${side(pl(p.who)?.team)} and fight back.</p>`;
      return `<p class="kicker">The Offer</p><h1 class="mega">${esc(nm(p.who))} ${p.took ? 'switches sides!' : 'stays loyal!'}</h1>${chip(p.who, 'big')}<p class="lede">${p.took ? `Back in, now playing for ${esc(label(p.rival))}.` : `Still out, and fighting to get back to ${esc(label(p.home))}.`}${fallen().filter(x => x !== p.who).length ? ' The others fight their way back in the next game.' : ''}</p>`;
    }
    if (k === 'power') { const c = POWERS[p.card];
      if (st === 'pw') return `<p class="kicker">${p.won ? `${esc(label(p.w))} won the twist` : `Nobody won, so last place gets it: ${esc(label(p.w))}`}</p><h1 class="mega">Power card!</h1>${clock()}<div class="pwcards">${p.cards.map((x, i) => `<div class="pwcard" style="--i:${i}">${ic(POWERS[x].icon)}<b>${POWERS[x].name}</b><span>${POWERS[x].how}</span></div>`).join('')}</div><p class="lede">It changes the next game. ${esc(label(p.w))}, choose on your phone.</p>`;
      if (st === 'pwt') return `<p class="kicker">${c.name}</p><h1 class="mega">Who gets it?</h1>${clock()}<div class="sdvs pwt">${p.rivals.map(t => side(t)).join('')}</div><p class="lede">Everyone else: beg. Loudly.</p>`;
      return `<div class="pwbig">${ic(c.icon)}</div><p class="kicker">${esc(label(p.w))} plays</p><h1 class="mega sdname">${c.name}</h1><p class="lede cghow">${esc(c.done(label(p.w), p.to ? label(p.to) : ''))}</p>${p.who.length ? `<div class="sdps">${p.who.map(id => `${chip(id, 'big ' + (p.card === 'bench' ? 'gone' : ''))}`).join(p.card === 'swap' ? ic('repeat') : '')}</div>` : ''}`; }
    if (st === 'bintro') return `<p class="kicker">Warm up</p><div class="sdicon">${ic('zap')}</div><h1 class="mega sdname">Quick Fire</h1><ol class="sdrules"><li style="--i:0">${p.of} tiny games, a few seconds each.</li><li style="--i:1">Look at the TV, then play on your phone.</li></ol>`;
    if (st === 'bgo') return `<div class="bzgo"><p class="kicker">${p.n} of ${p.of}</p><h1 class="mega">${esc(p.m.say)}</h1><p class="bztip">${esc(p.m.tip)}</p></div>`;
    if (st === 'bq') return `<div class="bztop"><h1 class="mega">${esc(p.m.say)}</h1></div>${tvArt(p.m)}<div class="bzbar"><i style="animation-duration:${p.m.s}s"></i></div>`;
    if (st === 'bres') return `<p class="kicker">${esc(p.m.say)}</p><h1 class="mega bzbig">${esc(p.res.big)}</h1><p class="lede">${esc(p.res.line)}</p>${tvAnswer(p.m, p.res.ans)}${bzWho()}${bzRace()}`;
    if (k === 'blitz') return `<p class="kicker">Quick Fire</p><h1 class="mega">${esc(label(Object.entries(p.tot).sort((a, b) => b[1] - a[1])[0]?.[0]))} ${teams() ? 'start on top' : 'starts on top'}</h1>${bzRace()}`;
    if (st === 'cintro') return `<p class="kicker">Before anything starts</p><div class="sdicon">${ic('crown')}</div><h1 class="mega sdname">${p.mode === 'hang' ? 'Fight to be captain' : 'Who deserves to lead?'}</h1><ol class="sdrules">${[p.mode !== 'hang' && 'Everyone votes on their phone. Votes are secret, results are not.', p.mode !== 'vote' && `${p.mode === 'hang' ? 'Everyone races' : 'The most voted players race'} in a quick game, a different one every time. The first ${p.n} to finish become captains.`, 'Captains take turns drafting their teams.'].filter(Boolean).map((r, i) => `<li style="--i:${i}">${r}</li>`).join('')}</ol>`;
    if (st === 'cvote') return `<p class="kicker">Vote ${p.qn} of ${p.qof}</p><h1 class="mega">${esc(p.q)}</h1>${clock()}<div id="sdlive">${acted(N)}</div>`;
    if (st === 'cres') return `<p class="kicker">${esc(p.q)}</p>${p.top.length ? `<div class="sdtop">${p.top.map(([id, n], i) => `<div class="t${i}" style="--i:${2 - i}"><span class="av huge">${avi(pl(id)?.av || '')}</span><b>${esc(nm(id))}</b><small>${n} vote${n > 1 ? 's' : ''}</small></div>`).join('')}</div><h1 class="mega sdlate">${esc(p.title)}: ${esc(nm(p.top[0][0]))}</h1>` : '<h1 class="mega">Nobody voted</h1>'}`;
    if (st === 'cnoms') { const g = CAPGAMES[p.cg]; return `<p class="kicker">${p.mode === 'hang' ? 'Everyone races' : 'The room has chosen its contenders'} · first ${nT()} become captains</p><div class="sdicon">${ic(g.icon)}</div><h1 class="mega">${g.name}</h1><p class="lede cghow">${g.how}</p><div class="sdps">${p.noms.map(id => chip(id, p.noms.length > 12 ? '' : 'big')).join('')}</div>${p.noms.length < N.length ? '<p class="lede">Everyone else: trip whoever you don\'t want in charge.</p>' : ''}`; }
    if (st === 'hang') return `<div class="sdwatch"><div><p class="kicker">${CAPGAMES[p.cg].name} · first ${nT()} become captains</p><h1 class="mega" id="sdh">${pitHead()}</h1></div></div><div class="sdlanes race ${p.noms.length > 12 ? 'two' : ''}" id="sdpit">${p.noms.map(id => `<div class="lane" data-l="${esc(id)}"><i class="run" style="left:0%">${chip(id)}</i><em></em></div>`).join('')}</div>`;
    if (st === 'ccaps') return `<p class="kicker">Your captains</p><div class="sdcaps">${p.caps.filter(c => c[1]).map(([t, id], i) => `<div style="--tc:${color(t)};--i:${i}">${ic('crown')}<span class="av huge">${avi(pl(id)?.av || '')}</span><b>${esc(nm(id))}</b><small>${esc(label(t))}</small></div>`).join('')}</div><p class="lede">Now they pick their teams.</p>`;
    if (st === 'draft' || st === 'free' || st === 'cdone') return `<p class="kicker">${st === 'cdone' ? 'The teams are set' : p.last ? `${esc(nm(p.last[0]))} joins ${esc(label(p.last[1]))}` : 'The draft'}</p><h1 class="mega">${st === 'cdone' ? 'Let the games begin' : st === 'free' ? `${esc(nm(p.chooser))}, pick your captain` : `${esc(nm(teamOf(p.turn).cap))} is picking`}</h1>${clock()}
      <div class="sdrost">${p.rosters.map(([t, ids]) => `<div class="${st === 'draft' && p.turn === t ? 'on' : ''}" style="--tc:${color(t)}"><b>${esc(label(t))}</b>${ids.map(id => `<span class="${teamOf(t).cap === id ? 'cap' : ''} ${p.last?.[0] === id ? 'new' : ''}"><i class="av">${avi(pl(id)?.av || '')}</i>${esc(nm(id))}${teamOf(t).cap === id ? ic('crown') : ''}</span>`).join('')}</div>`).join('')}</div>${st === 'cdone' ? '' : `<div class="sdps small">${p.pool.map(id => chip(id)).join('')}</div>`}`;
    if (st === 'still') return standHTML(S(), p.gone);
    if (k === 'cut') return st === 'choose' ? `<p class="kicker">${led() ? 'Captains' : 'Teams'}, choose</p><h1 class="mega">Who gets cut?</h1>${clock()}<div class="sdps" id="sdlive">${cutLive()}</div><p class="lede">Teammates: make your case. Loudly.</p>`
      : `<p class="kicker">The Cut</p><h1 class="mega">${busyDone() ? 'Out, for now' : 'And the player going out is…'}</h1><div class="sdcuts">${p.cuts.map(([t, id, self], i) => `<div class="${i < p.beat ? 'shown' : ''}" style="--tc:${color(t)}"><b>${esc(label(t))}</b>${i < p.beat ? `<span class="av huge">${avi(pl(id)?.av || '')}</span><strong>${esc(nm(id))}</strong><small>${self ? 'No choice was made' : 'Cut'}</small>` : '<span class="q">?</span>'}</div>`).join('')}</div>${busyDone() ? '<p class="lede">Out, but not finished. Next: how they get back.</p>' : ''}`;
    if (k === 'floor' && st !== 'result') return `<p class="kicker">Round ${p.rd} · ${st === 'drop' ? p.tie ? 'Tie' : `${p.fell.length} fell` : `${p.alive.length} still standing`}</p><h1 class="mega" id="sdh">${floorHead()}</h1>${st === 'drop' ? '' : clock()}<div class="sdfloors" id="sdlive" style="--k:${p.k}">${floorHTML()}</div>`;
    if (k === 'freeze' && st !== 'result') return `<div class="sdrun ${p.light}" id="sdrun"><div class="sdwatch">${CLOCK}<h1 class="mega" id="sdh">${lightTxt()}</h1>${clock()}</div><div class="sdlanes ${p.all.length > 12 ? 'two' : ''}" id="sdlanes">${p.all.map(id => `<div class="lane" data-l="${esc(id)}"><i class="run" style="left:0">${chip(id)}</i></div>`).join('')}</div></div>`;
    if ((k === 'floor' || k === 'freeze') && st === 'result') { const w = k === 'floor' ? p.alive : p.safe; return `<p class="kicker">${T.name}</p><h1 class="mega">${w.length ? `${w.length} survived` : 'Nobody survived'}</h1>${funnelHTML(k === 'floor' ? d.sec.hist || [] : [['Caught moving', p.all.filter(id => !w.includes(id))]], w, pl)}${w.length ? `<p class="lede">${p.all.length - w.length} fell, so the survivors share ${fmt(p.stash)} more.</p>` : '<p class="lede">The prize goes to no one.</p>'}${gains()}`; }
    if (k === 'split') { const r = st === 'result', c = (id, v, b) => `<div class="sdcard ${r && p.beat >= b ? v : ''}">${side(id)}<strong>${r ? p.beat >= b ? v === 'share' ? 'Share' : 'Snatch' : '?' : `<span data-r="${esc(id)}">${p.ready?.includes(id) ? 'Decided' : 'Thinking…'}</span>`}</strong></div>`;
      return `<p class="kicker">Share or Snatch</p><h1 class="mega">${r && p.beat >= 2 ? p.ca === p.cb ? p.ca === 'share' ? 'They kept their word' : 'Greed! Nobody gets it' : `${esc(label(p.ca === 'snatch' ? p.a : p.b))} took it all` : `${fmt(p.pot)} points on the table`}</h1>${clock()}<div class="sdvs">${c(p.a, p.ca, 1)}${c(p.b, p.cb, 2)}</div>${r ? p.beat >= 2 ? gains() : '' : `<p class="lede">Talk to each other. Out loud. You can change your choice until time runs out.${sides().length > 2 ? ' Everyone else: predict what happens for points.' : ''}</p>`}`; }
    if (k === 'offer') return st === 'offer' ? `<p class="kicker">Offer ${p.i + 1} of ${p.amts.length}</p><div class="sdcase">${ic('coins')}<b>${fmt(p.amts[p.i])}</b></div><h1 class="mega">${esc(nm(p.who))}, take it?</h1>${clock()}<div id="sdlive">${crowdHTML()}</div><p class="lede">${teams() ? `Take it and you leave ${side(p.home)} for ${side(p.rival)}, and bring the points with you. Refuse every offer and your team gets ${fmt(p.u)}.` : `Take it, and everyone else pays for it. Refuse every offer and the whole room gets ${fmt(p.u * .5)}.`}</p>`
      : `<p class="kicker">The Briefcase</p><h1 class="mega">${p.took ? 'Betrayal!' : 'Loyal to the end'}</h1>${chip(p.who, 'big')}<p class="lede">${p.took ? teams() ? `${esc(nm(p.who))} walked out on ${esc(label(p.home))} for ${fmt(p.amts[p.i])} and now plays for ${esc(label(p.rival))}.` : `${esc(nm(p.who))} took ${fmt(p.amts[p.i])}, and you all paid.` : `${esc(nm(p.who))} turned down ${fmt(p.amts[p.amts.length - 1])}.`}</p>${gains()}`;
    if (k === 'rise') return st === 'rcrew' ? `<p class="kicker">They're back, and they're together</p><h1 class="mega">The Fallen</h1><div class="sdps">${p.crew.map(id => chip(id, 'big')).join('')}</div><p class="lede">${esc(nm(teamOf(FALL)?.cap))} leads them. They start with ${fmt(p.base)} points.</p>`
      : st === 'rget' ? `<p class="kicker">Everyone, thumbs ready</p><h1 class="mega">The Fallen against the world</h1>${clock()}`
      : st === 'rtap' ? `<h1 class="mega">Tap! Tap! Tap!</h1>${clock()}<div id="sdlive">${riseHTML()}</div>`
      : `<p class="kicker">The Comeback</p><h1 class="mega">${p.beat < 1 ? 'And it goes to…' : p.won ? 'The Fallen take revenge!' : 'The world holds on'}</h1>${p.beat < 1 ? '' : `${riseHTML()}<p class="lede">${p.won ? `They steal ${fmt(p.got)} points, 10% from every team.` : 'No points stolen, but The Fallen are a real team now. Watch your back.'}</p>`}`;
    if (k === 'faker') return st === 'fq' ? `<p class="kicker">Question ${p.rd} of ${p.of}</p><div class="sdicon">${ic('drama')}</div><h1 class="mega">Read your phone. Hide it.</h1>${clock()}<p class="lede">One of you has no question. Keep a straight face.</p>`
      : st === 'fgo' ? `<p class="kicker">On zero, all together</p><h1 class="mega">${esc(p.how)}</h1>${clock()}`
      : st === 'fshow' ? `<p class="kicker">Freeze! Hold it there</p><h1 class="mega">${esc(p.q)}</h1>${clock()}<p class="lede">That was the question. Look around. Whose answer makes no sense?</p>`
      : st === 'fvote' ? `<p class="kicker">The Faker</p><h1 class="mega">Who was bluffing?</h1>${clock()}<p class="lede">Accuse them. Out loud. Then vote on your phone.</p><div id="sdlive">${acted(N)}</div>`
      : p.beat < 1 ? '<p class="kicker">The Faker</p><h1 class="mega">The votes are in…</h1>'
      : p.beat < 2 ? `<p class="kicker">The room accuses</p><div class="sdps">${p.top.length ? p.top.map(([id, n]) => `<span class="sdcnt">${chip(id, 'big')}<b>${n}</b></span>`).join('') : 'No one'}</div><h1 class="mega">But the Faker was…</h1>`
      : `<p class="kicker">${p.caught ? `Caught with ${p.got} votes` : `Only ${p.got} of ${N.length} knew`}</p><h1 class="mega">${esc(nm(p.who))} ${p.caught ? 'got caught!' : 'fooled you all!'}</h1><div class="sdps">${chip(p.who, 'big ' + (p.caught ? 'gone' : 'rdy'))}</div>${gains()}`;
    if (k === 'circle') { if (st === 'choose') return `<p class="kicker">Room for ${p.lim}</p><h1 class="mega">In or out?</h1>${clock()}<div class="sdring"><b>${p.lim}</b></div><p class="lede">Up to ${p.lim} people win. One more, and everyone inside loses. Talk it out!</p><div id="sdlive">${acted(N)}</div>`;
      const all = p.inside.length, seen = busyDone() ? all : Math.ceil(all * p.beat / p.nb), bad = seen > p.lim;
      return `<p class="kicker">Room for ${p.lim}</p><h1 class="mega">${!busyDone() ? 'Who stepped in?' : !all ? 'Nobody dared' : all <= p.lim ? 'The circle holds!' : 'Too many!'}</h1><div class="sdring ${bad ? 'bad' : ''}"><b>${seen}</b></div><div class="sdps ${all > 12 ? 'small' : ''}">${p.inside.slice(0, seen).map(id => chip(id, all > 12 ? '' : 'big')).join('')}</div>${busyDone() ? `<p class="lede">${all ? `${all} stepped in and there was room for ${p.lim}, so everyone inside ${all <= p.lim ? 'wins' : 'loses'} points.` : ''}</p>${gains()}` : ''}`; }
    if (k === 'fuse') return st === 'champ' ? `<p class="kicker">${led() ? 'Captains' : 'Teams'}, choose your champion</p><h1 class="mega">Who has the most nerve?</h1>${clock()}<div class="sdps" id="sdlive">${cutLive()}</div><p class="lede">Whoever you send can win the pot, or get knocked out.</p>`
      : st === 'fuse' ? `<div class="sdfuse" id="sdfuse"><p class="kicker">Hold your button. Let go before it blows.</p>${BOMB}<h1 class="mega" id="sdpot">${fmt(P().u * .5)}</h1></div><div id="sdlive">${fuseHTML()}</div>`
      : `<p class="kicker">Last Nerve</p><h1 class="mega">${p.win ? `${esc(nm(p.win))} takes ${fmt(p.pot)}` : 'Nobody let go!'}</h1><div class="sdps">${p.drops.slice().reverse().map((id, i) => chip(id, 'big ' + (i ? '' : 'rdy'))).join('')}${p.burned.map(id => chip(id, 'big gone')).join('')}</div><p class="lede">${p.burned.length ? `${p.burned.map(id => esc(nm(id))).slice(0, 5).join(', ')} held too long${teams() ? p.burned.length > 1 ? ' and are knocked out' : ' and is knocked out' : ''}.` : 'Everyone let go in time.'}</p>${gains()}`;
    if (k === 'vault') { const res = st === 'result', open = res && p.beat >= 1, at = ['hide', 'claim', 'crack'].indexOf(st), bank = side(p.target), rob = side(p.thief);
      return `<div class="twtrack">${['Hide the alarm', 'Say where it is', 'Open a vault'].map((x, i) => `<span class="${res || i < at ? 'was' : i === at ? 'on' : ''}">${i + 1}. ${x}</span>`).join('')}</div>
        <h1 class="mega">${st === 'hide' ? 'Two have money, one has an alarm' : st === 'claim' ? 'Truth or lie?' : st === 'crack' ? 'Do you believe them?' : !open ? `Opening vault ${p.open + 1}…` : p.caught ? 'Alarm! Caught!' : `${fmt(p.amt)} points stolen!`}</h1>${clock()}
        ${open ? '' : `<div class="twvs"><div><small>Robbers</small>${rob}</div>${ic('arrow-right')}<div><small>Being robbed</small>${bank}</div></div>`}
        ${p.claim != null && !open ? `<p class="twsay">“The alarm is in vault ${p.claim + 1}”</p>` : ''}
        <div class="sdvaults ${res && !open ? 'shake' : ''}">${[0, 1, 2].map(i => vault(i, !res ? '' : !open ? p.open === i ? 'pick' : 'dim' : i === p.alarm ? 'alarm' : i === p.open ? 'loot' : 'dim')).join('')}</div>${st === 'crack' && teams() ? `<div id="sdlive">${tipsHTML()}</div>` : ''}
        <p class="lede">${st === 'hide' ? `${esc(label(p.target))} chooses on the phone where the alarm goes. Nobody else can see it.` : st === 'claim' ? `${esc(label(p.target))} now tells everyone where the alarm is. Lying is allowed.` : st === 'crack' ? `Ask them questions! Then ${esc(label(p.thief))} opens one vault. Money is worth ${fmt(p.loot)} points.${sides().length > 2 ? ' Everyone else: guess how it ends.' : ''}` : !open ? '' : `They said vault ${p.claim + 1}. The alarm was in vault ${p.alarm + 1}${p.claim === p.alarm ? ': the truth!' : ': a lie!'} ${p.caught ? `${esc(label(p.target))} gets the points instead.` : `${esc(label(p.thief))} takes the points from ${esc(label(p.target))}.`}`}</p>${open ? gains() : ''}`; }
    if (k === 'pact') return st === 'choose' ? `<p class="kicker">Secret Handshake</p><h1 class="mega">Who picks you back?</h1>${clock()}<p class="lede">Pick someone ${teams() ? 'from another team ' : ''}on your phone. Go and make your deals now.</p><div id="sdlive">${acted(N)}</div>`
      : `<p class="kicker">Secret Handshake</p><h1 class="mega">${p.beat < 1 ? 'Did they keep their promises?' : p.pairs.length ? `${p.pairs.length} real deal${p.pairs.length > 1 ? 's' : ''}` : 'Not one honest deal'}</h1>${p.beat < 1 ? '' : `<div class="sdpairs">${p.pairs.slice(0, 8).map(([a, b]) => `<div>${chip(a)}${ic('handshake')}${chip(b)}</div>`).join('')}</div>${p.played.length ? `<p class="kicker">Played the most people</p><div class="sdps">${p.played.map(([id, n]) => `<span class="sdcnt">${chip(id)}<b>${n}</b></span>`).join('')}</div>` : ''}${gains()}`}`;
    if (k === 'allin') return st === 'choose' ? `<p class="kicker">All In</p><h1 class="mega">How much do you dare?</h1>${clock()}<div class="sdps" id="sdlive">${betLive()}</div>` : `<p class="kicker">All In</p><h1 class="mega">The bets</h1><div class="sdbets">${p.rows.map(([id, pct, amt, pl], i) => `<div style="--i:${i}"><span class="rank">${pl}</span>${side(id)}<span>bet ${pct}%</span><b class="${amt < 0 ? 'neg' : ''}">${amt < 0 ? '−' : '+'}${fmt(Math.abs(amt))}</b></div>`).join('')}</div>`;
    return '';
  }
  const BOMB = '<svg viewBox="0 0 200 200" class="sdbomb" aria-hidden="true"><path class="w" d="M128 62q14 -30 44 -26"/><circle class="b" cx="92" cy="118" r="62"/><rect class="b" x="108" y="50" width="34" height="26" rx="6" transform="rotate(38 125 63)"/><path class="g" d="M58 100q8 -22 30 -28"/><g class="s"><path d="M172 16v14M172 44v14M152 36h13M180 36h13M158 22l8 8M186 22l-8 8M158 50l8 -8M186 50l-8 -8"/></g></svg>';
  const fuseHTML = () => { const p = P(); return `<div class="sdps">${p.champs.map(id => chip(id, (p.champs.length > 12 ? '' : 'big ') + (p.drops.includes(id) ? 'gone' : 'hang'))).join('')}</div>`; };
  const tally = (o, v) => Object.values(o || {}).filter(x => x === v).length;
  const tipsHTML = () => `<div class="sdtips">${[0, 1, 2].map(i => { const n = tally(D().sec.tips, i); return `<span class="${n ? 'on' : ''}">${n ? `${n} say${n === 1 ? 's' : ''} open ${i + 1}` : '&nbsp;'}</span>`; }).join('')}</div>`;
  const crowdHTML = () => { const c = D().sec.crowd, g = tally(c, 'go'), y = tally(c, 'stay'); return `<div class="sdcrowd" style="--g:${g + y ? g / (g + y) : .5}"><b>Take it ${g}</b><i></i><b>${y} Don't</b></div>`; };
  // the people behind the result, best first, with what they did
  const bzWho = () => { const s = D().sec, R = (s?.rows || []).filter(([id]) => pl(id)), n = R[0]?.[1] && !s.sad ? 18 : 9; return R.length ? `<div class="bzwho ${R.length > 9 && n > 9 ? 'two' : ''}">${R.slice(0, n).map(([id, t], i) => `<div style="--i:${i}">${buddy(pl(id), s.sad ? 'sad' : i < 3 ? 'happy' : '')}<b>${esc(nm(id))}</b>${t ? `<strong>${esc(t)}</strong>` : ''}</div>`).join('')}${R.length > n ? `<em>+${R.length - n}</em>` : ''}</div>` : ''; };
  const bzRace = () => { const p = P(), end = D().step === 'result', ids = sides().sort((a, b) => (p.tot[b] || 0) - (p.tot[a] || 0)).slice(0, 6), top = Math.max(1, ...Object.values(p.tot)); return `<div class="bzrace">${ids.map(t => `<div style="--tc:${color(t)};--from:${end ? 0 : (p.was[t] || 0) / top};--to:${(p.tot[t] || 0) / top}"><b>${esc(label(t))}</b><span><i></i></span><strong>${fmt(p.tot[t] || 0)}${end ? '' : `<small>+${p.add[t] || 0}</small>`}</strong></div>`).join('')}</div>`; };
  const cutLive = () => sides().map(t => side(t, P().ready?.includes(t) ? 'rdy' : 'wait')).join('');
  const betLive = () => [...sides()].sort((a, b) => score(b) - score(a)).slice(0, 24).map((t, i) => `<div class="bsc ${i ? '' : 'lead'}">${side(t, P().ready?.includes(t) ? 'rdy' : 'wait')}<b>${fmt(score(t))}</b><small>${i ? `${fmt(score(sides().reduce((m, x) => score(x) > score(m) ? x : m)) - score(t))} behind` : 'In the lead'}</small></div>`).join('');
  const pitHead = () => { const p = P(), n = nT() - p.fin.length; return now() - D().sec.t0 < 4000 ? 'Get ready' : n > 0 ? p.fin.length ? `${n} place${n > 1 ? 's' : ''} left!` : 'Go!' : 'We have our captains'; };
  const floorHead = () => { const p = P(); return D().step === 'drop' ? p.broke.length ? `Floor ${p.broke.map(i => LETTERS[i]).join(', ').replace(/, (\w)$/, ' and $1')} fell` : "It's a tie! Nobody falls. Pick again" : p.dark ? 'Lights out. Last chance to move' : 'Pick a floor'; };
  function floorHTML() { const p = P(), drop = D().step === 'drop', fell = new Set(p.fell || []);
    return Array.from({ length: p.k }, (_, i) => { const on = (drop ? [...p.alive, ...p.fell] : p.alive).filter(id => p.at[id] === i); return `<div class="sdfloor ${drop && p.broke.includes(i) ? 'broke' : ''} ${p.dark && !drop ? 'dark' : ''}"><div class="who">${on.map(id => chip(id, drop && fell.has(id) ? 'gone' : '')).join('')}</div><b>${LETTERS[i]}</b><small>${p.dark && !drop ? '?' : on.length}</small></div>`; }).join(''); }
  const moveRun = () => { const r = $('#sdrun'), s = D()?.sec, p = P(); if (!r || !s) return; p.all.forEach(id => { const l = r.querySelector(`[data-l="${CSS.escape(id)}"]`); if (!l) return; l.classList.toggle('going', !!s.mv?.[id]?.on && !p.out.includes(id) && !p.safe.includes(id)); l.firstElementChild.style.left = `${(p.safe.includes(id) ? 1 : s.pos[id] || 0) * 78}%`; }); };
  const lightTxt = () => ({ ready: 'Get ready to run', go: 'RUN!', turn: 'LET GO!', red: 'FREEZE!' })[P().light];
  // small live updates, so a tap never redraws the whole TV
  function refresh() {
    const d = D(), p = P(), st = d.step, live = $('#sdlive'), h = $('#sdh');
    if (st === 'run') { const r = $('#sdrun'); if (!r) return; r.className = 'sdrun ' + p.light; if (h) h.textContent = lightTxt(); p.all.forEach(id => { const l = r.querySelector(`[data-l="${CSS.escape(id)}"]`); if (!l) return; l.classList.toggle('out', p.out.includes(id)); l.classList.toggle('safe', p.safe.includes(id)); l.firstElementChild.style.left = `${(p.safe.includes(id) ? 1 : d.sec.pos[id] || 0) * 78}%`; }); return; }
    if (st === 'hang') { if (h) h.textContent = pitHead(); p.noms.forEach(id => { const l = document.querySelector(`#sdpit [data-l="${CSS.escape(id)}"]`); if (!l) return; const n = p.fin.indexOf(id); l.classList.toggle('won', n >= 0); l.querySelector('em').textContent = n >= 0 ? `#${n + 1}` : ''; l.querySelector('.run').style.left = `${(n >= 0 ? 1 : d.sec.pos[id] || 0) * 72}%`; }); return; }
    if (d.kind === 'split') return $$('[data-r]').forEach(e => { if (p.ready?.includes(e.dataset.r)) e.textContent = 'Decided'; });
    if (!live) return;
    if (st === 'rtap') live.innerHTML = riseHTML();
    else if (st === 'stand') { live.innerHTML = floorHTML(); if (h) h.textContent = floorHead(); }
    else if (st === 'fuse') live.innerHTML = fuseHTML(); else if (st === 'crack') live.innerHTML = tipsHTML(); else if (st === 'offer') live.innerHTML = crowdHTML();
    else if (d.kind === 'cut' || st === 'champ') live.innerHTML = cutLive(); else if (d.kind === 'allin') live.innerHTML = betLive(); else live.innerHTML = acted(here().map(x => x.id));
  }
  function render() {
    const d = D(); if (!d) return; const st = d.step;
    const lab = { bintro: 'Go', cintro: 'Start the vote', cvote: 'Close the vote', cres: 'Next', cnoms: 'Start', ccaps: 'Start the draft', cdone: 'Start the games', intro: 'Go', result: 'Continue', still: 'Continue', pwres: 'Next game', pfight: 'Next game', pdone: 'Next game' }[st];
    if (st === 'cintro' && cfg().caps === 'hang') d.lab = 'Show the challenge';
    ctx.app().innerHTML = ctx.shell(`<main class="sd k-${d.kind} s-${st}" ${d.kind === 'blitz' && P().m && st !== 'result' ? `style="--bz:${P().m.hue}"` : ''}>${body()}${ASKS[d.kind + ':' + st] ? `<p class="sdask">${ic('megaphone')}${ASKS[d.kind + ':' + st]}</p>` : ''}<footer class="sdfoot">${lab && !(st === 'result' && P().beat != null && !busyDone()) ? `<button class="btn big" data-next id="sdnext">${st === 'cintro' && d.lab || lab}</button>` : ''}${['result', 'still', 'cdone', 'pwres', 'pfight', 'pdone'].includes(st) ? '' : `<button class="btn small ghost" id="sdskip">${ic('skip-forward')}${d.kind === 'caps' ? 'Skip, random teams' : d.kind === 'blitz' ? 'Skip the warm up' : d.kind === 'path' ? 'Skip' : 'Skip this twist'}</button>`}</footer></main>`);
    $('#sdnext') && ($('#sdnext').onclick = next); $('#sdskip') && ($('#sdskip').onclick = skip);
    if (st === 'run' || st === 'hang') refresh();
  }
  // someone was taken out mid-twist. Their phone no longer counts (see here()); steps that wait for a hold or a run let them go
  function leave(pid) {
    const p = P(), st = D().step; if (st === 'run' && p.all.includes(pid) && !p.out.includes(pid) && !p.safe.includes(pid)) p.out.push(pid);
    if (st === 'fuse' && !p.blown) p.champs = p.champs.filter(id => id !== pid || p.drops.includes(id));
    if (st === 'free' && p.chooser === pid) return draftNext(); if (st === 'draft') { p.pool = pool(); if (!p.pool.length) return draftNext(); ctx.render(); }
    if (st === 'offer' && p.who === pid) { ctx.changed(); return skip(); }
    if (D().kind === 'path') { if (st === 'pans' && p.who === pid) return pathAnswer(false); p.out = (p.out || []).filter(id => id !== pid); p.cand = p.cand?.filter(id => id !== pid); if (st === 'pask' && !p.cand.length || !p.out.length) { ctx.changed(); return skip(); } return ctx.render(); }
    const ids = here().map(x => x.id); if (D().end && (st === 'bq' ? ids.length && ids.every(id => D().sec.got[id]) : ['cvote', 'fvote'].includes(st) && allIn(ids))) soon(); refresh();
  }
  return { render, leave, mood, onMsg, pub, between, blitz, wantsBlitz, ceremony, wantsCeremony, onBoard, play, can, stop: () => { if (S().sd) stop(); show.stopRiser(); }, skip, cfg };
}
