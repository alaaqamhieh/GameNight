// Real-time games: the TV runs the action and draws it, every phone is a controller.
// Goal Guard, Bumper Blast, Table Soccer and Light Trails. All art is drawn here with shapes.

import { drawPaddle, pongTable, pongFloor, pongBall } from './pong-art.js';
import { castArt, CAST_BOX } from './cast.js';
import { castOf } from './juice.js';
import { drawRound, winnerOf, roundName } from './ladder.js';
import { slowShare } from './net.js';
import { ordinal } from './taps.js';
import { placeScore } from './shared.js';

export const LIVE = {
  guard: { name: 'Goal Guard', ctl: 'stick', action: 'Dash' },
  bumper: { name: 'Bumper Blast', ctl: 'stick', action: 'Boost', rounds: true },
  soccer: { name: 'Table Soccer', ctl: 'stick', action: 'Kick' },
  trails: { name: 'Light Trails', ctl: 'stick', rounds: true },
  race: { name: 'Grand Prix', ctl: 'stick', action: 'Boost' },
  rope: { name: 'Pull the Rope', ctl: 'tap', tap: 'Pull', rounds: true },
  pong: { name: 'Table Tennis', ctl: 'table' }
};
export const isLive = t => !!LIVE[t];
// what a phone needs to draw the same game: plain values, quick ones that change all the time, and the moving things with the fields that are drawn. cam is how much of the field fits across the phone
export const MIRROR = {
  guard: { top: ['span', 'lives'], quick: ['pad', 'flash', 'balls'], cam: 980 },
  bumper: { top: ['calm', 'round', 'wins', 'kos'], quick: ['R', 'rt'], many: 'cars', f: ['x', 'y', 'vx', 'vy', 'alive', 'fall', 'boost', 'a'], cam: 860 },
  trails: { top: ['round'], quick: ['items', 'rt'], many: 'heads', f: ['x', 'y', 'h', 'alive', 'ghost', 'fast'], cam: 760 },
  race: { top: ['laps'], quick: [], many: 'cars', f: ['x', 'y', 'vx', 'vy', 'a', 'no', 'boost', 'done', 's', 'lap', 'off'], cam: 700 }
};
export const PAL = ['#d9b25f', '#7fc8a9', '#ff6b6b', '#9fd3ff', '#b388ff', '#f08a4b', '#f78fb3', '#c3e88d', '#4fd1c5', '#ffd166', '#80cbc4', '#e7a3ff'];
const W = 1600, H = 900, CX = 800, CY = 450, TAU = Math.PI * 2;
const rnd = (a, b) => a + Math.random() * (b - a);
const angDiff = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const placePts = (order, soft) => Object.fromEntries(order.map((id, i) => [id, placeScore(i, order.length, soft)]));

