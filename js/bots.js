// Test bots: ?host&bots=3 adds simulated phones that connect through the real live service.
import { connect } from './net.js';
import { unhide } from './shared.js';
import { botMove } from './conquest-rules.js';
const NAMES = ['Bot Sami', 'Bot Lina', 'Bot Omar', 'Bot Noor', 'Bot Zaid', 'Bot Huda'];
export function startBots(code, n) {
  for (let i = 0; i < Math.min(n, 6); i++) setTimeout(() => bot(code, i), 800 + i * 500);
}
function bot(code, i) {
  const pid = 'bot' + i + Math.random().toString(36).slice(2, 6);
  let S = null, done = '', mp = null; const answered = new Set();
  const net = connect(code, m => {
    if (m?.t === 'who' && m.pid === pid) join();
    if (m?.t === 'mpriv' && m.to === pid) { try { mp = unhide(m.d); } catch {} return; }
    if (m?.t !== 'state') return; S = m.s;
    if (!S.players.some(p => p.id === pid)) return join();
    if (S.phase === 'mafia' && S.maf) { const M = S.maf, key = 'm' + M.phase + M.day; if (done === key || !mp) return; done = key; setTimeout(() => mafia(M), 2000 + Math.random() * 4000); return; }
    if (S.phase === 'conquest' && S.cq) { const C = S.cq, f = C.factions.find(x => !x.out && x.members.includes(pid)); if (!f) return; if (C.phase === 'turn' && C.cfg?.truces !== false) { const o = (C.offers || []).find(x => x.to === f.id); if (o && !answered.has(o.from + o.t)) { answered.add(o.from + o.t); setTimeout(() => send('ctruceok', { from: o.from, yes: Math.random() < .6 }), 1500 + Math.random() * 2000); } else if (Math.random() < .04 && !(C.offers || []).some(x => x.from === f.id)) { const others = C.factions.filter(x => !x.out && x.id !== f.id && x.id !== 'wild' && !(C.truces || []).some(t => t.a === x.id || t.b === x.id)); const to = others[Math.floor(Math.random() * others.length)]; if (to) send('ctruce', { to: to.id }); } } if (C.phase === 'turn' && C.cries?.[f.id] == null && !answered.has('cry')) { answered.add('cry'); send('ccry', { i: Math.floor(Math.random() * 8) }); } if (C.phase === 'turn' && C.order[C.cur] === f.id && C.step === 'attack' && (C.cards[f.id] || []).length && (C.missionsOn || C.cfg?.fog) && !(C.spy?.by === f.id && C.spy.round === C.round) && !answered.has('spy' + C.round) && Math.random() < .3) { answered.add('spy' + C.round); send('cspy', { on: (C.factions.find(x => !x.out && x.id !== f.id && x.id !== 'wild') || {}).id }); } const mv = botMove(C, f.id), key = 'c' + JSON.stringify(mv) + C.pool + (C.last?.k || 0) + C.step + C.cur + (C.busy ? 'b' : ''); if (!mv || done === key || (C.busy && mv.t === 'cattack')) return; done = key; setTimeout(() => send(mv.t, mv), 700 + Math.random() * 900); return; }
    const q = S.q; if (S.phase !== 'q' || !q) return;
    const key = S.round.n + ':' + q.i; if (done === key) return; done = key;
    setTimeout(() => act(q), 1500 + Math.random() * 4000);
  }, ok => ok && join(), { fresh: true });
  const send = (t, x) => net.send({ t, pid, qi: S?.q?.i, ...x });
  function join() { net.send({ t: 'join', pid, name: NAMES[i], av: ['bot', 'zap', 'rocket', 'gem', 'leaf', 'anchor'][i] }); setTimeout(() => net.send({ t: 'fact', pid, fact: `I am test bot number ${i + 1}` }), 500); }
  function act(q) {
    const r = Math.random(), t = q.type;
    if (t === 'trivia' || t === 'hilo') send('ans', { a: Math.floor(r * (t === 'hilo' ? 2 : 4)) });
    if (t === 'ballpark') send('ans', { a: Math.round(100 + r * 2000) });
    if (['pin', 'street', 'culture'].includes(t)) send('ans', { a: { lat: -40 + r * 100, lon: -150 + Math.random() * 300 } });
    if (t === 'emoji' || t === 'gibberish') send('ans', { a: 'no idea' });
    if ((t === 'clues' || t === 'song') && r < .6) send('ans', { a: { ok: true } });
    if (t === 'whos') { const others = S.players.filter(p => p.id !== pid); if (others.length && q.author !== pid) send('ans', { a: others[Math.floor(r * others.length)].id }); }
    if (t === 'buzz') send('buzz');
    if (t === 'lock') send('ans', { a: { rows: ['xpxcx', 'ccxpc', 'ccccc'], tries: 3, solved: true } });
    if (t === 'groups') send('ans', { a: { found: 2, mistakes: 4 } });
    if (t === 'spell') { const w = unhide(q.k); setTimeout(() => send('ans', { a: { w: Math.random() < .75 ? w : w.slice(1), tries: 1 + (Math.random() * 2 | 0), hints: Math.random() < .3 ? 1 : 0 } }), 3000 + Math.random() * 8000); return; }
    if (t === 'wheel') { const w = unhide(q.k).slice(0, 3); send('ans', { a: { words: w } }); }
  }
  function mafia(M) {
    const alive = Object.keys(M.alive).filter(id => M.alive[id] && id !== pid), pickOne = a => a[Math.floor(Math.random() * a.length)];
    if (M.phase === 'deal') send('mready');
    if (!M.alive[pid] || !alive.length) return;
    if (M.phase === 'night') { const mates = (mp.mates || []).map(x => x.id); send('mact', { target: pickOne(mp.role === 'mafia' ? alive.filter(id => !mates.includes(id)) : alive) }); }
    if (M.phase === 'vote') send('mvote', { target: Math.random() < .15 ? 'skip' : pickOne(alive) });
  }
  setInterval(() => net.send({ t: 'hi', pid }), 5000);
}
