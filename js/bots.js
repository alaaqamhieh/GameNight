// Test bots: ?host&bots=3 adds simulated phones that connect through the real live service.
import { connectPhone } from './net.js';
import { unhide } from './shared.js';
import { botMove } from './conquest-rules.js';
const NAMES = ['Bot Sami', 'Bot Lina', 'Bot Omar', 'Bot Noor', 'Bot Zaid', 'Bot Huda', ...'Rami Dana Tariq Maya Yousef Salma Karim Hala Fadi Rania Ali Leen Jad Nada Majd Reem Bilal Farah Hadi Aya Samer Joud Nabil Tala'.split(' ').map(x => 'Bot ' + x)];
export function startBots(code, n) {
  for (let i = 0; i < Math.min(n, 30); i++) setTimeout(() => bot(code, i), 800 + i * 250);
}
function bot(code, i) {
  const pid = 'bot' + i + Math.random().toString(36).slice(2, 6);
  let S = null, done = '', mp = null, pp = null, pdone = ''; const answered = new Set();
  const net = connectPhone(code, pid, m => {
    if (m?.t === 'who' && m.pid === pid) join();
    if (m?.t === 'mpriv' && m.to === pid) { try { mp = unhide(m.d); } catch {} return; }
    if (m?.t === 'ppriv' && m.to === pid) { try { pp = unhide(m.d); } catch {} if (S?.phase === 'party') party(S.pg); return; }
    if (m?.t !== 'state') return; S = m.s;
    if (!S.players.some(p => p.id === pid)) return join();
    if (S.phase === 'sd' && S.sd) { showdown(S.sd); return; }
    if (S.phase === 'party' && S.pg) { party(S.pg); return; }
    if (S.phase === 'mafia' && S.maf) { const M = S.maf, key = 'm' + M.phase + M.day; if (done === key || !mp) return; done = key; setTimeout(() => mafia(M), 2000 + Math.random() * 4000); return; }
    if (S.phase === 'conquest' && S.cq) { const C = S.cq, f = C.factions.find(x => !x.out && x.members.includes(pid)); if (!f) return; if (C.phase === 'turn' && C.cfg?.truces !== false) { const o = (C.offers || []).find(x => x.to === f.id); if (o && !answered.has(o.from + o.t)) { answered.add(o.from + o.t); setTimeout(() => send('ctruceok', { from: o.from, yes: Math.random() < .6 }), 1500 + Math.random() * 2000); } else if (Math.random() < .04 && !(C.offers || []).some(x => x.from === f.id)) { const others = C.factions.filter(x => !x.out && x.id !== f.id && x.id !== 'wild' && !(C.truces || []).some(t => t.a === x.id || t.b === x.id)); const to = others[Math.floor(Math.random() * others.length)]; if (to) send('ctruce', { to: to.id }); } } if (C.phase === 'turn' && C.cries?.[f.id] == null && !answered.has('cry')) { answered.add('cry'); send('ccry', { i: Math.floor(Math.random() * 8) }); } if (C.phase === 'turn' && C.order[C.cur] === f.id && C.step === 'attack' && (C.cards[f.id] || []).length && (C.missionsOn || C.cfg?.fog) && !(C.spy?.by === f.id && C.spy.round === C.round) && !answered.has('spy' + C.round) && Math.random() < .3) { answered.add('spy' + C.round); send('cspy', { on: (C.factions.find(x => !x.out && x.id !== f.id && x.id !== 'wild') || {}).id }); } const mv = botMove(C, f.id), key = 'c' + JSON.stringify(mv) + C.pool + (C.last?.k || 0) + C.step + C.cur + (C.busy ? 'b' : ''); if (!mv || done === key || (C.busy && mv.t === 'cattack')) return; done = key; setTimeout(() => send(mv.t, mv), 700 + Math.random() * 900); return; }
    const q = S.q; if (S.phase !== 'q' || !q) return;
    const key = S.round.n + ':' + q.i;
    if (q.hud && done === key && S.picks?.[pid] != null && Math.random() < .12) { const t = S.players.find(p => p.id === pid).team, n = {}; if (!S.tl?.[t]) { S.players.filter(p => p.team === t && S.picks[p.id] != null).forEach(p => n[S.picks[p.id]] = (n[S.picks[p.id]] || 0) + 1); const top = Object.entries(n).sort((a, b) => b[1] - a[1])[0][0]; if (top !== String(S.picks[pid])) send('ans', { a: typeof S.picks[pid] === 'number' ? +top : top }); } }
    if (q.hud && done === key && S.picks?.[pid] != null && !S.locked?.includes(pid) && !answered.has('L' + key + S.picks[pid])) { const a = S.picks[pid]; answered.add('L' + key + a); setTimeout(() => send('tlock', { a }), 1500 + Math.random() * 6000); }
    if (done === key) return; done = key;
    setTimeout(() => act(q), 1500 + Math.random() * 4000);
  }, ok => ok && join(), { fresh: true });
  const send = (t, x) => net.send({ t, pid, qi: S?.q?.i, ...x });
  function join() { net.send({ t: 'join', pid, name: NAMES[i] }); setTimeout(() => net.send({ t: 'about', pid, about: { qa: Object.fromEntries(['q1', 'q2', 'q3', 'q4', 'q5', 'q6'].map(k => [k, Math.floor(Math.random() * 2)])), tt: { t: [i * 3 % 40, (i * 3 + 1) % 40], l: (i * 3 + 2) % 40 } }, fact: `I am test bot number ${i + 1}` }), 500); }
  function act(q) {
    const r = Math.random(), t = q.type;
    if (q.tb) return board(q);
    if (t === 'trivia' || t === 'hilo') send('ans', { a: Math.floor(r * (t === 'hilo' ? 2 : 4)) });
    if (t === 'ballpark') send('ans', { a: Math.round(100 + r * 2000) });
    if (['pin', 'street', 'culture'].includes(t)) send('ans', { a: { lat: -40 + r * 100, lon: -150 + Math.random() * 300 } });
    if (t === 'emoji' || t === 'gibberish') send('ans', { a: 'no idea' });
    if ((t === 'clues' || t === 'song') && r < .6) send('ans', { a: { ok: true } });
    if (t === 'whos' && q.author !== pid) { if (q.kind === 'tt') send('ans', { a: Math.floor(r * 3) }); else { const others = S.players.filter(p => p.id !== pid); if (others.length) send('ans', { a: others[Math.floor(r * others.length)].id }); } }
    if (t === 'buzz') send('buzz');
    if (t === 'lock') send('ans', { a: { rows: ['xpxcx', 'ccxpc', 'ccccc'], tries: 3, solved: true } });
    if (['guard', 'bumper', 'soccer', 'trails', 'race', 'rope', 'pong'].includes(t)) { let v = [.5], k = 0; const iv = setInterval(() => { if (S?.q?.type !== t || S.phase !== 'q') return clearInterval(iv); if (S.live?.playing && t !== 'pong' && !S.live.playing.includes(pid)) return; k++; v = [Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() < .15 ? 1 : 0]; send('in', { v }); }, S.players.length > 10 ? S.players.length * 34 : 450); return; }
    if (['stack', 'dash', 'tiles', 'flap', 'reflex', 'dodge'].includes(t)) { let best = t === 'reflex' ? 600 : 0; for (let i = 1; i < 6; i++) setTimeout(() => { best = t === 'reflex' ? Math.min(best, 220 + Math.random() * 300 | 0) : best + (Math.random() * 12 | 0); send('prog', { p: { best, runs: i } }); }, i * 4000 + Math.random() * 2000); return; }
    if (t === 'trail') { const of = q.nw || 7; for (let i = 1; i <= of; i++) setTimeout(() => send(i === of && Math.random() < .5 ? 'ans' : 'prog', i === of ? { a: { found: i, span: true, hints: 1 }, p: { found: i, span: true, hints: 1 } } : { p: { found: i, span: i > 3, hints: 0 } }), i * (4000 + Math.random() * 6000)); return; }
    if (t === 'mini') { setTimeout(() => send('prog', { p: { filled: 8, right: 7, checks: 0 } }), 3000); setTimeout(() => send(Math.random() < .7 ? 'ans' : 'prog', Math.random() < .7 ? { a: { filled: 21, right: 21, checks: Math.random() * 2 | 0, solved: true } } : { p: { filled: 18, right: 15, checks: 1 } }), 10000 + Math.random() * 15000); return; }
    if (t === 'sudoku') { setTimeout(() => send('prog', { p: { filled: 6, mistakes: 1 } }), 3000); setTimeout(() => send('ans', { a: { filled: 20, mistakes: Math.random() * 3 | 0, solved: true } }), 9000 + Math.random() * 12000); return; }
    if (t === 'target') { setTimeout(() => send('ans', { a: { v: q.target + (Math.random() < .5 ? 0 : (Math.random() * 9 | 0) - 4), steps: [] } }), 4000 + Math.random() * 15000); return; }
    if (t === 'groups') send('ans', { a: { found: 2, mistakes: 4 } });
    if (t === 'spell') { const w = unhide(q.k); setTimeout(() => send('ans', { a: { w: Math.random() < .75 ? w : w.slice(1), tries: 1 + (Math.random() * 2 | 0), hints: Math.random() < .3 ? 1 : 0 } }), 3000 + Math.random() * 8000); return; }
    if (t === 'wheel') { const w = unhide(q.k).slice(0, 3); send('ans', { a: { words: w } }); }
  }
  // a shared team puzzle: now and then one move, mostly right
  function board(q) {
    const key = unhide(q.k), t = q.type, rn = S.round.n, one = a => a[Math.floor(Math.random() * a.length)]; let seq = 0;
    const iv = setInterval(() => {
      const T = S?.tb?.[S.players.find(p => p.id === pid)?.team]; if (S?.q?.type !== t || S.phase !== 'q' || S.round.n !== rn || S.q.i !== q.i) return clearInterval(iv); if (!T || T.done) return;
      const ok = Math.random() < .85; let m = null;
      if (t === 'mini') { const e = [...key].map((c, i) => c !== '#' && T.v[i] !== c ? i : -1).filter(i => i >= 0), i = one(e); m = ['l', i, ok ? key[i] : 'Q']; }
      if (t === 'sudoku') { const i = one([...T.g].map((c, i) => c === '0' ? i : -1).filter(i => i >= 0)); m = ['d', i, ok ? +key[i] : 1]; }
      if (t === 'groups') m = ['g', ok ? one(key.filter((_, i) => !T.found.includes(i))) : [...q.words].sort(() => Math.random() - .5).slice(0, 4)];
      if (t === 'lock') m = ['w', Math.random() < .2 ? key : one(['crane', 'house', 'plant', 'smile', 'bread', 'light']), T.rows.length];
      if (t === 'trail') m = ['f', one(key.map((_, i) => i).filter(i => !T.found.includes(i)))];
      if (t === 'wheel') m = ['w', one(key)];
      seq = Math.max(seq, T.ack[pid] || 0) + 1; send('tb', { rn, mv: [[seq, ...m]] });
    }, 5000 + Math.random() * 5000);
  }
  // showdown: votes, the hold-on challenge, the draft and the twists, all with random valid moves
  function showdown(d) {
    const key = d.id + ':' + d.step; if (key === pdone) return; pdone = key;
    const my = S.players.find(p => p.id === pid), tm = S.mode === 'teams', side = tm ? my.team : pid, cap = tm && S.teams.find(t => t.id === side)?.cap, lead = !cap || cap === pid;
    const one = a => a[Math.floor(Math.random() * a.length)], say = (v, k = 'v', ms = 1500 + Math.random() * 6000) => setTimeout(() => S.sd?.id === d.id && net.send({ t: 'sd', pid, k, v, id: d.id }), ms);
    const others = S.players.filter(p => p.id !== pid).map(p => p.id), k = d.kind, st = d.step;
    if (k === 'power' && side === d.w && lead) { if (st === 'pw') say(one(d.cards), 'v', 2500); if (st === 'pwt') say(one(d.rivals), 'v', 2500); }
    if (st === 'pask' && side === d.rival && lead) say(one(d.cand));
    if (st === 'pans' && d.who === pid) say(one(['switch', 'stay']));
    if (st === 'cvote') say(one(others));
    if (st === 'bq') { const m = d.m; say(m.t === 'tap' ? 25 + Math.floor(Math.random() * 25) : m.t === 'still' ? +(Math.random() < .85) : m.t === 'five' ? 4 + Math.random() * 2 : m.t === 'odd' ? Math.random() < .8 ? m.at : 0 : Math.floor(Math.random() * m.o.length), 'v', m.t === 'tap' || m.t === 'still' ? m.s * 1000 : m.t === 'five' ? 5000 : 900 + Math.random() * 3500); }
    if (st === 'hang') { if (d.noms.includes(pid) && !d.fin.includes(pid)) { const ms = 16000 + Math.random() * 20000, t0 = Date.now(); say(0, 'fin', ms); const iv = setInterval(() => { const x = (Date.now() - t0 - 4000) / (ms - 4000); if (S.sd?.step !== 'hang' || x >= 1) return clearInterval(iv); if (x > 0) net.send({ t: 'sd', pid, k: 'pos', v: Math.max(0, Math.round((x - Math.random() * .08) * 100) / 100) }); }, d.noms.length > 12 ? 2000 : 900); } else if (!d.noms.includes(pid)) for (let i = 0; i < 5; i++) say(one(d.noms), 'shove', 5000 + i * 5000 + Math.random() * 3000); }
    if (st === 'draft' && d.turn === side && lead) say(one(d.pool), 'v', 700);
    if (st === 'free' && d.chooser === pid) say(one(d.open), 'v', 700);
    if (k === 'cut' && st === 'choose' && lead) say(one(S.players.filter(p => p.team === side && !p.out).map(p => p.id)));
    if (st === 'stand') { say(Math.floor(Math.random() * d.k)); say(Math.floor(Math.random() * d.k), 'v', 9000 + Math.random() * 12000); }
    if (st === 'run') { let x = 0, on = 0, slip = 0, at = Date.now(); const tell = (k, v) => net.send({ t: 'sd', pid, k, v }), iv = setInterval(() => { const q = S.sd, t = Date.now(); if (q?.step !== 'run') return clearInterval(iv); if (on) x = Math.min(1, x + (t - at) / 1000 / 10); at = t; if (x === 1) { tell('pos', 1); return clearInterval(iv); } if (q.light === 'go' && !on && Math.random() < .6) { on = 1; tell('mv', [x, 1]); } else if (q.light !== 'go' && on) { if (q.light === 'red' || Math.random() < .015) { if (!slip) { slip = 1; on = 0; x = 0; tell('slip'); return; } tell('caught'); return clearInterval(iv); } if (Math.random() < .7) { on = 0; tell('mv', [x, 0]); } } }, 150 + Math.random() * 100); }
    if (k === 'split' && st === 'choose') { if ([d.a, d.b].includes(side)) { if (lead) say(one(['share', 'snatch'])); } else say(one([0, 1, 2])); }
    if (st === 'offer' && d.who === pid && Math.random() < .25) say('take');
    if (st === 'offer' && d.who !== pid && Math.random() < .7) say(one(['go', 'stay']));
    if (st === 'rtap') { const r = 4 + Math.random() * 4; for (let i = 1; i < 11; i += 1.4) say(Math.round(i * r), 'tap', i * 1000); }
    if (st === 'fvote') say(one(others));
    if (k === 'circle' && st === 'choose') say(+(Math.random() < .25));
    if (st === 'champ' && lead) say(one(S.players.filter(p => p.team === side && !p.out).map(p => p.id)));
    if (st === 'fuse' && d.champs.includes(pid)) say(0, 'drop', 6000 + Math.random() * 26000);
    if (st === 'crack' && side === d.thief && !lead) say(one([0, 1, 2]), 'v', 2500);
    if (['fuse', 'result', 'ccaps', 'draft', 'champ'].includes(st) && Math.random() < .5) say(one([0, 1, 2, 3]), 'react', 1000 + Math.random() * 3000);
    if (k === 'vault') { if (['hide', 'claim'].includes(st) && side === d.target && lead) say(one([0, 1, 2])); if (st === 'crack' && side !== d.thief && side !== d.target) say(one([0, 1])); if (st === 'crack' && side === d.thief && lead) say(one([0, 1, 2]), 'v', 5000); }
    if (k === 'pact' && st === 'choose') say(one(S.players.filter(p => p.id !== pid && (!tm || p.team !== side)).map(p => p.id)));
    if (k === 'allin' && st === 'choose' && lead) say(one([0, 10, 25, 50]));
  }
  function mafia(M) {
    const alive = Object.keys(M.alive).filter(id => M.alive[id] && id !== pid), pickOne = a => a[Math.floor(Math.random() * a.length)];
    if (M.phase === 'deal') send('mready');
    if (!M.alive[pid] || !alive.length) return;
    if (M.phase === 'night') { const mates = (mp.mates || []).map(x => x.id); send('mact', { target: pickOne(mp.role === 'mafia' ? alive.filter(id => !mates.includes(id)) : alive) }); }
    if (M.phase === 'vote') send('mvote', { target: Math.random() < .15 ? 'skip' : pickOne(alive) });
  }
  // party games: play along with random but valid moves
  function party(G) {
    if (!G) return;
    const later = (k, f, ms = 1200 + Math.random() * 2500) => { if (pdone === k) return; pdone = k; setTimeout(f, ms); };
    const one = a => a[Math.floor(Math.random() * a.length)];
    const others = S.players.map(p => p.id).filter(id => id !== pid);
    if (G.kind === 'feud') { // test players know some of the questions, and guess badly at the rest
      const say = () => import('./content-feud.js').then(c => { const A = c.FEUD.find(q => q[0] === G.text)?.[1] || [['Food']]; send('pfd', { k: 'a', v: Math.random() < .68 ? one(A)[0] : one(['Camel', 'My cousin', 'Blue', 'Bread', 'Nothing', 'Karate']) }); });
      if (G.phase === 'buzz' && G.facers.includes(pid)) later('b' + G.qn + G.facers, () => send('pfd', { k: 'buzz' }));
      if (G.phase === 'choose' && G.ans === pid) later('c' + G.qn, () => send('pfd', { k: 'play', pass: Math.random() < .2 }));
      if (!G.host && ['face', 'play'].includes(G.phase) && G.ans === pid) later(['a', G.qn, G.phase, G.strikes, G.n, G.dup?.n].join(), say);
      if (!G.host && G.phase === 'steal' && G.sq.some(x => x.pid === pid)) later('s' + G.qn, say);
      if (G.phase === 'fplay' && pp?.fq) { const n = pp.done.findIndex((d, i) => !d); if (n >= 0) later('f' + n + (pp.dup?.c || 0), () => import('./content-feud.js').then(c => { const A = c.FEUD_FAST.find(q => q[0] === pp.fq[n])[1]; send('pfd', { k: 'fa', n, v: Math.random() < .8 ? one(A)[0] : 'Camel' }); })); }
    } else if (G.kind === 'imposter') {
      if (!pp || pp.round !== G.round) return;
      if (G.phase === 'deal' && !G.ready.includes(pid)) later('d' + G.round, () => send('pready'));
      if (G.phase === 'clue' && G.order[G.turn] === pid) later('c' + G.round + G.lap + G.turn, () => send('pclue', { text: one(['Big', 'Yummy', 'Loud', 'Round', 'Fast', 'Warm', 'Home', 'Fun', 'Old', 'Shiny']) }));
      if (G.phase === 'vote' && !G.voted.includes(pid)) later('v' + G.round, () => send('pvote', { target: Math.random() < .1 ? 'skip' : one(others) }));
      if (G.phase === 'guess' && pp.opts) later('g' + G.round, () => send('pguess', { w: one(pp.opts) }));
    } else if (G.kind === 'sketch') {
      if (G.phase === 'pick' && pp?.phase === 'pick' && !pp.picked) later('p', () => send('ppick', { w: one(pp.opts) }));
      if (G.phase === 'step' && pp?.phase === 'step' && pp.step === G.step && !G.done.includes(pid)) later('s' + G.step, () => {
        if (pp.kind === 'draw') { const strokes = Array.from({ length: 3 + (Math.random() * 4 | 0) }, () => { let x = 100 + Math.random() * 600, y = 100 + Math.random() * 400; const p = []; for (let i = 0; i < 40; i++) { x = Math.max(0, Math.min(800, x + (Math.random() - .5) * 60)); y = Math.max(0, Math.min(600, y + (Math.random() - .5) * 60)); p.push(x | 0, y | 0); } return { c: Math.random() * 8 | 0, w: 5 + (Math.random() * 15 | 0), p }; }); send('psub', { step: G.step, d: strokes }); }
        else send('psub', { step: G.step, d: one(['A cat', 'Pizza', 'A rocket', 'Something blue', 'A house', 'A dog on a skateboard']) });
      }, 2000 + Math.random() * 4000);
      if (G.phase === 'fav' && !G.faved.includes(pid)) { const opts = (G.drawers || []).filter(id => id !== pid); if (opts.length) later('f' + G.rb, () => send('pfav', { target: one(opts) })); }
    } else {
      if (G.actor !== pid) return;
      if (G.phase === 'ready') later('r' + G.t, () => send('pstart'));
      if (G.phase === 'play') {
        if (!pp?.card && G.choose) later('l' + G.t + ':' + Math.floor(Date.now() / 2500), () => send('plvl', { level: one(['easy', 'medium', 'hard']) }), 900);
        else if (pp?.card && G.picking) later('w' + G.t + pp.card.text, () => send('pgot', { guesser: one(others) }), 800);
        else if (pp?.card) later('a' + G.t + pp.card.text, () => Math.random() < .2 ? send('pskip') : send('pgot'), 2500 + Math.random() * 3000);
      }
    }
  }
  setInterval(() => net.send({ t: 'hi', pid }), 5000);
}