export function createLive(ctx) {
  let G = null, raf = 0, last = 0, inputs = {};
  const S = () => ctx.S();
  const nameOf = id => id === 'cpu' ? 'Abu Shanab' : (S().players[id] || S().left?.[id])?.name || 'Player';
  const teamOf = id => S().mode === 'teams' ? S().players[id]?.team || null : null;
  const sameTeam = (a, b) => { const t = teamOf(a); return !!t && t === teamOf(b); };

  function start(type, ids, opts = {}) {
    stop(); inputs = {};
    // in team play everyone on a team shares the team's colour; otherwise each player gets their own
    const color = {}; ids.forEach((id, i) => { const t = teamOf(id); color[id] = (t && S().teams?.find(x => x.id === t)?.color) || PAL[i % PAL.length]; });
    G = { type, ids, color, t: 0, turn: opts.turn || '', count: opts.turn ? 5 : 3, over: false, banner: '', bannerT: 0, rounds: Math.max(1, Math.min(+opts.rounds || (type === 'rope' ? 3 : 5), ids.length > 14 && type !== 'rope' ? 3 : 15)), ...SETUP[type](ids, opts) };
    for (const k of ['fast', 'slow']) { MO[k] = stream(MO[k].need); for (const id in MO[k].need) MO[k].need[id] = 1; }
    last = performance.now(); raf = requestAnimationFrame(loop);
    ctx.changed();
  }
  function stop() { cancelAnimationFrame(raf); raf = 0; }
  // someone was taken out of the night: the game goes on without them
  function drop(pid) {
    const g = G; if (!g || g.over || !g.ids.includes(pid) || g.left?.includes(pid)) return;
    (g.left ||= []).push(pid); delete inputs[pid]; const rest = g.ids.filter(id => !g.left.includes(id));
    if (g.type === 'pong') return; // see pongTidy
    if (g.type === 'guard' && g.lives[pid] > 0) { g.lives[pid] = 0; g.outOrder.push(pid); }
    if (g.cars) delete g.cars[pid]; if (g.heads?.[pid]) g.heads[pid].alive = false; if (g.men) delete g.men[pid];
    if (g.type === 'rope') { const sd = g.side[pid]; delete g.side[pid]; if (!Object.values(g.side).includes(sd)) g.side.cpu = sd; } // an empty end of the rope gets Abu Shanab
    if (g.type !== 'trails') { if (g.type !== 'guard') g.ids = rest; if (g.order) g.order = g.order.filter(id => id !== pid); } // the lines on the Light Trails floor are numbered by this list, so it waits for the next round
    rest.forEach(need); // phones drawing the game get a fresh picture, without them
    if (rest.length < 2) { say(rest.length ? `${nameOf(rest[0])} is the only one left` : 'Everybody left', 2); endGame(); }
    ctx.changed();
  }
  // table tennis: a side that left gives up its match and its place in line; a partner plays on alone
  function pongTidy(g) {
    const gone = id => g.left.includes(id), none = u => u.every(gone), n = g.q.length;
    g.q = g.q.filter(u => !none(u)); g.matches -= n - g.q.length; for (const u of g.q) for (const id of u.filter(gone)) u.splice(u.indexOf(id), 1);
    if (g.champ) return;
    if (g.pause > 0) { if (g.q.length < 2) { g.champ = g.q[0] || []; g.rank = g.rank.filter(u => u !== g.champ); g.rank.unshift(g.champ); g.q = []; if (g.champ.length) say(`${sideNames(g.champ)} ${g.champ.length > 1 ? 'are the champions' : 'is the champion'}!`, 3.4); ctx.changed(); } return; }
    g.cur.forEach((u, k) => {
      if (none(u)) { if (g.quit) return; g.quit = true; g.pts[1 - k] = g.goal - 1; g.hold = 0; g.ball = { x: CX, y: k ? H : 0, vx: 0, vy: k ? 1 : -1, wait: 0 }; return; } // the ball drops behind the empty side
      const off = u.filter(gone); if (!off.length) return; for (const id of off) u.splice(u.indexOf(id), 1);
      u.forEach((id, i) => { const w = 1 / u.length, o = u.length > 1 ? .07 : 0; g.zone[id] = [Math.max(0, i * w - o), Math.min(1, (i + 1) * w + o)]; }); g.tell = true; ctx.changed();
    });
  }
  // v is the stick (x, y), the button, and how often the button was pressed. s grows with every message, so one that arrives late is dropped
  const heard = {}, order = {};
  function input(pid, v, s) {
    if (!G || !Array.isArray(v) || !G.ids.includes(pid)) return;
    if (s > 0) { if (s <= order[pid]) return; order[pid] = s; }
    const prev = inputs[pid] || [], now = performance.now(), quiet = now - (heard[pid] || 0); heard[pid] = now;
    inputs[pid] = v.slice(0, 4).map(Number);
    if (LIVE[G.type].ctl === 'tap') { const n = +v[0] || 0, seen = G.tapSeen ||= {}, was = seen[pid] > n ? 0 : seen[pid] || 0; seen[pid] = n; // a phone that came back counts from 0 again
      // a slow link sends many taps at once: take as many as two fast thumbs could have done since the last message
      if (n > was && !(G.count > 0) && !(G.pause > 0)) (G.taps ||= {})[pid] = (G.taps[pid] || 0) + Math.min(n - was, 4 + Math.ceil(Math.min(3000, quiet) * .016)); }
    if ((LIVE[G.type].ctl === 'stick' || LIVE[G.type].ctl === 'arrows') && (v.length > 3 ? +v[3] > (prev[3] || 0) : v[2] && !prev[2])) (G.press ||= {})[pid] = true;
  }
  function loop(now) {
    // a TV that can't keep up takes more steps per picture, so the game itself never runs in slow motion
    const dt = Math.min(.12, (now - last) / 1000); last = now;
    if (G) {
      if (G.left?.length && G.type === 'pong' && !G.over) pongTidy(G);
      // a phone with a direct link speaks ten times a second. If it goes silent, let go of its stick
      for (const id in inputs) if (inputs[id].length > 3 && now - heard[id] > 800 && ctx.direct(id)) inputs[id] = [0, 0, 0, inputs[id][3]];
      if (G.count > 0) G.count -= dt; else for (let left = dt; left > .0005 && !G.over;) { const s = Math.min(.025, left); left -= s; G.t += s; STEP[G.type](G, s); }
      if (G.bannerT > 0) G.bannerT -= dt;
      draw(); mirrorOut(now);
    }
    raf = requestAnimationFrame(loop);
  }
  // Phones get the game itself, only what changed, and the whole picture when a phone asks. Two groups:
  // fast: phones with a direct link, 20 to 30 times a second. What must arrive goes in order, positions go the quick way.
  // slow: phones without one, a few times a second through the online service, as far as the allowance goes.
  const stream = (need = {}) => ({ n: 0, i: 0, at: 0, all: 0, seen: {}, need, len: {}, path: {}, k: Math.random() * 1e6 | 0 });
  let MO = { fast: stream(), slow: stream() }, slowN = 0, slowAt = 0;
  const need = pid => { const d = ctx.direct(pid); if (!d && G && !G.ids.includes(pid)) return; // someone waiting for their turn without a direct link watches the TV
     delete MO[d ? 'slow' : 'fast'].need[pid]; MO[d ? 'fast' : 'slow'].need[pid] = 1; };
  const r1 = x => typeof x === 'number' ? (Math.abs(x) < 20 ? Math.round(x * 100) / 100 : Math.round(x * 10) / 10) : Array.isArray(x) ? x.map(r1) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([a, b]) => [a, r1(b)])) : x;
  function mirrorOut(now) {
    if (now - slowAt > 1000) { slowAt = now; const ids = ctx.slow().filter(id => G.ids.includes(id)), k = ids.length; for (const id in MO.slow.need) if (!ids.includes(id)) delete MO.slow.need[id]; if (k !== slowN) { slowN = k; ctx.changed(); } }
    if (!MIRROR[G.type]) return;
    for (const id in MO.fast.need) if (!ctx.direct(id)) delete MO.fast.need[id];
    const nf = Object.keys(MO.fast.need).length, pic = slowShare(slowN).pic;
    if (nf && now - MO.fast.at >= (nf > 14 ? 46 : 31)) feedOut(MO.fast, now, true);
    if (pic && Object.keys(MO.slow.need).length && now - MO.slow.at >= pic) feedOut(MO.slow, now, false);
  }
  function feedOut(F, now, fast) {
    const M = MIRROR[G.type]; F.at = now;
    const all = { type: G.type, ids: G.ids, color: G.color, rounds: G.rounds, over: G.over, hold: G.pause > 0, banner: G.bannerT > 0 ? G.banner : '', count: Math.max(0, Math.ceil(G.count)) }, quick = {}, ents = {};
    for (const k of M.top) all[k] = r1(G[k]); for (const k of M.quick) if (G[k] !== undefined) quick[k] = r1(G[k]);
    if (M.many) for (const [id, e] of Object.entries(G[M.many])) ents[id] = M.f.map(f => r1(typeof e[f] === 'boolean' ? +e[f] : e[f] ?? 0));
    if (now - F.all > 1000) { F.all = now; for (const k in F.seen) if (k[0] !== 'g') delete F.seen[k]; } // once a second everything again, in case the last position of something got lost
    const diff = (kind, now2) => { const out = {}; for (const k in now2) { const s = JSON.stringify(now2[k]); if (F.seen[kind + k] !== s) { F.seen[kind + k] = s; out[k] = now2[k]; } } return out; };
    const g = diff('g', all), q = diff('q', quick), e = diff('e', ents), p = {}, pt = a => a && [Math.round(a[0]), Math.round(a[1])];
    if (G.type === 'trails') for (const [id, h] of Object.entries(G.heads)) { let L = F.len[id] || 0; if (F.path[id] !== h.path) { L = 0; F.path[id] = h.path; } if (h.path.length > L || !L) p[id] = [L, h.path.slice(L).map(pt)]; F.len[id] = h.path.length; }
    const some = o => Object.keys(o).length > 0, sure = !fast || some(g) || some(p); if (sure) F.n++; F.i++;
    const a = sure ? JSON.stringify(fast ? { t: 'lv', n: F.n, g, p } : { t: 'lv', n: F.n, i: F.i, k: F.k, g, p, q, e }) : '', b = fast && (some(q) || some(e)) ? JSON.stringify({ t: 'le', i: F.i, k: F.k, q, e }) : ''; let full = null;
    for (const id in F.need) {
      const put = (s, quickly) => fast ? ctx.raw(id, s, quickly) : (ctx.to(id, JSON.parse(s)), true);
      if (F.need[id] === 1) { full ||= JSON.stringify({ t: 'lv', n: F.n, i: F.i, k: F.k, f: 1, g: all, q: quick, e: ents, p: G.type === 'trails' ? Object.fromEntries(Object.entries(G.heads).map(([i, h]) => [i, [0, h.path.map(pt)]])) : {} }); if (put(full)) F.need[id] = 2; }
      else { if (a && !put(a)) F.need[id] = 1; else if (b) put(b, true); }
    }
  }
  // draws a little coarser on a device that can't keep up, and goes back to sharp when that turns out not to help (a 30 Hz screen)
  const pace = least => { let q = 1, avg = .016, at = 0, prev = 0, tried = 0, before = 0, off = false;
    return { k(width) { const now = performance.now(), d = Math.min(.1, (now - prev) / 1000); prev = now; avg += (d - avg) * .04; if (off || now - at < 1500) return q; at = now;
      if (tried >= 2 && avg > before * .9) { off = true; return q = 1; }
      if (avg > .0235 && width * q * .8 >= least) { if (!tried) before = avg; tried++; q *= .8; } return q; } }; };
  const tvQ = pace(900);
  // The phone's side: keeps the picture up to date and draws it around your own player. ask(): send me everything.
  // pad(): my stick and button right now. direct(): is there a direct link. Your own player answers your thumb at once and is
  // then pulled gently to where the TV says it is; everything else moves on along its path until the next update.
  function mirror(cv, me, ask, pad = () => [0, 0, 0, 0], direct = () => true) {
    let n = -1, qi = -1, T = null, at = 0, eat = 0, asked = 0, cam = null, prev = 0, stopAt = 0, P = null; const Q = pace(300); PV = true;
    const want = () => { if (Date.now() - asked > (direct() ? 600 : 2000)) { asked = Date.now(); ask(); } };
    const moved = m => { if (!T || m.k !== T.k || !(m.i > qi)) return; qi = m.i; eat = performance.now(); Object.assign(T, m.q); const M = MIRROR[T.type]; for (const id in m.e) T.ents[id] = Object.fromEntries(M.f.map((f, i) => [f, m.e[id][i]])); };
    const feed = m => {
      at = performance.now();
      if (m.t === 'le') return moved(m);
      if (!m.f && (!T || m.n !== n + 1)) { if (m.n > n) want(); return; } n = m.n;
      if (m.f) { T = { k: m.k, t: T?.t || 0, puffs: [], ents: {}, path: {} }; G = null; P = null; qi = -1; if (m.g.type === 'race') trackInit(); }
      if (m.g.round !== undefined && T.round !== undefined && m.g.round !== T.round) { cam = null; P = null; }
      Object.assign(T, m.g); if (m.e) moved(m);
      for (const id in m.p) { const [s, pts] = m.p[id]; (T.path[id] ||= []).length = Math.min(s, T.path[id].length); T.path[id].push(...pts); }
    };
    // where a thing is by now, going by its last known speed
    const onward = (e, a) => { if (T.type === 'trails') { const sp = Math.min(250, 165 + (T.rt || 0) * 3) * (e.fast > 0 ? 1.55 : 1); return { ...e, x: e.x + Math.cos(e.h) * sp * a, y: e.y + Math.sin(e.h) * sp * a }; } const k = (1 - Math.exp(-2 * a)) / 2; return { ...e, x: e.x + e.vx * k, y: e.y + e.vy * k }; };
    // my own player, moved here by the same rules as on the TV
    const mineNow = (e, to, dt, v) => {
      if (!P || Math.hypot(P.x - to.x, P.y - to.y) > (direct() ? 220 : 380)) P = { ...to, cd: 0, n: v[3], burst: 0 };
      let [x, y] = v; const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } const near = r => 1 - Math.exp(-dt * r);
      if (T.type === 'trails') { const sp = Math.min(250, 165 + (T.rt || 0) * 3) * (e.fast > 0 ? 1.55 : 1); if (m > .2) P.h += Math.max(-4.2 * dt, Math.min(4.2 * dt, angDiff(Math.atan2(y, x), P.h))); P.x += Math.cos(P.h) * sp * dt; P.y += Math.sin(P.h) * sp * dt; P.h += angDiff(to.h, P.h) * near(3); }
      else {
        const grip = e.off > 0 ? 780 : 1500; P.vx += x * grip * dt; P.vy += y * grip * dt; P.cd -= dt; P.burst -= dt;
        if (v[3] > P.n) { if (P.cd <= 0) { const d = m > .2 ? [x, y] : [P.vx, P.vy], q = Math.hypot(...d) || 1, kick = T.type === 'race' ? 520 : 620; P.vx += d[0] / q * kick; P.vy += d[1] / q * kick; P.cd = 1.6; P.burst = .35; } } P.n = v[3];
        const f = Math.max(0, 1 - 2 * dt); P.vx *= f; P.vy *= f; P.x += P.vx * dt; P.y += P.vy * dt; P.vx += (e.vx - P.vx) * near(4); P.vy += (e.vy - P.vy) * near(4);
        if (e.a !== undefined && T.type === 'race' && Math.hypot(P.vx, P.vy) > 40) P.a += angDiff(Math.atan2(P.vy, P.vx), P.a) * Math.min(1, dt * 12);
      }
      P.x += (to.x - P.x) * near(5); P.y += (to.y - P.y) * near(5);
      const d = { ...to, x: P.x, y: P.y }; if (T.type === 'trails') d.h = P.h; else { d.vx = P.vx; d.vy = P.vy; if (P.burst > 0) d.boost = P.burst; if (T.type === 'race') d.a = P.a; } return d;
    };
    const frame = now => {
      if (!cv.isConnected || stopAt) return; requestAnimationFrame(frame); const dt = Math.min(.05, (now - prev) / 1000); prev = now;
      if (!T || now - at > (direct() ? 900 : 4000)) want(); if (!T) return; cv.classList.add('on');
      const M = MIRROR[T.type], near = direct(), k0 = 1 - Math.exp(-dt * (near ? 32 : 11)); T.t += dt; G ||= {}; const old = M.many ? G[M.many] || {} : {};
      const still = T.count > 0 || T.hold || T.over, age = still ? 0 : Math.min(near ? .25 : .7, (now - eat) / 1000 + (near ? .02 : .12)), v = pad();
      const ease = (o, e) => { if (!o || Math.hypot(o.x - e.x, o.y - e.y) > 160) return { ...e }; const d = { ...e, x: o.x + (e.x - o.x) * k0, y: o.y + (e.y - o.y) * k0 }; for (const f of ['a', 'h']) if (e[f] !== undefined) d[f] = o[f] + angDiff(e[f], o[f]) * k0; return d; };
      const balls = T.balls?.map((b, i) => { const to = still || b.wait > 0 ? b : { ...b, x: b.x + b.vx * age, y: b.y + b.vy * age }; return T.balls.length === G.balls?.length ? ease(G.balls[i], to) : { ...to }; });
      let pads = T.pad; if (T.pad) { pads = {}; for (const id in T.pad) { const o = G.pad?.[id] ?? T.pad[id]; pads[id] = o + (T.pad[id] - o) * k0; }
        if (T.lives?.[me] > 0 && !still) { // my paddle follows my stick straight away
          P ||= { u: T.pad[me] ?? .5, n: v[3], cd: 0, dash: 0 }; const g = { ...T, pad: { [me]: P.u } }, c = guardPaddle(g, T.ids.indexOf(me), me).c, d = (-Math.sin(c) * v[0] + Math.cos(c) * v[1]) * (Math.sin(c) > .2 ? -1 : 1);
          P.cd -= dt; P.dash -= dt; if (v[3] > P.n && P.cd <= 0) { P.dash = .22; P.cd = 1.2; } P.n = v[3]; P.u += d * (P.dash > 0 ? 3.6 : 1.5) * dt; P.u += ((T.pad[me] ?? .5) - P.u) * (1 - Math.exp(-dt * 5)); pads[me] = P.u = Math.max(0, Math.min(1, P.u)); } else P = null; }
      G = { ...T, count: 0, bannerT: 0, pad: pads, balls };
      if (M.many) { G[M.many] = {}; for (const id in T.ents) { const e = T.ents[id], go = !still && e.alive !== 0 && !e.done, to = go ? onward(e, age) : e; if (id === me && !go) P = null;
        const d = G[M.many][id] = id === me && go ? mineNow(e, to, dt, v) : ease(old[id], to); if (T.type === 'trails') d.path = T.path[id] || []; else if (T.type === 'bumper') d.a = old[id]?.a; } }
      const r = cv.getBoundingClientRect(); if (!r.width) return; const dpr = Math.min(2, devicePixelRatio || 1) * Q.k(r.width * Math.min(2, devicePixelRatio || 1)), pw = Math.round(r.width * dpr), ph = Math.round(r.height * dpr); if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
      const c = cv.getContext('2d'), mine = M.many && G[M.many][me], on = mine && mine.alive !== 0;
      const w = T.type === 'guard' ? Math.max(M.cam, M.cam * pw / ph) : on ? M.cam : Math.max(W, H * pw / ph), h = w * ph / pw, clamp = (v, s, L) => s > L + 120 ? L / 2 : Math.max(s / 2 - 60, Math.min(L - s / 2 + 60, v));
      const to = [on ? clamp(mine.x, w, W) : CX, on ? clamp(mine.y, h, H) : CY, w]; cam = cam ? cam.map((v, i) => v + (to[i] - v) * (1 - Math.exp(-dt * (i === 2 ? 4 : 14)))) : to;
      const k = pw / cam[2]; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#0b0b0f'; c.fillRect(0, 0, pw, ph); c.setTransform(k, 0, 0, k, pw / 2 - cam[0] * k, ph / 2 - cam[1] * k);
      BX = BY = 1000; LS = Math.min(2, 13 * dpr / k / 19); DRAW[T.type](c, G);
      if (on) { c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.arc(mine.x, mine.y, T.type === 'trails' ? 20 : 40, 0, TAU); c.stroke(); }
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.textAlign = 'center'; const cx = r.width / 2;
      if (T.count > 0) { c.fillStyle = '#0b0b0fb0'; c.fillRect(0, 0, r.width, r.height); c.fillStyle = '#d9b25f'; c.font = '800 90px Schibsted Grotesk,system-ui'; c.fillText(T.count, cx, r.height / 2 + 30); }
      else if (T.banner) { c.font = '800 17px Schibsted Grotesk,system-ui'; const bw = Math.min(r.width - 16, c.measureText(T.banner).width + 28); c.fillStyle = '#0b0b0fd9'; c.fillRect(cx - bw / 2, 8, bw, 34); c.fillStyle = '#d9b25f'; c.fillText(T.banner, cx, 31, r.width - 24); }
    };
    requestAnimationFrame(frame); want();
    return { feed, want, stop: () => { stopAt = 1; }, get on() { return !!T; }, get _() { return { T, G, P }; } };
  }
  let PV = false, LS = 1; // drawing for a phone, and how much bigger names are there
  // the stick, the same for every game: which way it points on the TV and how far it's pushed (0 to 1)
  const stick = id => { const v = inputs[id] || []; let x = +v[0] || 0, y = +v[1] || 0; const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } return [x, y, Math.min(1, m)]; };
  const say = (text, s = 2.2) => { G.banner = text; G.bannerT = s; };
  const endGame = () => { if (G.over) return; G.over = true; ctx.changed(); setTimeout(() => ctx.done(), 1800); };

  // ---------- Goal Guard ----------
  const GR = 400, BR = 13;
  const SETUP = {
    guard(ids) { const n = Math.max(1, ids.length); return { span: TAU / n, lives: Object.fromEntries(ids.map(id => [id, 3])), saves: {}, lost: {}, outOrder: [], balls: [], nextBall: 0, speed: 330, flash: {} }; },
    bumper(ids) { return { R0: RY0, R: RY0, cars: spawnCars(ids, RY0), wins: {}, kos: {}, round: 1, pause: 0, calm: ids.length > 14 ? 10 : 18 }; },
    soccer(ids) {
      const team = {}; ids.forEach((id, i) => team[id] = S().mode === 'teams' && S().players[id]?.team ? (S().players[id].team === S().teams[0]?.id ? 'A' : 'B') : (i % 2 ? 'B' : 'A'));
      if (!ids.some(id => team[id] === 'B') && ids.length > 1) team[ids[ids.length - 1]] = 'B';
      return { team, score: { A: 0, B: 0 }, goals: {}, ...kickoff(ids, team), pause: 0, lastTouch: null };
    },
    trails(ids) { return { pts: Object.fromEntries(ids.map(id => [id, 0])), wins: {}, round: 1, ...trailRound(ids), pause: 0 }; },
    race(ids, opts) { trackInit(); return { cars: gridCars(ids), order: [], laps: opts.laps || RACE_LAPS, firstDone: 0 }; },
    rope(ids) { return { side: ropeSides(ids), pos: 0, vel: 0, wins: {}, round: 1, pause: 0, pulls: {}, rt: 0 }; },
    // a knockout, drawn as a ladder (ladder.js). Pairs (or singles) meet, the losers are out, the winners move on to the next round
    pong(ids, opts) {
      const q = pongSides(ids, opts.one || ids.length < 4 || S().mode !== 'teams' ? 1 : 2); // pairs only make sense in teams
      if (q.length < 2) q.push(['cpu']);
      const mixed = q.some(u => !sameTeam(q[0][0], u[0]));
      const g = { count: 7, lad: { rounds: [], champ: null }, by: {}, q, matches: q.length - 1, match: 0, rank: [], won: {}, scored: {}, pad: {}, pause: 0, hits: 0, serve: 0, two: q.some(u => u.length > 1), mixed };
      pongDraw(g); pongMatch(g); return g;
    }
  };
  // pairs come from one team. An odd player makes a trio, so everyone plays and nobody plays twice
  function pongSides(ids, size) {
    const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const by = {}; mix(ids).forEach(id => (by[teamOf(id) || '-'] ||= []).push(id));
    const groups = mix(Object.values(by)).map(m => { const out = []; while (m.length) out.push(m.splice(0, m.length === size + 1 && size > 1 ? size + 1 : size)); return out; }), line = [];
    while (groups.some(g => g.length)) groups.sort((a, b) => b.length - a.length).forEach(g => { if (g.length) line.push(g.shift()); });
    return line;
  }
  // once a round is over, the winners are drawn against each other. The line g.q keeps who is still in, the next to play first
  // g.left: players who were taken out of the night. Whoever waits for a side that left moves on without a match
  const sideLeft = (g, u) => !!g.left?.length && u.every(id => g.left.includes(id));
  function pongNext(g) {
    g.lad.left = g.left;
    if (g.lad.champ) return null;
    for (const e of g.left?.length ? g.lad.rounds.at(-1) || [] : []) if (e.b && e !== g.m && winnerOf(e) === null && (sideLeft(g, e.a) || sideLeft(g, e.b))) { e.w = sideLeft(g, e.a) ? 1 : 0; e.walk = true; }
    return g.lad.rounds.at(-1)?.find(e => e.b && winnerOf(e) === null);
  }
  function pongDraw(g) {
    if (pongNext(g)) return; const last = g.lad.rounds.at(-1), list = (last ? last.map(winnerOf) : g.q).filter(u => !sideLeft(g, u));
    if (last && list.length < 2) { if (!g.champ) { g.champ = list[0] || winnerOf(last[0]); g.rank = [g.champ, ...g.rank.filter(u => u !== g.champ)]; } g.lad.champ = g.champ; g.q = []; return; }
    // the other teams all left: whoever is still in wins together, since teammates never play each other
    if (last && g.mixed && list.every(u => sameTeam(u[0], list[0][0]))) { g.champ = list.flat(); g.q = []; g.rank.unshift(g.champ); g.lad.champ = g.champ; say(`${sideNames(g.champ)} win the table!`, 3.4); return; }
    const round = drawRound(list, (a, b) => g.mixed && sameTeam(a[0], b[0]), !last); g.lad.rounds.push(round);
    g.q = [...round.filter(e => e.b).flatMap(e => [e.a, e.b]), ...round.filter(e => !e.b).map(e => e.a)];
  }
  function pongMatch(g) {
    const m = g.m = pongNext(g), { a, b } = m, left = g.lad.rounds.at(-1).reduce((n, e) => n + (e.b ? 2 : 1), 0); g.q = g.q.filter(u => u !== a && u !== b);
    g.cur = [a, b]; for (const id of [...a, ...b]) delete inputs[id]; g.pts = [0, 0]; g.ball = null; g.match++; g.serve = Math.random() < .5 ? 0 : 1;
    g.goal = left === 2 ? 3 : left <= 4 ? 2 : g.matches > 9 ? 1 : 2;
    g.stage = roundName(left);
    // everyone on a side covers their own part, with a little overlap to argue about
    g.zone = {}; for (const u of g.cur) u.forEach((id, i) => { const w = 1 / u.length, o = u.length > 1 ? .07 : 0; g.zone[id] = [Math.max(0, i * w - o), Math.min(1, (i + 1) * w + o)]; g.pad[id] = (i + .5) * w; });
    delete inputs.cpu; g.quit = false;
  }
  // the players' phones get the same table: right after every hit, and 25 times a second over a direct link
  function pongFeed(g, dt) {
    g.fq = (g.fq || 0) + dt; g.fs = (g.fs || 0) + dt; const quick = g.fq > .04, slow = g.tell || g.fs > .6; if (!quick && !slow) return; if (quick) g.fq = 0; if (slow) { g.fs = 0; g.tell = false; }
    const b = g.ball, r = x => Math.round(x), p = g.cur.flatMap((u, s) => u.map(id => [id, Math.round(g.pad[id] * 500) / 500, s]));
    for (const [id, , s] of p) if (id !== 'cpu' && !isBot(id) && (ctx.direct(id) ? quick || slow : slow)) ctx.to(id, { t: 'pg', m: g.match, s, z: g.zone[id], w: pongPad(g), pts: g.pts, p, b: b ? [r(b.x), r(b.y), r(b.vx), r(b.vy), Math.max(0, (b.wait || 0) + (g.hold > 0 ? g.hold : 0))] : null });
  }
  // in a long rally the paddles shrink, down to a bit over half, so every point ends
  const pongPad = g => Math.max(.5, 1 - Math.max(0, g.hits - 2) * .055);
  const beatBy = (g, id) => g.by[id] ? `${sideNames(g.by[id])} knocked you out. ` : '';
  const PONG_OUT = () => S().mode === 'teams' ? "You're out. Cheer for your team!" : "You're out. Pick someone to cheer for!";
  const sideNames = u => u.map(nameOf).join(u.length > 2 ? ', ' : ' and ');
  function guardPaddle(g, k, id) {
    const s0 = -Math.PI / 2 - g.span / 2 + k * g.span, c = s0 + g.span / 2;
    let u = g.pad?.[id]; if (!isFinite(u)) u = .5; u = Math.max(0, Math.min(1, u));
    if (Math.sin(c) > .2) u = 1 - u; // so sliding right moves the paddle right on the TV
    return { s0, c, a: s0 + g.span * (.14 + .72 * u), half: Math.max(.16, g.span * .17) };
  }
  function newBall(g) { const a = rnd(0, TAU); g.balls.push({ x: CX, y: CY, vx: Math.cos(a) * g.speed, vy: Math.sin(a) * g.speed, wait: .7 }); }

  // ---------- Bumper Blast ----------
  // a rounded rectangle that fills the whole TV under the scores; R is its half-height, and it shrinks late in a round
  const RY0 = 410, ASP = 1.8, rxOf = R => R * ASP, cornerOf = R => 110 * R / RY0;
  // how far a point is outside the rounded edge (negative = inside)
  const edgeDist = (x, y, R) => { const hw = rxOf(R), r = cornerOf(R), qx = Math.max(Math.abs(x - CX) - (hw - r), 0), qy = Math.max(Math.abs(y - CY) - (R - r), 0); return (qx > 0 && qy > 0 ? Math.hypot(qx, qy) : Math.max(Math.abs(x - CX) - hw + r, Math.abs(y - CY) - R + r)) - r; };
  const offIsland = (x, y, R) => edgeDist(x, y, R) > 20; // most of the car has to be over the edge
  function spawnCars(ids, R) { return Object.fromEntries(ids.map((id, i) => { const a = i / ids.length * TAU; return [id, { x: CX + Math.cos(a) * rxOf(R) * .5, y: CY + Math.sin(a) * R * .5, vx: 0, vy: 0, alive: true, fall: 0, cd: 0, hit: null }]; })); }
  // bots drive here on the TV, where they can see the island: they keep off the edge, line up behind someone near it and boost them off
  const isBot = id => String(id).startsWith('bot');
  function botDrive(g, id, c, cars) {
    const B = (g.bot ||= {})[id] ||= { skill: rnd(.8, 1.05), next: 0, v: [0, 0], boost: false };
    B.boost = false; if (g.rt < B.next) return B; B.next = g.rt + rnd(.08, .16) / B.skill;
    const here = edgeDist(c.x, c.y, g.R), sp = Math.hypot(c.vx, c.vy);
    // heading for the edge? brake and turn back toward the middle
    const ahead = edgeDist(c.x + c.vx * .45, c.y + c.vy * .45, g.R);
    const keep = Math.max(55, 95 * g.R / g.R0); if (here > -keep || ahead > -keep * .45) { const dx = CX - c.x, dy = CY - c.y, n = Math.hypot(dx, dy) || 1; B.v = [dx / n, dy / n]; return B; }
    let best = null, bd = 1e9;
    for (const [oid, o] of cars) if (oid !== id && o.alive && !sameTeam(id, oid)) { const d = Math.hypot(o.x - c.x, o.y - c.y) + edgeDist(o.x, o.y, g.R) * -.6; if (d < bd) { bd = d; best = o; } }
    if (!best) { B.v = [0, 0]; return B; }
    // aim at a spot just behind the target, on the side away from its nearest edge, so the hit pushes it outward
    const ox = best.x - CX, oy = best.y - CY, on = Math.hypot(ox / rxOf(1), oy) || 1, px = ox / rxOf(1) / on, py = oy / on, pn = Math.hypot(px, py) || 1;
    const tx = best.x - px / pn * 46, ty = best.y - py / pn * 46;
    let dx = tx - c.x, dy = ty - c.y; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    if (d < 70) { const ex = best.x - c.x, ey = best.y - c.y, en = Math.hypot(ex, ey) || 1; dx = ex / en; dy = ey / en; }
    const wob = (1.05 - B.skill) * .9; B.v = [dx + rnd(-wob, wob), dy + rnd(-wob, wob)];
    // boost when lined up, close, and the burst won't carry the bot off the edge too
    const tdx = best.x - c.x, tdy = best.y - c.y, td = Math.hypot(tdx, tdy) || 1, lined = (tdx * dx + tdy * dy) / td;
    if (c.cd <= 0 && td < 240 && lined > .9 && edgeDist(c.x + tdx / td * 200, c.y + tdy / td * 200, g.R) < -10 && Math.random() < B.skill * .85) B.boost = true;
    if (sp > 700 && edgeDist(c.x + c.vx * .6, c.y + c.vy * .6, g.R) > -40) B.v = [-c.vx / sp, -c.vy / sp];
    return B;
  }

  // ---------- Table Soccer ----------
  const FX0 = 120, FX1 = 1480, FY0 = 110, FY1 = 790, GY0 = 340, GY1 = 560, SR = 32, KR = 18;
  function kickoff(ids, team) {
    const sides = { A: ids.filter(id => team[id] === 'A'), B: ids.filter(id => team[id] === 'B') }, men = {};
    for (const T of ['A', 'B']) sides[T].forEach((id, i) => { const n = sides[T].length; men[id] = { x: T === 'A' ? 420 : 1180, y: FY0 + (FY1 - FY0) * (i + 1) / (n + 1), vx: 0, vy: 0 }; });
    return { men, ball: { x: CX, y: CY, vx: 0, vy: 0 } };
  }

  // ---------- Light Trails ----------
  const CELL = 8, GW = Math.ceil(W / CELL), GH = Math.ceil(H / CELL), M = 30;
  function trailRound(ids) {
    // everyone starts on a ring, all heading the same way round it, so nobody is pointed at anyone at the start
    const heads = {}; ids.forEach((id, i) => { const a = i / ids.length * TAU + .3; heads[id] = { x: CX + Math.cos(a) * 340, y: CY + Math.sin(a) * 270, h: a + Math.PI / 2, alive: true, path: [], gap: 0, nextGap: rnd(2.2, 3.6), fast: 0, ghost: 0 }; });
    return { heads, grid: new Int32Array(GW * GH), stamp: new Float32Array(GW * GH), rt: 0, items: [], nextItem: 4 };
  }

  // ---------- Grand Prix (racing) ----------
  // steer with the stick just like Bumper Blast: push where you want to go, Boost for a burst. The grass beside the road is slow, and a soft rail keeps everyone on the course
  const RACE_LAPS = 2, TRK = { pts: null, len: 0 };
  // a proper circuit: long start straight, a fast sweeper, a tight hairpin, a little chicane and a long run home
  const TRACK_CP = [[320, 150], [1250, 150], [1430, 220], [1450, 360], [1180, 410], [1080, 500], [1180, 590], [1450, 640], [1430, 780], [1250, 805], [1000, 800], [900, 745], [800, 800], [330, 805], [170, 720], [140, 450], [180, 240]];
  const TRACK_W = 136;
  function trackInit() {
    if (TRK.pts) return;
    const cp = TRACK_CP, n = cp.length, raw = [];
    for (let i = 0; i < n; i++) { const p0 = cp[(i - 1 + n) % n], p1 = cp[i], p2 = cp[(i + 1) % n], p3 = cp[(i + 2) % n];
      for (let k = 0; k < 90; k++) { const t = k / 90, t2 = t * t, t3 = t2 * t; raw.push([0, 1].map(q => .5 * (2 * p1[q] + (-p0[q] + p2[q]) * t + (2 * p0[q] - 5 * p1[q] + 4 * p2[q] - p3[q]) * t2 + (-p0[q] + 3 * p1[q] - 3 * p2[q] + p3[q]) * t3))); } }
    raw.push(raw[0]);
    const pts = []; let len = 0;
    raw.forEach(([x, y], i) => { if (i) len += Math.hypot(x - raw[i - 1][0], y - raw[i - 1][1]); pts.push({ x, y, d: len }); });
    const N = pts.length - 1;
    for (let i = 0; i < pts.length; i++) { const a = pts[(i - 6 + N) % N], b = pts[i], c2 = pts[(i + 6) % N]; const ax = b.x - a.x, ay = b.y - a.y, bx = c2.x - b.x, by = c2.y - b.y; const cr = ax * by - ay * bx, la = Math.hypot(ax, ay), lb = Math.hypot(bx, by), lc = Math.hypot(c2.x - a.x, c2.y - a.y); const k = la && lb && lc ? 2 * Math.abs(cr) / (la * lb * lc) : 0; b.k = k; b.turn = Math.sign(cr); b.safe = Math.min(900, Math.sqrt(1100 / Math.max(k, 1e-4))); b.nx = -(c2.y - a.y) / (lc || 1); b.ny = (c2.x - a.x) / (lc || 1); }
    TRK.pts = pts; TRK.len = len;
    // tyre stacks: a few on the outside of the tightest corners, only where they stay clear of the road
    TRK.tyres = [];
    for (let i = 0; i < N; i += 30) { const p = pts[i]; if (p.k < 1 / 230) continue; const out = -p.turn, x = p.x + p.nx * (TRACK_W / 2 + 38) * out, y = p.y + p.ny * (TRACK_W / 2 + 38) * out;
      if (x < 24 || x > W - 24 || y < 24 || y > H - 24) continue;
      if (pts.some(q => Math.hypot(q.x - x, q.y - y) < TRACK_W / 2 + 26)) continue;
      if (TRK.tyres.some(t => Math.hypot(t.x - x, t.y - y) < 90)) continue;
      TRK.tyres.push({ x, y, ax: p.ny, ay: -p.nx }); }
  }
  // the grid: rows of three behind the line. s is how far along the course a car is, i the nearest point of the road
  function gridCars(ids) {
    const cars = {}; ids.forEach((id, k) => { const s = TRK.len * .06 - 34 - Math.floor(k / 3) * 46, i = trackIdx(s), P = TRK.pts[i], lane = (k % 3 - 1) * 38; cars[id] = { x: P.x + P.nx * lane, y: P.y + P.ny * lane, vx: 0, vy: 0, a: Math.atan2(-P.nx, P.ny), i, d: P.d, s: s - TRK.len * .06, lap: 0, cd: 0, boost: 0, done: 0, no: k + 1, off: 0 }; });
    return cars;
  }
  const trackIdx = d => { const L = TRK.len, x = ((d % L) + L) % L, P = TRK.pts; let lo = 0, hi = P.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (P[m].d < x) lo = m; else hi = m; } return hi; };
  const trackAt = d => TRK.pts[trackIdx(d)];
  const safeAhead = (d, look) => { let m = 1e9; for (let k = 0; k <= look; k += 20) m = Math.min(m, trackAt(d + k).safe); return m; };

  const sideName = (g, sd) => { const ids = Object.keys(g.side).filter(id => g.side[id] === sd), t = teamOf(ids.find(id => id !== 'cpu')); const tn = t && S().teams?.find(x => x.id === t)?.name; return tn || (ids.length === 1 ? nameOf(ids[0]) : sd === 'L' ? 'Left side' : 'Right side'); };
  // ---------- Pull the Rope ----------
  function ropeSides(ids) {
    const side = {}, tids = [...new Set(ids.map(id => teamOf(id)).filter(Boolean))];
    if (tids.length >= 2) ids.forEach(id => side[id] = tids.indexOf(teamOf(id)) % 2 ? 'R' : 'L');
    else ids.forEach((id, i) => side[id] = i % 2 ? 'R' : 'L');
    if (!ids.some(id => side[id] === 'R')) side.cpu = 'R';
    return side;
  }

  // taps a second over the whole game, and everyone from the fastest to the slowest
  const perSec = (g, id) => (g.pulls[id] || 0) / Math.max(1, g.secs || 0), tapRank = g => [...g.ids].sort((a, b) => (g.pulls[b] || 0) - (g.pulls[a] || 0));
  const carSize = n => n > 16 ? .84 : n > 9 ? .92 : 1;
  const STEP = {
    race(g, dt) {
      const L = TRK.len, P = TRK.pts, N = P.length - 1, list = Object.entries(g.cars);
      for (const [id, c] of list) {
        let [ax, ay] = stick(id), press = !!g.press?.[id];
        if (c.done) { ax = ay = 0; press = false; }
        else if (isBot(id)) {
          const B = (g.bot ||= {})[id] ||= { skill: rnd(.8, .98), lane: rnd(-46, 46) }, sp = Math.hypot(c.vx, c.vy), q = trackAt(P[c.i].d + 50 + sp * .13), tx = q.x + q.nx * B.lane - c.x, ty = q.y + q.ny * B.lane - c.y, n = Math.hypot(tx, ty) || 1;
          const want = Math.min(740, safeAhead(P[c.i].d, 150) * 1.15) * B.skill; ax = (tx / n * want - c.vx) / 260 + tx / n * .35; ay = (ty / n * want - c.vy) / 260 + ty / n * .35; const m = Math.hypot(ax, ay); if (m > 1) { ax /= m; ay /= m; }
          press = c.cd <= 0 && safeAhead(P[c.i].d, 420) > 800 && Math.random() < dt * .8;
        }
        c.off = Math.max(0, c.away - TRACK_W / 2) || 0;
        const grip = c.off > 0 ? 780 : 1500; c.vx += ax * grip * dt; c.vy += ay * grip * dt;
        c.cd -= dt; if (c.boost > 0) c.boost -= dt;
        if (press && c.cd <= 0) { const dm = Math.hypot(ax, ay) > .2 ? [ax, ay] : [c.vx, c.vy], n = Math.hypot(...dm) || 1; c.vx += dm[0] / n * 520; c.vy += dm[1] / n * 520; c.cd = 1.6; c.boost = .35; }
        const f = Math.max(0, 1 - (c.done ? 3 : 2) * dt); c.vx *= f; c.vy *= f;
        const sp = Math.hypot(c.vx, c.vy); if (sp > 900) { c.vx *= 900 / sp; c.vy *= 900 / sp; }
        c.x += c.vx * dt; c.y += c.vy * dt;
      }
      g.press = {};
      // cars nudge each other, but nobody gets thrown far. In a big field they are smaller, so there is room to pass
      const D = carSize(list.length) * 40;
      for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
        const a = list[i][1], b = list[j][1]; if (a.done || b.done) continue;
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d >= D || d === 0) continue;
        const nx = dx / d, ny = dy / d, o = (D - d) / 2; a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o;
        const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (rv < 0) { const imp = -.75 * rv; a.vx -= imp * nx; a.vy -= imp * ny; b.vx += imp * nx; b.vy += imp * ny; }
      }
      for (const [id, c] of list) {
        // nearest point of the road, looking only just ahead and behind, so nobody can cut across to another part of the course
        let bi = c.i, bd = 1e9; for (let k = -45; k <= 45; k++) { const i = ((c.i + k) % N + N) % N, d = (P[i].x - c.x) ** 2 + (P[i].y - c.y) ** 2; if (d < bd) { bd = d; bi = i; } }
        const p = P[bi], step = P[bi].d - P[c.i].d; c.s += step > L / 2 ? step - L : step < -L / 2 ? step + L : step; c.i = bi; c.away = Math.sqrt(bd);
        const rail = TRACK_W / 2 + 24; if (c.away > rail) { const nx = (c.x - p.x) / c.away, ny = (c.y - p.y) / c.away; c.x = p.x + nx * rail; c.y = p.y + ny * rail; const out = c.vx * nx + c.vy * ny; if (out > 0) { c.vx -= out * 1.3 * nx; c.vy -= out * 1.3 * ny; } c.away = rail; }
        const sp = Math.hypot(c.vx, c.vy); if (sp > 40) c.a += angDiff(Math.atan2(c.vy, c.vx), c.a) * Math.min(1, dt * 12);
        // dust on the grass, tyre marks when the car slides round a bend
        if (sp > 160 && c.off > 0 && Math.random() < dt * 14) (g.puffs ||= []).push({ x: c.x, y: c.y, r: rnd(6, 12), t: 0, life: rnd(.4, .8), grass: 1 });
        if (c.boost > .3 && !c.lit) { c.lit = 1; for (let q = 0; q < 5; q++) (g.puffs ||= []).push({ x: c.x - Math.cos(c.a) * 26 + rnd(-8, 8), y: c.y - Math.sin(c.a) * 26 + rnd(-8, 8), r: rnd(8, 14), t: 0, life: rnd(.4, .7) }); } else if (c.boost <= 0) c.lit = 0;
        if (c.done) continue;
        const lap = Math.floor(Math.max(0, c.s) / L); if (lap > c.lap) { c.lap = lap; if (lap >= g.laps) { c.done = g.t; g.order.push(id); if (!g.firstDone) g.firstDone = g.t; say(g.order.length === 1 ? `${nameOf(id)} wins the race!` : `${nameOf(id)} finishes ${ordinal(g.order.length)}`, 2.2); } else if (g.order.length === 0 && lap === g.laps - 1 && !g.lastLap) { g.lastLap = 1; say('Last lap!', 1.4); } ctx.changed(); }
      }
      const left = list.filter(([, c]) => !c.done).length;
      if (!left || (g.firstDone && g.t - g.firstDone > 20) || g.t > 180) endGame();
    },
    rope(g, dt) {
      if (g.pause > 0) { g.pause -= dt; if (g.pause <= 0) { if (g.round >= g.rounds || Object.values(g.wins).some(w => w > g.rounds / 2)) return endGame(); g.round++; g.pos = 0; g.vel = 0; g.rt = 0; g.rate = {}; } g.taps = {}; return; }
      g.rt += dt; g.secs = (g.secs || 0) + dt; g.rate ||= {};
      const force = { L: 0, R: 0 }, size = { L: 0, R: 0 };
      for (const [id, sd] of Object.entries(g.side)) {
        size[sd]++;
        let n = g.taps?.[id] || 0;
        if (isBot(id) || id === 'cpu') { const B = (g.bot ||= {})[id] ||= { rate: rnd(5.5, 7.5), acc: 0 }; B.acc += B.rate * dt; n = Math.floor(B.acc); B.acc -= n; }
        force[sd] += n; g.pulls[id] = (g.pulls[id] || 0) + n; g.rate[id] = (g.rate[id] || 0) * Math.exp(-dt / 1.6) + n / 1.6;
      }
      g.taps = {};
      g.heat ||= { L: 0, R: 0 }; for (const sd of ['L', 'R']) g.heat[sd] = g.heat[sd] * Math.max(0, 1 - 4 * dt) + force[sd] / Math.max(1, size[sd]) * 1.2;
      // each side pulls with its average tapping, so a bigger team isn't an automatic win
      const push = (force.R / Math.max(1, size.R) - force.L / Math.max(1, size.L)) * .028;
      g.vel = g.vel * Math.max(0, 1 - 2.5 * dt) + push; g.pos += g.vel * dt * 2.2;
      if (Math.abs(g.pos) >= 1) { const w = g.pos > 0 ? 'R' : 'L'; g.wins[w] = (g.wins[w] || 0) + 1; say(`${sideName(g, w)} win${sideName(g, w).endsWith('side') ? 's' : ''} round ${g.round}!`, 2.4); g.pause = 2.6; ctx.changed(); }
      else if (g.rt > 40) { const w = g.pos > 0 ? 'R' : 'L'; g.wins[w] = (g.wins[w] || 0) + 1; say(`Time! ${sideName(g, w)} pulled further`, 2.4); g.pause = 2.6; ctx.changed(); }
    },
    pong(g, dt) {
      const TW = 320, TY0 = 70, TY1 = 830, PW = pongPad(g) * 116;
      if (!g.opened) { g.opened = true; ctx.ladder?.(null); }
      if (g.champ && !g.lad.champ) { pongNext(g); g.lad.champ = g.champ; } // everyone else left
      if (g.pause > 0) { g.pause -= dt; if (g.pause <= 0) {
        // first who won, then the ladder with the winner moving up and the next match, then play
        if (!g.shown) { g.shown = true; if (!g.champ) pongDraw(g); ctx.ladder?.({ L: g.lad, hot: g.m, next: pongNext(g) }); g.pause = g.champ ? 4.6 : g.matches > 9 ? 3.2 : 4; ctx.changed(); return; }
        if (!g.champ) pongDraw(g); if (g.champ || g.match >= g.matches) return endGame(); ctx.ladder?.(null); g.shown = false; pongMatch(g); ctx.changed(); say(g.stage === 'The final' ? 'The final!' : `${sideNames(g.cur[0])} against ${sideNames(g.cur[1])}`, 1.6); g.hold = 1.4; } return; }
      const [a, b] = g.cur, bx = g.ball && !(g.ball.wait > 0) ? (g.ball.x - (CX - TW - 30)) / (TW * 2 + 60) : null;
      for (const id of [...a, ...b]) {
        const [lo, hi] = g.zone[id]; let u = g.pad[id];
        if (isBot(id) || id === 'cpu') { const B = (g.bot ||= {})[id] ||= { skill: id === 'cpu' ? .82 : rnd(.78, .93), aim: u }; const mid = (lo + hi) / 2, edge = hi - lo < .9 ? .07 : 0, to = bx == null || bx < (lo ? lo + edge : -1) || bx >= (hi < 1 ? hi - edge : 2) ? mid : bx; B.aim += (to + (Math.random() - .5) * (1 - B.skill) * .6 - B.aim) * Math.min(1, dt * 7 * B.skill); u += (B.aim - u) * Math.min(1, dt * 14); }
        // the paddle glides to where the finger is on the phone's table
        else { const to = inputs[id]?.[0]; if (to >= 0) u += (to - u) * Math.min(1, dt * (ctx.direct(id) ? 26 : 11)); }
        g.pad[id] = Math.max(lo, Math.min(hi, u));
      }
      pongFeed(g, dt);
      if (g.hold > 0) { g.hold -= dt; return; }
      const px = id => CX - TW - 30 + g.pad[id] * (TW * 2 + 60);
      if (!g.ball) { const dir = g.serve % 2 ? -1 : 1; g.ball = { x: CX + rnd(-160, 160), y: CY, vx: rnd(-150, 150), vy: 400 * dir, wait: .8 }; g.hits = 0; }
      const bl = g.ball; if (bl.wait > 0) { bl.wait -= dt; return; }
      const py = bl.y; bl.x += bl.vx * dt; bl.y += bl.vy * dt; (bl.trail ||= []).push([bl.x, bl.y]); if (bl.trail.length > 9) bl.trail.shift();
      if ((bl.x < CX - TW - 40 && bl.vx < 0) || (bl.x > CX + TW + 40 && bl.vx > 0)) bl.vx = -bl.vx;
      // whoever on that side is closest hits it. Long rallies get faster, so nobody can hold the table forever
      const hit = (side, y, dir) => { const id = side.reduce((m, x) => Math.abs(px(x) - bl.x) < Math.abs(px(m) - bl.x) ? x : m), off = (bl.x - px(id)) / (PW / 2); if (Math.abs(off) > (ctx.direct(id) || isBot(id) || id === 'cpu' ? 1.2 : 1.45)) return; bl.y = y; const sp = Math.min(1150, 1.13 * Math.hypot(bl.vx, bl.vy) + 16); g.tell = true; bl.vy = dir * sp * .92; bl.vx = off * sp * .55 + bl.vx * .2; g.hits++; g.flash = { id, t: .25, x: bl.x, y: bl.y }; bl.by = id; };
      if (bl.vy < 0 && py > TY0 && bl.y <= TY0) hit(b, TY0, 1);
      if (bl.vy > 0 && py < TY1 && bl.y >= TY1) hit(a, TY1, -1);
      if (bl.y < TY0 - 40 || bl.y > TY1 + 40) {
        const k = bl.y < TY0 ? 0 : 1, w = g.cur[k], l = g.cur[1 - k]; g.pts[k]++; if (w.includes(bl.by)) g.scored[bl.by] = (g.scored[bl.by] || 0) + 1; g.ball = null; g.serve++;
        if (g.pts[k] >= g.goal) {
          g.m.w = k; g.m.pts = [...g.pts]; l.forEach(id => g.by[id] = w);
          w.forEach(id => g.won[id] = (g.won[id] || 0) + 1); g.rank.unshift(l); if (g.match >= g.matches) { g.rank.unshift(w); g.champ = w; } else { g.q.push(w);
            // only one team still standing: they win together, nobody has to play a teammate
            if (g.mixed && g.q.every(u => sameTeam(u[0], w[0]))) { g.champ = g.q.flat(); g.q = []; g.rank.unshift(g.champ); } }
          g.lad.champ = g.champ || null;
          const many = w.length > 1; const tn = g.champ && g.champ !== w && S().teams.find(t => t.id === teamOf(w[0]))?.name; say(tn ? `${tn} win the table!` : g.champ ? `${sideNames(w)} ${many ? 'are' : 'is'} the champion${many ? 's' : ''}!` : `${sideNames(l)}: out!`, g.champ ? 3.4 : 1.8); g.pause = g.champ ? 1.9 : 1.3; ctx.changed();
        } else { say(`${g.pts[0]} to ${g.pts[1]}`, 1); ctx.changed(); }
      }
    },
    guard(g, dt) {
      const ids = g.ids, alive = ids.filter(id => g.lives[id] > 0);
      // push the stick the way you want your paddle to go on the TV; Dash is a quick jump
      g.pad ||= {}; g.cd ||= {}; g.dash ||= {};
      ids.forEach((id, k) => { const [x, y] = stick(id), P = guardPaddle(g, k, id), flip = Math.sin(P.c) > .2 ? -1 : 1; let d = (-Math.sin(P.c) * x + Math.cos(P.c) * y) * flip;
        if (isBot(id)) { const B = (g.bot ||= {})[id] ||= { skill: rnd(.6, .95) }, b = g.balls.filter(b => !(b.wait > 0) && Math.abs(angDiff(Math.atan2(b.y - CY, b.x - CX), P.c)) < g.span * .8).sort((p, q) => Math.hypot(q.x - CX, q.y - CY) - Math.hypot(p.x - CX, p.y - CY))[0]; const o = b ? angDiff(Math.atan2(b.y - CY, b.x - CX), P.a) : 0; d = Math.max(-1, Math.min(1, o * 5)) * B.skill * flip; }
        g.cd[id] = (g.cd[id] || 0) - dt; g.dash[id] = (g.dash[id] || 0) - dt; if (g.press?.[id] && g.cd[id] <= 0) { g.dash[id] = .22; g.cd[id] = 1.2; }
        g.pad[id] = Math.max(0, Math.min(1, (g.pad[id] ?? .5) + d * (g.dash[id] > 0 ? 3.6 : 1.5) * dt)); });
      g.press = {};
      g.speed = Math.min(620, 330 + g.t * 3);
      if (!g.balls.length || (g.t > g.nextBall && g.balls.length < Math.min(3, 1 + Math.floor(g.t / 25)))) { newBall(g); g.nextBall = g.t + 25; }
      for (const b of g.balls) {
        if (b.wait > 0) { b.wait -= dt; continue; }
        const sp = Math.hypot(b.vx, b.vy), f = g.speed / sp; b.vx *= f; b.vy *= f;
        b.x += b.vx * dt; b.y += b.vy * dt;
        const dx = b.x - CX, dy = b.y - CY, d = Math.hypot(dx, dy);
        if (d < GR - BR) continue;
        const a = Math.atan2(dy, dx), k = Math.floor((((a + Math.PI / 2 + g.span / 2) % TAU) + TAU) % TAU / g.span) % ids.length, id = ids[k];
        const nx = dx / d, ny = dy / d;
        let bounce = !id || g.lives[id] <= 0;
        if (!bounce) { const P = guardPaddle(g, k, id), off = angDiff(a, P.a); if (Math.abs(off) <= P.half + BR / GR) { bounce = true; const dot = b.vx * nx + b.vy * ny; b.vx -= 2 * dot * nx; b.vy -= 2 * dot * ny; const r = -off * 1.6, c = Math.cos(r), s = Math.sin(r); [b.vx, b.vy] = [b.vx * c - b.vy * s, b.vx * s + b.vy * c]; g.flash[id] = .25; g.saves[id] = (g.saves[id] || 0) + 1; } }
        else if (id === undefined || g.lives[id] <= 0) { const dot = b.vx * nx + b.vy * ny; b.vx -= 2 * dot * nx; b.vy -= 2 * dot * ny; }
        if (bounce) { b.x = CX + nx * (GR - BR - 1); b.y = CY + ny * (GR - BR - 1); if (b.vx * nx + b.vy * ny > 0) { b.vx = -b.vx; b.vy = -b.vy; } continue; }
        g.lives[id]--; g.lost[id] = (g.lost[id] || 0) + 1; say(g.lives[id] > 0 ? `Into ${nameOf(id)}'s goal: ${g.lives[id]} ${g.lives[id] === 1 ? 'life' : 'lives'} left` : `${nameOf(id)} is out`, 1.8);
        if (g.lives[id] <= 0) g.outOrder.push(id);
        Object.assign(b, { x: CX, y: CY, wait: .9 }); const na = rnd(0, TAU); b.vx = Math.cos(na) * g.speed; b.vy = Math.sin(na) * g.speed;
        ctx.changed();
      }
      for (const k of Object.keys(g.flash)) g.flash[k] -= dt;
      if (ids.length > 1 && alive.length <= 1) { if (alive[0]) say(`${nameOf(alive[0])} is the last one standing!`, 3); endGame(); }
      if (ids.length === 1 && alive.length === 0) { say('All 3 lives gone', 3); endGame(); }
    },
    bumper(g, dt) {
      if (g.pause > 0) { g.pause -= dt; if (g.pause <= 0) { if (g.round >= g.rounds) return endGame(); g.R = g.R0; g.cars = spawnCars(g.ids, g.R0); g.round++; g.rt = 0; } return; }
      g.rt = (g.rt || 0) + dt; // the floor shrinks to a small last stand, then to nothing, so a phone left on the table can't hold up the room
      { const k = g.rt - g.calm; g.R = k <= 0 ? g.R0 : k < 22 ? g.R0 * (1 - .62 * k / 22) : Math.max(0, g.R0 * .38 * (1 - (k - 25) / 14 * (k > 25))); }
      const cars = Object.entries(g.cars);
      for (const [id, c] of cars) {
        if (!c.alive) { c.fall += dt; continue; }
        let v = inputs[id] || [0, 0, 0];
        if (isBot(id)) { const B = botDrive(g, id, c, cars); v = [B.v[0], B.v[1], 0]; if (B.boost) (g.press ||= {})[id] = true; else if (g.press) delete g.press[id]; }
        let ax = v[0] || 0, ay = v[1] || 0; const m = Math.hypot(ax, ay); if (m > 1) { ax /= m; ay /= m; }
        c.vx += ax * 1500 * dt; c.vy += ay * 1500 * dt;
        // Boost: a burst the way you're steering (or rolling), then a short wait before the next one
        c.cd -= dt;
        if (g.press?.[id] && c.cd <= 0) { const dm = Math.hypot(ax, ay) > .2 ? [ax, ay] : [c.vx, c.vy]; const n = Math.hypot(...dm) || 1; c.vx += dm[0] / n * 620; c.vy += dm[1] / n * 620; c.cd = 1.6; c.boost = .35; }
        if (c.boost > 0) c.boost -= dt;
        const f = Math.max(0, 1 - 2 * dt); c.vx *= f; c.vy *= f;
        const sp = Math.hypot(c.vx, c.vy); if (sp > 900) { c.vx *= 900 / sp; c.vy *= 900 / sp; }
        c.x += c.vx * dt; c.y += c.vy * dt;
      }
      g.press = {};
      for (let i = 0; i < cars.length; i++) for (let j = i + 1; j < cars.length; j++) {
        const [ia, a] = cars[i], [ib, b] = cars[j]; if (!a.alive || !b.alive) continue;
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d >= 56 || d === 0) continue;
        const nx = dx / d, ny = dy / d, o = (56 - d) / 2; a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o;
        const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (rv < 0) { const imp = -1.15 * rv; a.vx -= imp * nx; a.vy -= imp * ny; b.vx += imp * nx; b.vy += imp * ny; }
        a.hit = { by: ib, t: g.t }; b.hit = { by: ia, t: g.t };
      }
      for (const [id, c] of cars) if (c.alive && offIsland(c.x, c.y, g.R)) {
        c.alive = false; const by = c.hit && g.t - c.hit.t < 3 && !sameTeam(c.hit.by, id) ? c.hit.by : null;
        if (by) { (g.kolog ||= []).push([by, id]); g.kos[by] = (g.kos[by] || 0) + 1; say(`${nameOf(by)} knocks off ${nameOf(id)}`, 1.6); } else say(`${nameOf(id)} falls off`, 1.6);
        ctx.changed();
      }
      const alive = cars.filter(([, c]) => c.alive);
      // in team play the round ends when only one team is left on the island, and everyone still on it gets the win
      const byTeam = new Set(cars.map(([id]) => teamOf(id) || id)).size > 1, key = id => byTeam ? teamOf(id) || id : id; // all on one team: play it as everyone for themselves
      const teamsLeft = new Set(alive.map(([id]) => key(id))), teamsIn = new Set(cars.map(([id]) => key(id)));
      if (teamsIn.size > 1 && teamsLeft.size <= 1) {
        const ws = alive.map(([id]) => id), t = ws[0] && teamOf(ws[0]), tname = t && S().teams?.find(x => x.id === t)?.name;
        ws.forEach(w => g.wins[w] = (g.wins[w] || 0) + 1);
        if (ws.length) { const who = tname || nameOf(ws[0]); say(g.round >= g.rounds ? `${who} wins the last round!` : `${who} wins round ${g.round} of ${g.rounds}!`, 2.6); }
        g.pause = 3; ctx.changed();
      }
    },
    soccer(g, dt) {
      if (g.pause > 0) { g.pause -= dt; if (g.pause <= 0) Object.assign(g, kickoff(g.ids, g.team)); return; }
      const b = g.ball;
      for (const [id, m] of Object.entries(g.men)) {
        const v = inputs[id] || [0, 0, 0]; let ax = v[0] || 0, ay = v[1] || 0; const n = Math.hypot(ax, ay); if (n > 1) { ax /= n; ay /= n; }
        m.vx += (ax * 430 - m.vx) * Math.min(1, dt * 7); m.vy += (ay * 430 - m.vy) * Math.min(1, dt * 7);
        m.x = Math.max(FX0 + SR, Math.min(FX1 - SR, m.x + m.vx * dt)); m.y = Math.max(FY0 + SR, Math.min(FY1 - SR, m.y + m.vy * dt));
        const dx = b.x - m.x, dy = b.y - m.y, d = Math.hypot(dx, dy) || 1;
        if (g.press?.[id] && d < SR + KR + 46) { b.vx += dx / d * 760; b.vy += dy / d * 760; g.lastTouch = id; }
        if (d < SR + KR) { const nx = dx / d, ny = dy / d; b.x = m.x + nx * (SR + KR); b.y = m.y + ny * (SR + KR); const rv = (b.vx - m.vx) * nx + (b.vy - m.vy) * ny; if (rv < 0) { b.vx -= 1.6 * rv * nx; b.vy -= 1.6 * rv * ny; } g.lastTouch = id; }
      }
      g.press = {};
      const f = Math.max(0, 1 - .7 * dt); b.vx *= f; b.vy *= f;
      const sp = Math.hypot(b.vx, b.vy); if (sp > 1300) { b.vx *= 1300 / sp; b.vy *= 1300 / sp; }
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.y < FY0 + KR) { b.y = FY0 + KR; b.vy = Math.abs(b.vy); } if (b.y > FY1 - KR) { b.y = FY1 - KR; b.vy = -Math.abs(b.vy); }
      const inMouth = b.y > GY0 && b.y < GY1;
      if (b.x < FX0 + KR && !inMouth) { b.x = FX0 + KR; b.vx = Math.abs(b.vx); } if (b.x > FX1 - KR && !inMouth) { b.x = FX1 - KR; b.vx = -Math.abs(b.vx); }
      const scored = b.x < FX0 - 10 ? 'B' : b.x > FX1 + 10 ? 'A' : null;
      if (scored) {
        g.score[scored]++; const by = g.lastTouch && g.team[g.lastTouch] === scored ? g.lastTouch : null;
        if (by) g.goals[by] = (g.goals[by] || 0) + 1;
        say(`Goal${by ? ` by ${nameOf(by)}` : ''}! ${g.score.A} to ${g.score.B}`, 2.4); g.pause = 2.2; b.vx = b.vy = 0; ctx.changed();
        if (g.score[scored] >= 5) endGame();
      }
    },
    trails(g, dt) {
      if (g.pause > 0) { g.pause -= dt; if (g.pause <= 0) { if (g.round >= g.rounds) return endGame(); if (g.left) g.ids = g.ids.filter(id => !g.left.includes(id)); Object.assign(g, trailRound(g.ids)); g.round++; } return; }
      g.rt += dt; const base = Math.min(250, 165 + g.rt * 3), SAFE = 1.2;
      const alive = () => Object.entries(g.heads).filter(([, h]) => h.alive);
      // pickups: a lightning bolt (faster for a while) and a ghost (slip through lines for a while)
      if (g.rt > g.nextItem && g.items.length < 2) { g.nextItem = g.rt + rnd(5, 8); for (let k = 0; k < 20; k++) { const x = rnd(140, W - 140), y = rnd(120, H - 120); if (!g.grid[Math.floor(y / CELL) * GW + Math.floor(x / CELL)]) { g.items.push({ x, y, kind: Math.random() < .5 ? 'fast' : 'ghost', t: 0 }); break; } } }
      for (const it of g.items) it.t += dt;
      for (const [id, h] of alive()) {
        const [jx, jy, jm] = stick(id); if (jm > .2) h.h += Math.max(-4.2 * dt, Math.min(4.2 * dt, angDiff(Math.atan2(jy, jx), h.h))); // the line turns toward where you push
        h.fast = Math.max(0, h.fast - dt); h.ghost = Math.max(0, h.ghost - dt);
        const sp = base * (h.fast > 0 ? 1.55 : 1);
        // every few seconds each line leaves a short gap you can slip through
        const safe = g.rt < SAFE;
        if (!safe) { if (h.gap > 0) { h.gap -= dt; if (h.gap <= 0) h.nextGap = rnd(2.2, 3.6); } else if ((h.nextGap -= dt) <= 0) h.gap = .28; }
        const drawing = !safe && h.gap <= 0;
        const nx = h.x + Math.cos(h.h) * sp * dt, ny = h.y + Math.sin(h.h) * sp * dt, steps = Math.max(1, Math.ceil(sp * dt / 4));
        let dead = false;
        for (let s = 1; s <= steps && !dead; s++) {
          const x = h.x + (nx - h.x) * s / steps, y = h.y + (ny - h.y) * s / steps;
          if (x < M || x > W - M || y < M || y > H - M) { dead = true; break; }
          if (safe) continue;
          const ci = Math.floor(y / CELL) * GW + Math.floor(x / CELL), who = g.grid[ci], me = g.ids.indexOf(id) + 1;
          if (who && h.ghost <= 0 && !(who === me && g.rt - g.stamp[ci] < .35)) dead = true;
          else if (drawing) { g.grid[ci] = me; g.stamp[ci] = g.rt; }
        }
        h.x = nx; h.y = ny;
        if (drawing) h.path.push([nx, ny]); else if (h.path.length && h.path[h.path.length - 1]) h.path.push(null);
        for (let i = g.items.length - 1; i >= 0; i--) { const it = g.items[i]; if (Math.hypot(it.x - h.x, it.y - h.y) < 30) { h[it.kind] = it.kind === 'fast' ? 4 : 3.5; g.items.splice(i, 1); say(`${nameOf(id)} ${it.kind === 'fast' ? 'speeds up' : 'can slip through lines'}`, 1.4); } }
        if (dead) { h.alive = false; for (const [oid] of alive()) g.pts[oid] = (g.pts[oid] || 0) + 1; ctx.changed(); }
      }
      const left = alive();
      if ((g.ids.length > 1 && left.length <= 1) || left.length === 0) { const w = left[0]?.[0]; const last = g.round >= g.rounds; if (w) { g.wins[w] = (g.wins[w] || 0) + 1; g.pts[w] += 2; say(last ? `${nameOf(w)} wins the last round!` : `${nameOf(w)} wins round ${g.round} of ${g.rounds}!`, 2.4); } else say('Nobody survives this one', 2); g.pause = 2.8; ctx.changed(); }
    }
  };

  // ---------- drawing ----------
  let BX = 0, BY = 0; const ground = (c, f) => { c.fillStyle = f; c.fillRect(-BX - 2, -BY - 2, W + BX * 2 + 4, H + BY * 2 + 4); };
  function draw() {
    const cv = document.getElementById('livecv'); if (!cv) return;
    const r = cv.getBoundingClientRect(); if (!r.width) return;
    const dpr = Math.min(2, devicePixelRatio || 1, 2560 / r.width) * tvQ.k(r.width), pw = Math.round(r.width * dpr), ph = Math.round(r.height * dpr);
    if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
    const c = cv.getContext('2d'), k = Math.min(pw / W, ph / H);
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, pw, ph);
    c.setTransform(k, 0, 0, k, (pw - W * k) / 2, (ph - H * k) / 2);
    BX = (pw / k - W) / 2; BY = (ph / k - H) / 2; // how much of the screen lies outside the 16:9 field, so the ground can reach the edges
    DRAW[G.type](c, G);
    c.textAlign = 'center';
    if (G.count > 0) { ground(c, '#0b0b0fb0'); c.fillStyle = '#d9b25f'; c.font = '800 220px Schibsted Grotesk,system-ui'; c.fillText(Math.ceil(G.count), CX, CY + 80); c.font = '600 34px Schibsted Grotesk,system-ui'; c.fillStyle = '#f3ead7'; c.fillText('Get ready on your phone', CX, CY + 160);
      if (G.turn) { c.font = '800 54px Schibsted Grotesk,system-ui'; c.fillStyle = '#d9b25f'; c.fillText(G.turn, CX, CY - 250); const cols = Math.min(4, G.ids.length); c.font = '800 40px Schibsted Grotesk,system-ui'; G.ids.forEach((id, i) => { const row = Math.floor(i / cols), n = Math.min(cols, G.ids.length - row * cols); c.fillStyle = G.color[id]; c.fillText(nameOf(id).slice(0, 12), CX + (i % cols - (n - 1) / 2) * 330, CY + 236 + row * 54); }); } }
    else if (G.bannerT > 0) { c.globalAlpha = Math.min(1, G.bannerT * 2); if (G.type === 'guard') { c.font = '800 30px Schibsted Grotesk,system-ui'; const bw = Math.min(560, c.measureText(G.banner).width + 48); c.fillStyle = '#0b0b0fcc'; c.beginPath(); if (c.roundRect) c.roundRect(24, 24, bw, 64, 18); else c.rect(24, 24, bw, 64); c.fill(); c.fillStyle = '#d9b25f'; c.textAlign = 'left'; c.fillText(G.banner, 48, 67); c.textAlign = 'center'; } // top-left corner, clear of the field and every name
    else { c.fillStyle = '#0b0b0fcc'; c.fillRect(CX - 470, 30, 940, 76); c.fillStyle = '#d9b25f'; c.font = '800 42px Schibsted Grotesk,system-ui'; c.fillText(G.banner, CX, 82); } c.globalAlpha = 1; }
  }
  const rr = (c, x, y, w, h, r) => { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); };
  // a racing car seen from above, pointing along ang, in the same outlined style as the rest of the art, with its number on the bonnet
  function drawRaceCar(c, x, y, ang, col, k, no, boost) {
    const K = '#16130d';
    c.save(); c.translate(x + 5, y + 7); c.rotate(ang); c.scale(k, k); c.fillStyle = '#0004'; rr(c, -28, -15, 58, 30, 9); c.fill(); c.restore();
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(k, k); c.lineJoin = 'round';
    if (boost > 0) { c.fillStyle = '#ff9d3c'; c.beginPath(); c.moveTo(-28, -9); c.lineTo(-52 - Math.random() * 14, 0); c.lineTo(-28, 9); c.fill(); c.fillStyle = '#ffe08a'; c.beginPath(); c.moveTo(-28, -5); c.lineTo(-42 - Math.random() * 8, 0); c.lineTo(-28, 5); c.fill(); }
    c.strokeStyle = K; c.lineWidth = 4;
    const box = (bx, by, w, h, f, r = 3) => { c.fillStyle = f; rr(c, bx, by, w, h, r); c.fill(); c.stroke(); };
    box(-21, -20, 14, 9, K); box(-21, 11, 14, 9, K); box(11, -19, 12, 8, K); box(11, 11, 12, 8, K);
    box(-31, -14, 8, 28, col, 2); box(24, -16, 7, 32, col, 2);
    box(-24, -9, 52, 18, col, 8); box(-14, -13, 26, 26, col, 7);
    c.fillStyle = '#fff'; c.beginPath(); c.arc(-1, 0, 9, 0, TAU); c.fill(); c.lineWidth = 2.5; c.stroke();
    c.rotate(-ang); c.fillStyle = K; c.font = '800 13px Schibsted Grotesk,system-ui'; c.textAlign = 'center'; c.fillText(no, -Math.cos(ang), 4.5 - Math.sin(ang));
    c.restore();
  }
  // a bumper car seen from above: rubber ring, painted body, seat and driver
  function drawBumperCar(c, x, y, ang, col, k, boost) {
    const K = '#16130d';
    c.save(); c.translate(x + 6, y + 9); c.rotate(ang); c.scale(k, k); c.fillStyle = '#0005'; rr(c, -31, -26, 62, 52, 24); c.fill(); c.restore();
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(k, k); c.lineJoin = 'round'; c.strokeStyle = K;
    if (boost > 0) { c.fillStyle = '#ff9d3c'; for (const yy of [-12, 12]) { c.beginPath(); c.moveTo(-28, yy - 7); c.lineTo(-54 - Math.random() * 16, yy); c.lineTo(-28, yy + 7); c.fill(); } }
    c.lineWidth = 4; c.fillStyle = '#3b3b45'; rr(c, -31, -26, 62, 52, 24); c.fill(); c.stroke();
    c.fillStyle = col; rr(c, -24, -19, 48, 38, 17); c.fill(); c.lineWidth = 3; c.stroke();
    c.fillStyle = '#ffffff4d'; rr(c, 8, -13, 9, 26, 5); c.fill();
    c.fillStyle = '#fff3c4'; for (const yy of [-10, 10]) { c.beginPath(); c.arc(22, yy, 4, 0, TAU); c.fill(); c.stroke(); }
    c.fillStyle = '#2a2430'; rr(c, -18, -12, 20, 24, 8); c.fill(); c.stroke();
    c.fillStyle = '#e9c39b'; c.beginPath(); c.arc(-5, 0, 9, 0, TAU); c.fill(); c.stroke(); c.fillStyle = K; c.beginPath(); c.arc(-7.5, 0, 8.5, Math.PI * .5, Math.PI * 1.5); c.fill();
    c.restore();
  }
  // a tug of war puller seen from above, leaning back from the rope; heat makes them strain and sweat
  function drawPuller(c, x, y, dir, col, lean, t, heat, size = 1.55) {
    const K = '#16130d', skin = '#e9c39b';
    c.save(); c.translate(x, y); c.scale(dir * size, size); c.rotate(-lean * .5);
    c.fillStyle = '#0003'; c.beginPath(); c.ellipse(16, 14, 46, 30, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = K; c.lineWidth = 6; c.lineJoin = c.lineCap = 'round';
    // feet dug in behind
    for (const fy of [-16, 16]) { c.fillStyle = '#3b2a1c'; c.beginPath(); c.ellipse(54, fy, 13, 9, 0, 0, Math.PI * 2); c.fill(); c.stroke(); }
    // body
    c.fillStyle = col; c.beginPath(); if (c.roundRect) c.roundRect(-4, -30, 56, 60, 22); else c.rect(-4, -30, 56, 60); c.fill(); c.stroke();
    // arms reaching forward to the rope
    for (const ay of [-20, 20]) { c.strokeStyle = K; c.lineWidth = 16; c.beginPath(); c.moveTo(14, ay); c.lineTo(-34, ay * .35); c.stroke(); c.strokeStyle = col; c.lineWidth = 9; c.beginPath(); c.moveTo(14, ay); c.lineTo(-34, ay * .35); c.stroke(); c.fillStyle = skin; c.strokeStyle = K; c.lineWidth = 5; c.beginPath(); c.arc(-38, ay * .3, 9, 0, Math.PI * 2); c.fill(); c.stroke(); }
    // head: hair on top, a bit of face toward the rope
    c.fillStyle = K; c.beginPath(); c.arc(22, 0, 24, 0, Math.PI * 2); c.fill();
    c.fillStyle = skin; c.beginPath(); c.arc(12, 0, 15, Math.PI * .55, Math.PI * 1.45); c.fill();
    c.restore();
    if (heat > .25) for (let k = 0; k < 3; k++) { const ph = (t * 2 + k / 3) % 1, a = -1.9 + k * .6; c.globalAlpha = 1 - ph; c.fillStyle = '#2a4a5c'; c.beginPath(); const sx = x + dir * 34 + Math.cos(a) * (54 + ph * 34) * dir, sy = y + Math.sin(a) * (54 + ph * 34); c.moveTo(sx, sy - 9); c.quadraticCurveTo(sx + 7, sy, sx, sy + 5); c.quadraticCurveTo(sx - 7, sy, sx, sy - 9); c.fill(); c.globalAlpha = 1; }
  }
  // a table tennis bat seen from above: round blade, handle toward the player
  // a player's character as a picture, for drawing on the TV canvas
  const imgs = {};
  function castImg(p, col) {
    if (!p) return null; const n = castOf(p), k = n + col; if (!imgs[k]) { const im = imgs[k] = new Image(); im.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${CAST_BOX}" width="228" height="252">${castArt(n, col)}</svg>`); }
    return imgs[k].complete && imgs[k].naturalWidth ? imgs[k] : null;
  }
  const label = (c, text, x, y, col, size = 24) => { size *= LS; c.font = `700 ${size}px Schibsted Grotesk,system-ui`; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = '#0b0b0f'; c.strokeText(text, x, y); c.fillStyle = col; c.fillText(text, x, y); };
  // the race course never changes, so it's painted once and then copied, which is far less work for a phone
  let course = null;
  function raceCourse(c) {
    const k = Math.min(1.6, Math.max(.5, c.getTransform().a)); ground(c, '#4c9140');
    if (!course || Math.abs(course.k - k) > .05) { const cv = document.createElement('canvas'); cv.width = Math.round((W + 1000) * k); cv.height = Math.round((H + 200) * k); const q = cv.getContext('2d'); q.setTransform(k, 0, 0, k, 500 * k, 100 * k); paintCourse(q); course = { k, cv }; }
    c.drawImage(course.cv, -500, -100, W + 1000, H + 200);
  }
  function paintCourse(c) {
      const P = TRK.pts, N = P.length - 1, K = '#16130d';
      // grass with mowing stripes
      c.fillStyle = '#4c9140'; c.fillRect(-500, -100, W + 1000, H + 200); c.fillStyle = '#468838'; for (let x = -H - 600; x < W + 600; x += 120) { c.beginPath(); c.moveTo(x - 100, -100); c.lineTo(x - 40, -100); c.lineTo(x + 60 + H + 100, H + 100); c.lineTo(x + H + 100, H + 100); c.fill(); }
      const path = () => { c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.closePath(); };
      c.lineJoin = c.lineCap = 'round';
      c.strokeStyle = '#0003'; c.lineWidth = TRACK_W + 30; c.save(); c.translate(8, 12); path(); c.stroke(); c.restore();
      // red and white curbs where the track bends hard
      c.lineWidth = TRACK_W + 22; c.strokeStyle = K; path(); c.stroke();
      for (let i = 0; i < N; i += 7) { const p = P[i]; if (p.k < 1 / 380) continue; for (const sg of [1, -1]) { c.fillStyle = (i / 7) % 2 ? '#e2574a' : '#f3ead7'; c.save(); c.translate(p.x + p.nx * (TRACK_W / 2 + 4) * sg, p.y + p.ny * (TRACK_W / 2 + 4) * sg); c.rotate(Math.atan2(p.ny, p.nx)); c.fillRect(-6, -9, 12, 18); c.restore(); } }
      c.lineWidth = TRACK_W; c.strokeStyle = '#34353b'; path(); c.stroke();
      c.lineWidth = TRACK_W - 34; c.strokeStyle = '#393a41'; path(); c.stroke();
      c.lineWidth = 2; c.strokeStyle = '#ffffff22'; c.setLineDash([30, 26]); path(); c.stroke(); c.setLineDash([]);
      // tyre stacks on the outside of the tight corners, and a grandstand in the infield
      for (const ty0 of TRK.tyres) { for (let q = -1; q <= 1; q++) { const tx = ty0.x + ty0.ax * q * 22, ty = ty0.y + ty0.ay * q * 22; c.fillStyle = K; c.beginPath(); c.arc(tx, ty, 11, 0, TAU); c.fill(); c.fillStyle = '#4b4c54'; c.beginPath(); c.arc(tx, ty, 4.5, 0, TAU); c.fill(); } }
      c.fillStyle = '#0003'; c.fillRect(372, 312, 520, 74); c.fillStyle = '#2d3a4f'; c.strokeStyle = K; c.lineWidth = 6; c.fillRect(362, 300, 520, 74); c.strokeRect(362, 300, 520, 74);
      const s0 = trackAt(TRK.len * .06); c.save(); c.translate(s0.x, s0.y); c.rotate(Math.atan2(s0.ny, s0.nx)); for (let k = 0; k < 12; k++) for (let q = 0; q < 2; q++) { c.fillStyle = (k + q) % 2 ? K : '#fff'; c.fillRect(-TRACK_W / 2 + k * TRACK_W / 12, -10 + q * 10, TRACK_W / 12, 10); } c.restore();
  }
  const DRAW = {
    race(c, g) {
      const K = '#16130d'; raceCourse(c);
      for (let k = 0; k < 64; k++) { c.fillStyle = PAL[k % PAL.length]; c.beginPath(); c.arc(384 + (k % 32) * 15.5, 322 + Math.floor(k / 32) * 26 + Math.sin(g.t * 6 + k) * 2, 6, 0, TAU); c.fill(); }
      for (const f of g.puffs || []) { f.t += 1 / 60; const a = Math.max(0, 1 - f.t / f.life); c.fillStyle = f.grass ? `rgba(196,178,120,${a * .7})` : `rgba(230,226,215,${a * .7})`; c.beginPath(); c.arc(f.x, f.y - f.t * 20, f.r * (1 + f.t * 1.5), 0, TAU); c.fill(); }
      if (g.puffs) g.puffs = g.puffs.filter(f => f.t < f.life);
      // the cars, drawn like little racing cars seen from above; names sit on top of every car
      const field = Object.entries(g.cars), kk = carSize(field.length);
      for (const [id, car] of field) drawRaceCar(c, car.x, car.y, car.a, g.color[id], kk, car.no, car.boost);
      for (const [id, car] of field) if (!car.done) label(c, field.length > 16 ? nameOf(id).slice(0, 7) : nameOf(id), car.x, car.y - 28 * kk, g.color[id], field.length > 16 ? 15 : 19);
      // standings on a card in the infield
      const ranked = Object.entries(g.cars).sort((a, b) => (b[1].done ? 1e9 - b[1].done : b[1].s) - (a[1].done ? 1e9 - a[1].done : a[1].s));
      c.fillStyle = '#0b0b0fcc'; c.strokeStyle = K; c.lineWidth = 5; c.beginPath(); if (c.roundRect) c.roundRect(362, 400, 520, 34 + Math.min(6, ranked.length) * 30, 14); else c.rect(362, 400, 520, 34 + Math.min(6, ranked.length) * 30); c.fill(); c.stroke();
      c.textAlign = 'left'; c.font = '800 20px Schibsted Grotesk,system-ui'; c.fillStyle = '#d9b25f'; c.fillText(`Lap ${Math.min(g.laps, Math.max(0, ...ranked.map(([, r]) => r.lap)) + 1)} of ${g.laps}`, 382, 428);
      ranked.slice(0, 6).forEach(([id, car], i) => { c.fillStyle = g.color[id]; c.fillText(`${i + 1}   ${nameOf(id)}`, 382, 458 + i * 30); c.fillStyle = '#f3ead7aa'; c.textAlign = 'right'; c.fillText(car.done ? 'finished' : `lap ${Math.min(g.laps, car.lap + 1)}`, 862, 458 + i * 30); c.textAlign = 'left'; });
    },
    rope(c, g) {
      const K = '#16130d', off = g.pos * 150, Y = CY + 20;
      ground(c, '#5aa27a'); c.fillStyle = '#549a72'; for (let y = 0; y < H; y += 90) c.fillRect(-BX, y, W + BX * 2, 45);
      // the line in the middle: a muddy channel nobody wants to be dragged into
      c.fillStyle = '#2c3e52'; c.fillRect(CX - 110, 0, 220, H); c.fillStyle = '#d7dde3'; c.fillRect(CX - 122, 0, 12, H); c.fillRect(CX + 110, 0, 12, H);
      c.fillStyle = '#ffffff10'; for (let y = 30; y < H; y += 70) { c.beginPath(); c.ellipse(CX + Math.sin(y + g.t) * 40, y, 44, 6, 0, 0, TAU); c.fill(); }
      // rope with a twisted look
      const far2 = Math.min(BX, 340), x0 = 60 - far2 + off, x1 = W - 60 + far2 + off;
      c.strokeStyle = '#0003'; c.lineWidth = 18; c.beginPath(); c.moveTo(x0 + 6, Y + 10); c.lineTo(x1 + 6, Y + 10); c.stroke();
      c.strokeStyle = K; c.lineWidth = 20; c.beginPath(); c.moveTo(x0, Y); c.lineTo(x1, Y); c.stroke();
      c.strokeStyle = '#c47f3b'; c.lineWidth = 12; c.beginPath(); c.moveTo(x0, Y); c.lineTo(x1, Y); c.stroke();
      c.strokeStyle = '#8a5222'; c.lineWidth = 3; for (let x = x0 + 4; x < x1; x += 16) { c.beginPath(); c.moveTo(x, Y - 6); c.lineTo(x + 9, Y + 6); c.stroke(); }
      // the marker: drag it across your line to win
      c.fillStyle = '#0003'; c.beginPath(); c.moveTo(CX + off + 6, Y - 32); c.lineTo(CX + off + 36, Y + 8); c.lineTo(CX + off + 6, Y + 48); c.lineTo(CX + off - 24, Y + 8); c.fill();
      c.fillStyle = '#e8c63c'; c.strokeStyle = K; c.lineWidth = 6; c.beginPath(); c.moveTo(CX + off, Y - 40); c.lineTo(CX + off + 30, Y); c.lineTo(CX + off, Y + 40); c.lineTo(CX + off - 30, Y); c.closePath(); c.fill(); c.stroke();
      const quickest = Object.keys(g.rate || {}).sort((a, b) => g.rate[b] - g.rate[a])[0], fast = g.rate?.[quickest] > 1 ? quickest : null;
      for (const sd of ['L', 'R']) {
        const ids = Object.keys(g.side).filter(id => g.side[id] === sd), dir = sd === 'L' ? -1 : 1, heat = Math.min(1.5, (g.heat?.[sd] || 0) / 4), n = Math.ceil(g.ids.length / 2) || 1; // both sides are drawn the same size, odd numbers included
        // small teams stand in one line on the rope; a big team packs in on both sides of it, so everybody is on the screen
        const rows = n > 9 ? 3 : n > 4 ? 2 : 1, cols = Math.ceil(n / rows), gap = Math.min(170, (470 + far2) / Math.max(1, cols - .4)), size = Math.max(.62, Math.min(1.55, gap / 104)), dy = 78 * size + 34;
        const at = ids.map((id, i) => { const r = i % rows, col = Math.floor(i / rows); return { id, i, x: CX + dir * (190 + 52 * size + (col + (rows === 2 ? r * .4 : r === 1 ? 0 : .4)) * gap) + off, y: Y + (rows === 1 ? 0 : rows === 2 ? (r ? 1 : -1) * dy * .62 : [0, -1, 1][r] * dy) }; }).sort((a, b) => a.y - b.y);
        // spare ropes tie the outer rows to the main one
        if (rows > 1) for (const yy of new Set(at.map(a => a.y))) { if (yy === Y) continue; const far = CX + dir * (740 + far2) + off, near = CX + dir * 165 + off; for (const [w, k] of [[14, K], [8, '#c47f3b']]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.moveTo(CX + dir * 60 + off, Y); c.lineTo(near, yy); c.lineTo(far, yy); c.stroke(); } }
        for (const a of at) { const col = a.id === 'cpu' ? '#d9b25f' : g.color[a.id], shake = Math.sin(g.t * 30 + a.i * 2) * 3 * heat; drawPuller(c, a.x + shake, a.y, dir, col, .18 + heat * .14, g.t + a.i, heat, size); }
        for (const a of at) label(c, cols > 4 ? nameOf(a.id).slice(0, 8) : nameOf(a.id), a.x + dir * 20 * size, a.y + (rows === 1 ? 92 : 58) * size + 12, a.id === 'cpu' ? '#d9b25f' : g.color[a.id], cols > 4 ? 16 : rows > 1 ? 20 : 24);
        // how fast everyone is tapping right now, so they can see that their taps arrive
        for (const a of at) { const r = g.rate?.[a.id] || 0, big = cols > 4 ? 17 : rows > 1 ? 21 : 26; label(c, `${a.id === fast ? '★ ' : ''}${r.toFixed(1)}/s`, a.x + dir * 20 * size, a.y + (rows === 1 ? 92 : 58) * size + 14 + big, a.id === fast ? '#ffd166' : '#f3ead7', big); }
      }
      c.textAlign = 'center';
      for (const sd of ['L', 'R']) { const x = sd === 'L' ? 270 : W - 270; c.fillStyle = '#0b0b0fb3'; c.beginPath(); if (c.roundRect) c.roundRect(x - 190, 28, 380, 98, 18); else c.rect(x - 190, 28, 380, 98); c.fill(); label(c, `${sideName(g, sd)}  ${g.wins[sd] || 0}`, x, 70, '#f3ead7', 30); const ids = Object.keys(g.side).filter(id => g.side[id] === sd); label(c, `${(ids.reduce((s, id) => s + (g.rate?.[id] || 0), 0) / Math.max(1, ids.length)).toFixed(1)} taps a second each`, x, 110, '#ffd166', 22); }
      label(c, `Round ${g.round} of ${g.rounds}`, CX, H - 34, '#f3ead7', 26);
      const top = g.secs > 3 && tapRank(g)[0]; if (top && g.pulls[top]) label(c, `Fastest hands: ${nameOf(top)}, ${perSec(g, top).toFixed(1)} taps a second`, CX, H - 76, '#ffd166', 28);
    },
    pong(c, g) {
      const TW = 320, TY0 = 70, TY1 = 830, K = '#16130d';
      ground(c, '#c9a46b'); pongFloor(c);
      pongTable(c);
      const [a, b] = g.cur, px = id => CX - TW - 30 + (g.pad[id] ?? .5) * (TW * 2 + 60), colOf = id => id === 'cpu' ? '#d9b25f' : g.color[id];
      const bl = g.ball;
      if (bl) pongBall(c, bl);
      for (const [u, y, up] of [[b, TY0 - 26, true], [a, TY1 + 26, false]]) u.forEach((id, i) => {
        c.save(); c.translate(px(id), y); c.scale(pongPad(g) * 1.12, pongPad(g) * 1.12); drawPaddle(c, 0, 0, up, colOf(id), g.flash?.id === id && g.flash.t > 0 ? g.flash.t : 0); c.restore();
        c.textAlign = 'center'; c.font = '800 21px Schibsted Grotesk,system-ui'; c.lineWidth = 6; c.strokeStyle = K; c.fillStyle = '#fff'; const ty = up ? y + 72 : y - 54; c.strokeText(nameOf(id), px(id), ty); c.fillText(nameOf(id), px(id), ty);
      });
      if (g.flash && g.flash.t > 0) { const f = g.flash; c.strokeStyle = '#fff'; c.lineWidth = 5; c.lineCap = 'round'; for (let k = 0; k < 5; k++) { const an = k / 5 * TAU + .3, r0 = 22 + (1 - f.t / .25) * 20; c.beginPath(); c.moveTo(f.x + Math.cos(an) * r0, f.y + Math.sin(an) * r0); c.lineTo(f.x + Math.cos(an) * (r0 + 14), f.y + Math.sin(an) * (r0 + 14)); c.stroke(); } f.t -= 1 / 60; }
      // who's playing and the score on the left, who's still in on the right
      const box = (x, y, w, h) => { c.fillStyle = '#0b0b0fd0'; c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, 22); else c.rect(x, y, w, h); c.fill(); };
      const card = (u, y, score) => {
        box(60, y - 96, 350, 192); const col = colOf(u[0]), w = 236 / u.length, sz = u.length > 2 ? 76 : 100;
        u.forEach((id, i) => { const x = 74 + w * (i + .5), im = castImg(S().players[id], col); if (im) c.drawImage(im, x - sz / 2, y - 84, sz, sz * 1.1); c.textAlign = 'center'; c.font = `800 ${u.length > 2 ? 17 : 22}px Schibsted Grotesk,system-ui`; c.fillStyle = '#f3ead7'; c.fillText(nameOf(id).slice(0, u.length > 2 ? 8 : 10), x, y + 50); });
        const tn = S().mode === 'teams' && S().teams.find(t => t.id === teamOf(u[0]))?.name; if (tn) { c.font = '700 18px Schibsted Grotesk,system-ui'; c.fillStyle = col; c.fillText(tn, 192, y + 80); }
        c.textAlign = 'center'; c.font = '800 84px Schibsted Grotesk,system-ui'; c.fillStyle = col; c.fillText(score, 358, y + 30);
      };
      card(b, 200, g.pts[1]); card(a, 700, g.pts[0]);
      c.textAlign = 'center'; c.font = '800 40px Schibsted Grotesk,system-ui'; c.fillStyle = '#16130d'; c.fillText(g.stage, 235, 440); c.font = '700 22px Schibsted Grotesk,system-ui'; c.fillText(`Match ${g.match} of up to ${g.matches}`, 235, 512); c.font = '700 24px Schibsted Grotesk,system-ui'; c.fillText(g.goal > 1 ? `First to ${g.goal}` : 'One point. Lose and you\'re out', 235, 478);
      const rows = [...g.q.map(u => [u, 0]), ...g.rank.filter(u => !g.cur.includes(u) && !g.q.includes(u)).map(u => [u, 1])].slice(0, 13);
      if (rows.length) { box(1190, 70, 360, 66 + rows.length * 46); c.textAlign = 'left'; c.font = '800 24px Schibsted Grotesk,system-ui'; c.fillStyle = '#d9b25f'; c.fillText(`${g.q.length + (g.champ ? 0 : 2)} ${g.two ? 'pairs' : 'players'} left`, 1216, 112);
        rows.forEach(([u, out], i) => { const y = 154 + i * 46; c.globalAlpha = out ? .42 : 1; c.fillStyle = colOf(u[0]); c.beginPath(); c.arc(1226, y - 7, 9, 0, TAU); c.fill(); c.font = '700 22px Schibsted Grotesk,system-ui'; c.fillStyle = '#f3ead7'; let t = u.map(nameOf).join(u.length > 2 ? ', ' : ' and '); while (c.measureText(t).width > 290) t = t.slice(0, -2).trimEnd() + '…'; c.fillText(t, 1246, y); const tw = c.measureText(t).width; if (out) { c.strokeStyle = '#f3ead7'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(1246, y - 7); c.lineTo(1246 + tw, y - 7); c.stroke(); const by = g.by[u[0]]; let bt = by ? `by ${by.map(nameOf).join(' and ')}` : ''; c.font = '600 18px Schibsted Grotesk,system-ui'; while (bt.length > 4 && c.measureText(bt).width > 284 - tw) bt = bt.slice(0, -2).trimEnd() + '…'; if (bt.length > 6) c.fillText(bt, 1256 + tw, y); } c.globalAlpha = 1; }); }
    },
    guard(c, g) {
      const K = '#16130d', n = g.ids.length;
      // an air hockey table: wooden floor, thick rim, ice with lines, each player's goal painted in their colour
      ground(c, '#7d5a3c'); c.fillStyle = '#75532f'; for (let x = -720; x < W + 720; x += 120) c.fillRect(x, -BY, 60, H + BY * 2);
      c.fillStyle = '#0004'; c.beginPath(); c.arc(CX + 12, CY + 14, GR + 38, 0, TAU); c.fill(); c.fillStyle = '#2d3a4f'; c.strokeStyle = K; c.lineWidth = 7; c.beginPath(); c.arc(CX, CY, GR + 34, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = '#e4eef2'; c.beginPath(); c.arc(CX, CY, GR + 6, 0, TAU); c.fill(); c.strokeStyle = '#c9dbe3'; c.lineWidth = 5; for (const r of [90, 250]) { c.beginPath(); c.arc(CX, CY, r, 0, TAU); c.stroke(); } c.fillStyle = '#e2574a'; c.beginPath(); c.arc(CX, CY, 12, 0, TAU); c.fill();
      g.ids.forEach((id, k) => {
        const P = guardPaddle(g, k, id), out = g.lives[id] <= 0, col = g.color[id];
        c.lineCap = 'butt'; c.strokeStyle = K; c.lineWidth = 24; c.beginPath(); c.arc(CX, CY, GR + 14, P.s0, P.s0 + g.span); c.stroke(); c.strokeStyle = out ? '#6b7480' : col; c.lineWidth = 15; c.beginPath(); c.arc(CX, CY, GR + 14, P.s0 + .012, P.s0 + g.span - .012); c.stroke();
        if (!out) { c.lineCap = 'round'; for (const [w, f] of [[34, K], [24, g.flash[id] > 0 ? '#fff' : col], [6, '#ffffff80']]) { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); c.arc(CX, CY, GR - 6, P.a - P.half * .85, P.a + P.half * .85); c.stroke(); } }
        // names outside the ring when there is a crowd, inside it when there is room
        const rad = n > 8 ? GR + 62 : GR - 74, lx = CX + Math.cos(P.c) * (n > 8 ? rad + 34 : rad), ly = CY + Math.sin(P.c) * (n > 8 ? Math.min(rad, 424) : rad);
        label(c, n > 8 ? nameOf(id).slice(0, 8) : nameOf(id), lx, ly, out ? '#8b939c' : col, n > 8 ? 18 : 26);
        if (!out) for (let i = 0; i < g.lives[id]; i++) { c.fillStyle = col; c.strokeStyle = K; c.lineWidth = 3; c.beginPath(); c.arc(lx - (g.lives[id] - 1) * 9 + i * 18, ly + 14, 6, 0, TAU); c.fill(); c.stroke(); }
      });
      for (const b of g.balls) { c.fillStyle = '#0003'; c.beginPath(); c.arc(b.x + 5, b.y + 7, BR + 2, 0, TAU); c.fill(); c.globalAlpha = b.wait > 0 ? .5 : 1; c.fillStyle = '#e8c63c'; c.strokeStyle = K; c.lineWidth = 5; c.beginPath(); c.arc(b.x, b.y, BR + 2, 0, TAU); c.fill(); c.stroke(); c.globalAlpha = 1; }
    },
    bumper(c, g) {
      const R = g.R, hw = rxOf(R), K = '#16130d', isle = (x, y, g0 = 0) => rr(c, x - hw - g0, y - R - g0, (hw + g0) * 2, (R + g0) * 2, cornerOf(R) + g0);
      // a fairground floor floating over the dark: thick edge, checked tiles, coloured bulbs round the rim
      ground(c, '#12101c'); c.fillStyle = '#ffffff0d'; for (let k = 0; k < 60; k++) { c.beginPath(); c.arc(-BX + (k * 397) % (W + BX * 2), (k * 211) % H, 1 + k % 3, 0, TAU); c.fill(); }
      c.fillStyle = '#5b2d3f'; c.strokeStyle = K; c.lineWidth = 6; isle(CX, CY + 22); c.fill(); c.stroke();
      c.save(); isle(CX, CY); c.fillStyle = '#56618f'; c.fill(); c.clip(); c.fillStyle = '#4d5784'; for (let y = 0, r = 0; y < H; y += 75, r++) for (let x = (r % 2) * 80; x < W; x += 160) c.fillRect(x, y, 80, 75);
      c.strokeStyle = '#f3ead726'; c.lineWidth = 10; c.beginPath(); c.arc(CX, CY, 120, 0, TAU); c.stroke(); c.restore();
      const closing = g.rt > g.calm; c.strokeStyle = K; c.lineWidth = 22; isle(CX, CY); c.stroke(); c.strokeStyle = closing && Math.floor(g.t * 5) % 2 ? '#ffd166' : '#e2574a'; c.lineWidth = 13; isle(CX, CY); c.stroke(); c.strokeStyle = '#f3ead7'; c.lineWidth = 7; c.setLineDash([2, 34]); c.lineDashOffset = -g.t * 30; c.lineCap = 'round'; isle(CX, CY); c.stroke(); c.setLineDash([]); c.lineCap = 'butt';
      const field = Object.entries(g.cars), many = field.length > 14;
      for (const [id, car] of field) {
        const s = car.alive ? 1 : Math.max(0, 1 - car.fall * 1.5); if (s <= 0) continue;
        if (Math.hypot(car.vx, car.vy) > 30) car.a = (car.a ?? 0) + angDiff(Math.atan2(car.vy, car.vx), car.a ?? 0) * .2;
        c.globalAlpha = s; drawBumperCar(c, car.x, car.y, (car.a || 0) + (car.alive ? 0 : car.fall * 8), g.color[id], s, car.boost); c.globalAlpha = 1;
      }
      for (const [id, car] of field) if (car.alive) label(c, many ? nameOf(id).slice(0, 8) : nameOf(id), car.x, car.y - 36, g.color[id], many ? 17 : 22);
      if (PV) return;
      // scores in one strip along the top, above the island
      const rows = g.ids.map(id => [id, g.wins[id] || 0, g.kos[id] || 0]).sort((a, b) => b[1] - a[1] || b[2] - a[2]).slice(0, 10);
      c.textAlign = 'left'; c.font = '700 17px Schibsted Grotesk,system-ui'; let sx = 24;
      // a score chip per player, big enough to read from the couch
      c.font = '800 26px Schibsted Grotesk,system-ui';
      for (const [id, w, k] of rows) { const t = `${nameOf(id)}  ${w} ${w === 1 ? 'win' : 'wins'} · ${k} KO`, tw = c.measureText(t).width + 36; if (sx + tw > 1380) break; c.fillStyle = '#0b0b0fd9'; c.beginPath(); if (c.roundRect) c.roundRect(sx, 4, tw, 44, 22); else c.rect(sx, 4, tw, 44); c.fill(); c.fillStyle = g.color[id]; c.fillText(t, sx + 18, 35); sx += tw + 10; }
      label(c, `Round ${g.round} of ${g.rounds}`, 1480, 28, '#d9b25f', 20);
    },
    soccer(c, g) {
      c.fillStyle = '#16352a'; c.fillRect(FX0, FY0, FX1 - FX0, FY1 - FY0);
      c.strokeStyle = '#ffffff55'; c.lineWidth = 4; c.strokeRect(FX0, FY0, FX1 - FX0, FY1 - FY0); c.beginPath(); c.moveTo(CX, FY0); c.lineTo(CX, FY1); c.stroke(); c.beginPath(); c.arc(CX, CY, 90, 0, TAU); c.stroke();
      c.fillStyle = '#ff6b6b'; c.fillRect(FX0 - 26, GY0, 26, GY1 - GY0); c.fillStyle = '#9fd3ff'; c.fillRect(FX1, GY0, 26, GY1 - GY0);
      for (const [id, m] of Object.entries(g.men)) { const tc = g.team[id] === 'A' ? '#ff6b6b' : '#9fd3ff'; c.fillStyle = tc; c.beginPath(); c.arc(m.x, m.y, SR, 0, TAU); c.fill(); c.strokeStyle = g.color[id]; c.lineWidth = 6; c.stroke(); label(c, nameOf(id), m.x, m.y - SR - 10, '#f3ead7', 22); }
      const b = g.ball; c.fillStyle = '#fff'; c.beginPath(); c.arc(b.x, b.y, KR, 0, TAU); c.fill(); c.fillStyle = '#16130d'; c.beginPath(); c.arc(b.x, b.y, 6, 0, TAU); c.fill();
      label(c, `${g.score.A}`, CX - 70, 80, '#ff6b6b', 60); label(c, '·', CX, 80, '#f3ead7', 60); label(c, `${g.score.B}`, CX + 70, 80, '#9fd3ff', 60);
      label(c, 'Red team', 260, 80, '#ff6b6b', 26); label(c, 'Blue team', 1340, 80, '#9fd3ff', 26);
    },
    trails(c, g) {
      c.strokeStyle = '#d9b25f88'; c.lineWidth = 4; c.strokeRect(M, M, W - 2 * M, H - 2 * M);
      c.strokeStyle = '#ffffff08'; c.lineWidth = 1; for (let x = M; x < W - M; x += 50) { c.beginPath(); c.moveTo(x, M); c.lineTo(x, H - M); c.stroke(); } for (let y = M; y < H - M; y += 50) { c.beginPath(); c.moveTo(M, y); c.lineTo(W - M, y); c.stroke(); }
      for (const it of g.items) {
        const pulse = 1 + Math.sin(it.t * 6) * .08; c.save(); c.translate(it.x, it.y); c.scale(pulse, pulse);
        c.fillStyle = it.kind === 'fast' ? '#d9b25f' : '#b388ff'; c.shadowColor = c.fillStyle; c.shadowBlur = 20; c.beginPath(); c.arc(0, 0, 20, 0, TAU); c.fill(); c.shadowBlur = 0;
        c.fillStyle = '#16130d'; c.beginPath();
        if (it.kind === 'fast') { c.moveTo(3, -13); c.lineTo(-7, 2); c.lineTo(0, 2); c.lineTo(-3, 13); c.lineTo(7, -2); c.lineTo(0, -2); c.closePath(); }
        else { c.arc(0, -2, 9, Math.PI, 0); c.lineTo(9, 10); c.lineTo(5, 7); c.lineTo(1, 10); c.lineTo(-3, 7); c.lineTo(-9, 10); c.closePath(); }
        c.fill(); c.restore();
      }
      for (const [id, h] of Object.entries(g.heads)) {
        const col = g.color[id]; c.strokeStyle = h.alive ? col : col + '77'; c.lineWidth = 7; c.lineJoin = c.lineCap = 'round'; 
        c.beginPath(); let pen = false; for (const p of h.path) { if (!p) { pen = false; continue; } pen ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); pen = true; }
        if (PV && pen && h.alive && h.path.length) { const e = h.path[h.path.length - 1]; if (Math.hypot(e[0] - h.x, e[1] - h.y) < 150) c.lineTo(h.x, h.y); }
        if (h.alive) { c.globalAlpha = .28; c.lineWidth = 17; c.stroke(); c.globalAlpha = 1; c.lineWidth = 7; } c.stroke(); // a soft glow without a blur, which phones and older TVs are slow at
        if (!h.alive) continue;
        if (h.ghost > 0) { c.strokeStyle = '#b388ff'; c.lineWidth = 3; c.beginPath(); c.arc(h.x, h.y, 16, 0, TAU); c.stroke(); }
        c.fillStyle = h.fast > 0 ? '#d9b25f' : '#fff'; c.beginPath(); c.arc(h.x, h.y, 8, 0, TAU); c.fill();
        if (g.rt < 1.2) { // safe start: show which way everyone is heading
          const ax = h.x + Math.cos(h.h) * 44, ay = h.y + Math.sin(h.h) * 44; c.strokeStyle = col; c.lineWidth = 5; c.beginPath(); c.moveTo(h.x, h.y); c.lineTo(ax, ay); c.stroke();
          c.fillStyle = col; c.beginPath(); c.moveTo(ax + Math.cos(h.h) * 14, ay + Math.sin(h.h) * 14); c.lineTo(ax + Math.cos(h.h + 2.3) * 12, ay + Math.sin(h.h + 2.3) * 12); c.lineTo(ax + Math.cos(h.h - 2.3) * 12, ay + Math.sin(h.h - 2.3) * 12); c.fill();
        }
        label(c, nameOf(id), h.x, h.y - 20, col, 20);
      }
      c.fillStyle = '#0b0b0fcc'; c.fillRect(W - 300, H - 64, 270, 44); label(c, `Round ${g.round} of ${g.rounds}`, W - 165, H - 32, '#d9b25f', 26);
    }
  };

  function results() {
    const g = G; if (!g) return {};
    const out = {}, soft = !!S().soft; // Tough: losing pays nothing. Friendly (soft) pays everyone who plays
    if (g.type === 'guard') {
      // most lives left wins; a tie goes to whoever blocked more
      const sv = id => g.saves[id] || 0, alive = g.ids.filter(id => g.lives[id] > 0).sort((a, b) => g.lives[b] - g.lives[a] || sv(b) - sv(a)), order = [...alive, ...[...g.outOrder].reverse()];
      const pts = placePts(order, soft), solo = g.ids.length === 1;
      order.forEach((id, i) => { const lv = g.lives[id], tail = `blocked ${sv(id)} · let in ${g.lost[id] || 0}`;
        out[id] = solo ? { pts: 100 + sv(id) * 25 + lv * 50, ok: false, txt: tail }
          : { pts: soft || pts[id] ? pts[id] + sv(id) * 10 : 0, ok: i === 0 && lv > 0, txt: `${lv > 0 ? `${lv} ${lv === 1 ? 'life' : 'lives'} left` : `out in place ${i + 1}`} · ${tail}` }; });
    }
    if (g.type === 'bumper') g.ids.forEach(id => { const w = g.wins[id] || 0, k = g.kos[id] || 0; out[id] = { pts: (soft ? 50 : 0) + w * 200 + k * 60, ok: w > 0, txt: `${w} round win${w === 1 ? '' : 's'} · ${k} knockout${k === 1 ? '' : 's'}` }; });
    if (g.type === 'soccer') { const win = g.score.A === g.score.B ? null : g.score.A > g.score.B ? 'A' : 'B'; g.ids.forEach(id => { const gl = g.goals[id] || 0, T = g.team[id]; out[id] = { pts: (win === null ? 250 : win === T ? 400 : soft ? 150 : 0) + gl * 80, ok: win === T, txt: `${T === 'A' ? 'Red' : 'Blue'} team${win === null ? ' · draw' : win === T ? ' · won' : ''}${gl ? ` · ${gl} goal${gl > 1 ? 's' : ''}` : ''}` }; }); }
    if (g.type === 'race') { const order = [...g.order, ...g.ids.filter(id => !g.cars[id].done).sort((a, b) => g.cars[b].s - g.cars[a].s)], pts = placePts(order, soft); order.forEach((id, i) => out[id] = { pts: pts[id] + (soft && g.cars[id].done ? 100 : 0), ok: i === 0, txt: g.cars[id].done ? `finished ${i + 1}${i === 0 ? 'st' : i === 1 ? 'nd' : i === 2 ? 'rd' : 'th'}` : `lap ${Math.min(g.laps, g.cars[id].lap + 1)} of ${g.laps}` }); }
    if (g.type === 'rope') { const win = (g.wins.L || 0) === (g.wins.R || 0) ? null : (g.wins.L || 0) > (g.wins.R || 0) ? 'L' : 'R'; g.ids.forEach(id => { const sd = g.side[id], p = g.pulls[id] || 0; out[id] = { pts: !soft && win && win !== sd ? 0 : (win === null ? 250 : win === sd ? 400 : 150) + Math.min(150, p), ok: win === sd, txt: `${win === sd ? 'won' : win ? 'lost' : 'tied'} ${g.wins[sd] || 0} to ${g.wins[sd === 'L' ? 'R' : 'L'] || 0} · ${p} taps · ${perSec(g, id).toFixed(1)} a second${g.ids.length > 2 && p && tapRank(g)[0] === id ? ' · fastest hands' : ''}` }; }); }
    if (g.type === 'pong') { // sides place by how long they lasted, so partners always score the same
      const left = [...g.rank, ...(g.champ ? [] : [...g.cur, ...g.q].filter(u => !g.rank.includes(u)))], pts = placePts(left.map((_, i) => i), soft);
      left.forEach((u, i) => u.forEach(id => { if (id !== 'cpu') { const w = g.won[id] || 0; out[id] = { pts: soft || w ? pts[i] + w * 60 : 0, ok: u === g.champ, txt: `${u === g.champ ? 'champion' : `out in place ${i + 1}`} · ${w} win${w === 1 ? '' : 's'}` }; } }));
      g.ids.forEach(id => out[id] ||= { pts: soft ? 60 : 0, ok: false, txt: '' }); }
    if (g.type === 'trails') { const order = [...g.ids].sort((a, b) => (g.pts[b] || 0) - (g.pts[a] || 0)), pts = placePts(order, soft); order.forEach((id, i) => out[id] = { pts: pts[id], ok: i === 0, txt: `${g.wins[id] || 0} round win${(g.wins[id] || 0) === 1 ? '' : 's'} · ${g.pts[id] || 0} point${(g.pts[id] || 0) === 1 ? "" : "s"}` }); }
    return out;
  }
  function pub() {
    const g = G; if (!g) return null;
    let info = null;
    if (g.type === 'pong') { info = {};
      g.cur.forEach((u, k) => u.forEach((id, i) => info[id] = g.rank.includes(u) ? beatBy(g, id) + PONG_OUT() : `You're at the ${k ? 'top' : 'bottom'} on the TV${u.length === 2 ? `, ${i ? 'right' : 'left'} side, with ${nameOf(u[1 - i])}` : u.length > 2 ? `, ${['left', 'middle', 'right'][i]}` : ''} · ${g.pts[k]} to ${g.pts[1 - k]}`));
      g.q.forEach((u, i) => u.forEach(id => info[id] = i < 2 ? "Get ready, you're up soon" : 'Still in. Watch the TV'));
      g.rank.forEach(u => { if (u !== g.champ) u.forEach(id => info[id] = beatBy(g, id) + PONG_OUT()); else u.forEach(id => info[id] = u.length > 1 ? 'Champions!' : 'Champion!'); }); }
    if (g.type === 'race') { info = {}; for (const [id, c] of Object.entries(g.cars)) info[id] = c.done ? 'Finished!' : `You are car ${c.no} · lap ${Math.min(g.laps, c.lap + 1)} of ${g.laps}`; }
    if (g.type === 'rope') { info = {}; for (const id of g.ids) { const k = tapRank(g).indexOf(id); info[id] = g.pause > 0 || g.over ? `${perSec(g, id).toFixed(1)} taps a second · ${k ? `${ordinal(k + 1)} fastest` : 'the fastest'} of ${g.ids.length}` : `You're on ${g.side[id] === 'L' ? 'the left' : 'the right'} · tap as fast as you can`; } }
    return { type: g.type, color: g.color, round: g.round || 0, rounds: g.rounds, lives: g.lives || null, out: g.type === 'guard' ? g.outOrder : null, team: g.team || null, score: g.score || null, over: g.over, info, playing: g.type === 'pong' ? g.cur.flat() : g.turn ? g.ids : null, slow: slowN, go: g.type === 'rope' ? Math.round(1000 * Math.max(0, g.count > 0 ? g.count : g.pause > 0 ? g.pause : 0)) : undefined };
  }
  return { start, stop, drop, input, results, pub, need, mirror, get _g() { return G; }, get active() { return !!G && !G.over; } };
}
