// Real-time games: the TV runs the action and draws it, every phone is a controller.
// Goal Guard, Bumper Blast, Table Soccer and Light Trails. All art is drawn here with shapes.

export const LIVE = {
  guard: { name: 'Goal Guard', ctl: 'turn', left: 'Move left', right: 'Move right' },
  bumper: { name: 'Bumper Blast', ctl: 'stick', action: 'Boost', rounds: true },
  soccer: { name: 'Table Soccer', ctl: 'stick', action: 'Kick' },
  trails: { name: 'Light Trails', ctl: 'turn', rounds: true }
};
export const isLive = t => !!LIVE[t];
export const PAL = ['#d9b25f', '#7fc8a9', '#ff6b6b', '#9fd3ff', '#b388ff', '#f08a4b', '#f78fb3', '#c3e88d', '#4fd1c5', '#ffd166', '#80cbc4', '#e7a3ff'];
const W = 1600, H = 900, CX = 800, CY = 450, TAU = Math.PI * 2;
const rnd = (a, b) => a + Math.random() * (b - a);
const angDiff = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const placePts = (order, n) => { const out = {}; order.forEach((id, i) => out[id] = Math.max(60, Math.round(500 * (1 - i / Math.max(2, n))))); return out; };

export function createLive(ctx) {
  let G = null, raf = 0, last = 0, inputs = {};
  const S = () => ctx.S();
  const nameOf = id => S().players[id]?.name || 'Player';
  const teamOf = id => S().mode === 'teams' ? S().players[id]?.team || null : null;
  const sameTeam = (a, b) => { const t = teamOf(a); return !!t && t === teamOf(b); };

  function start(type, ids, opts = {}) {
    stop(); inputs = {};
    // in team play everyone on a team shares the team's colour; otherwise each player gets their own
    const color = {}; ids.forEach((id, i) => { const t = teamOf(id); color[id] = (t && S().teams?.find(x => x.id === t)?.color) || PAL[i % PAL.length]; });
    G = { type, ids, color, t: 0, count: 3, over: false, banner: '', bannerT: 0, rounds: Math.max(1, Math.min(15, +opts.rounds || 5)), ...SETUP[type](ids) };
    last = performance.now(); raf = requestAnimationFrame(loop);
    ctx.changed();
  }
  function stop() { cancelAnimationFrame(raf); raf = 0; }
  function input(pid, v) {
    if (!G || !Array.isArray(v)) return;
    const prev = inputs[pid] || [];
    inputs[pid] = v.slice(0, 3).map(Number);
    if ((LIVE[G.type].ctl === 'stick' || LIVE[G.type].ctl === 'arrows') && v[2] && !prev[2]) (G.press ||= {})[pid] = true;
  }
  function loop(now) {
    const dt = Math.min(.033, (now - last) / 1000); last = now;
    if (G) {
      if (G.count > 0) G.count -= dt; else if (!G.over) { G.t += dt; STEP[G.type](G, dt); }
      if (G.bannerT > 0) G.bannerT -= dt;
      draw();
    }
    raf = requestAnimationFrame(loop);
  }
  const say = (text, s = 2.2) => { G.banner = text; G.bannerT = s; };
  const endGame = () => { if (G.over) return; G.over = true; ctx.changed(); setTimeout(() => ctx.done(), 1800); };

  // ---------- Goal Guard ----------
  const GR = 400, BR = 13;
  const SETUP = {
    guard(ids) { const n = Math.max(1, ids.length); return { span: TAU / n, lives: Object.fromEntries(ids.map(id => [id, 3])), saves: {}, lost: {}, outOrder: [], balls: [], nextBall: 0, speed: 330, flash: {} }; },
    bumper(ids) { return { R0: RY0, R: RY0, cars: spawnCars(ids, RY0), wins: {}, kos: {}, round: 1, pause: 0 }; },
    soccer(ids) {
      const team = {}; ids.forEach((id, i) => team[id] = S().mode === 'teams' && S().players[id]?.team ? (S().players[id].team === S().teams[0]?.id ? 'A' : 'B') : (i % 2 ? 'B' : 'A'));
      if (!ids.some(id => team[id] === 'B') && ids.length > 1) team[ids[ids.length - 1]] = 'B';
      return { team, score: { A: 0, B: 0 }, goals: {}, ...kickoff(ids, team), pause: 0, lastTouch: null };
    },
    trails(ids) { return { pts: Object.fromEntries(ids.map(id => [id, 0])), wins: {}, round: 1, ...trailRound(ids), pause: 0 }; }
  };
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
    // everyone starts on a ring facing the middle; lines start after a short safe start
    const heads = {}; ids.forEach((id, i) => { const a = i / ids.length * TAU + .3; heads[id] = { x: CX + Math.cos(a) * 340, y: CY + Math.sin(a) * 270, h: a + Math.PI, alive: true, path: [], gap: 0, nextGap: rnd(2.2, 3.6), fast: 0, ghost: 0 }; });
    return { heads, grid: new Int32Array(GW * GH), stamp: new Float32Array(GW * GH), rt: 0, items: [], nextItem: 4 };
  }

  const STEP = {
    guard(g, dt) {
      const ids = g.ids, alive = ids.filter(id => g.lives[id] > 0);
        g.pad ||= {}; for (const id of ids) { const d = Math.max(-1, Math.min(1, inputs[id]?.[0] || 0)); g.pad[id] = Math.max(0, Math.min(1, (g.pad[id] ?? .5) + d * 1.15 * dt)); } // hold a button to move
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
      g.rt = (g.rt || 0) + dt; g.R = Math.max(Math.round(g.R0 * .38), g.R0 - Math.max(0, g.rt - 25) * 3); // shrinks from 25s on, down to a small last stand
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
        if (by) { g.kos[by] = (g.kos[by] || 0) + 1; say(`${nameOf(by)} knocks off ${nameOf(id)}`, 1.6); } else say(`${nameOf(id)} falls off`, 1.6);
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
      if (g.pause > 0) { g.pause -= dt; if (g.pause <= 0) { if (g.round >= g.rounds) return endGame(); Object.assign(g, trailRound(g.ids)); g.round++; } return; }
      g.rt += dt; const base = Math.min(250, 165 + g.rt * 3), SAFE = 1.2;
      const alive = () => Object.entries(g.heads).filter(([, h]) => h.alive);
      // pickups: a lightning bolt (faster for a while) and a ghost (slip through lines for a while)
      if (g.rt > g.nextItem && g.items.length < 2) { g.nextItem = g.rt + rnd(5, 8); for (let k = 0; k < 20; k++) { const x = rnd(140, W - 140), y = rnd(120, H - 120); if (!g.grid[Math.floor(y / CELL) * GW + Math.floor(x / CELL)]) { g.items.push({ x, y, kind: Math.random() < .5 ? 'fast' : 'ghost', t: 0 }); break; } } }
      for (const it of g.items) it.t += dt;
      for (const [id, h] of alive()) {
        const d = inputs[id]?.[0] || 0; h.h += Math.max(-1, Math.min(1, d)) * 3.4 * dt;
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
  function draw() {
    const cv = document.getElementById('livecv'); if (!cv) return;
    const r = cv.getBoundingClientRect(); if (!r.width) return;
    const dpr = Math.min(2, devicePixelRatio || 1), pw = Math.round(r.width * dpr), ph = Math.round(r.height * dpr);
    if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
    const c = cv.getContext('2d'), k = Math.min(pw / W, ph / H);
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, pw, ph);
    c.setTransform(k, 0, 0, k, (pw - W * k) / 2, (ph - H * k) / 2);
    DRAW[G.type](c, G);
    c.textAlign = 'center';
    if (G.count > 0) { c.fillStyle = '#0b0b0fb0'; c.fillRect(0, 0, W, H); c.fillStyle = '#d9b25f'; c.font = '800 220px Schibsted Grotesk,system-ui'; c.fillText(Math.ceil(G.count), CX, CY + 80); c.font = '600 34px Schibsted Grotesk,system-ui'; c.fillStyle = '#f3ead7'; c.fillText('Get ready on your phone', CX, CY + 160); }
    else if (G.bannerT > 0) { c.globalAlpha = Math.min(1, G.bannerT * 2); c.fillStyle = '#0b0b0fcc'; c.fillRect(CX - 470, 30, 940, 76); c.fillStyle = '#d9b25f'; c.font = '800 42px Schibsted Grotesk,system-ui'; c.fillText(G.banner, CX, 82); c.globalAlpha = 1; }
  }
  const label = (c, text, x, y, col, size = 24) => { c.font = `700 ${size}px Schibsted Grotesk,system-ui`; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = '#0b0b0f'; c.strokeText(text, x, y); c.fillStyle = col; c.fillText(text, x, y); };
  const DRAW = {
    guard(c, g) {
      c.fillStyle = '#ffffff06'; c.beginPath(); c.arc(CX, CY, GR, 0, TAU); c.fill();
      g.ids.forEach((id, k) => {
        const P = guardPaddle(g, k, id), out = g.lives[id] <= 0, col = g.color[id];
        c.lineCap = 'butt'; c.strokeStyle = out ? '#ffffff22' : col + '55'; c.lineWidth = 10; c.beginPath(); c.arc(CX, CY, GR + 6, P.s0 + .02, P.s0 + g.span - .02); c.stroke();
        if (!out) { c.lineCap = 'round'; c.strokeStyle = (g.flash[id] > 0) ? '#ffffff' : col; c.lineWidth = 22; c.beginPath(); c.arc(CX, CY, GR + 6, P.a - P.half, P.a + P.half); c.stroke(); }
        const lx = CX + Math.cos(P.c) * (GR - 58), ly = CY + Math.sin(P.c) * (GR - 58);
        label(c, nameOf(id), lx, ly, out ? '#ffffff55' : col, 26);
        if (!out) for (let i = 0; i < g.lives[id]; i++) { c.fillStyle = col; c.beginPath(); c.arc(lx - (g.lives[id] - 1) * 10 + i * 20, ly + 18, 6, 0, TAU); c.fill(); }
      });
      for (const b of g.balls) { c.fillStyle = b.wait > 0 ? '#ffffff55' : '#fff'; c.shadowColor = '#d9b25f'; c.shadowBlur = 24; c.beginPath(); c.arc(b.x, b.y, BR, 0, TAU); c.fill(); c.shadowBlur = 0; }
    },
    bumper(c, g) {
      const R = g.R, hw = rxOf(R); const gr = c.createRadialGradient(CX, CY, 20, CX, CY, hw); gr.addColorStop(0, '#2b2540'); gr.addColorStop(1, '#1b1730'); c.fillStyle = gr; c.beginPath(); if (c.roundRect) c.roundRect(CX - hw, CY - R, hw * 2, R * 2, cornerOf(R)); else c.rect(CX - hw, CY - R, hw * 2, R * 2); c.fill();
      c.strokeStyle = '#d9b25f'; c.lineWidth = 6; c.setLineDash([22, 14]); c.stroke(); c.setLineDash([]);
      for (const [id, car] of Object.entries(g.cars)) {
        const col = g.color[id], s = car.alive ? 1 : Math.max(0, 1 - car.fall * 1.5); if (s <= 0) continue;
        c.save(); c.translate(car.x, car.y); c.scale(s, s); c.globalAlpha = car.alive ? 1 : s;
        if (car.boost > 0) { c.fillStyle = col + '55'; c.beginPath(); c.arc(0, 0, 28 + car.boost * 60, 0, TAU); c.fill(); }
        c.fillStyle = col; c.beginPath(); c.arc(0, 0, 28, 0, TAU); c.fill();
        c.fillStyle = '#16130d'; c.beginPath(); c.arc(0, 0, 14, 0, TAU); c.fill();
        const h = Math.atan2(car.vy, car.vx); c.fillStyle = '#fff'; c.beginPath(); c.arc(Math.cos(h) * 18, Math.sin(h) * 18, 5, 0, TAU); c.fill();
        c.restore(); if (car.alive) label(c, nameOf(id), car.x, car.y - 40, col, 22);
      }
      // scores in one strip along the top, above the island
      const rows = g.ids.map(id => [id, g.wins[id] || 0, g.kos[id] || 0]).sort((a, b) => b[1] - a[1] || b[2] - a[2]).slice(0, 10);
      c.textAlign = 'left'; c.font = '700 17px Schibsted Grotesk,system-ui'; let sx = 24;
      for (const [id, w, k] of rows) { const t = `${nameOf(id)} ${w}W ${k}KO`, tw = c.measureText(t).width; if (sx + tw > 1360) break; c.fillStyle = g.color[id]; c.fillText(t, sx, 28); sx += tw + 22; }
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
        const col = g.color[id]; c.strokeStyle = h.alive ? col : col + '77'; c.lineWidth = 7; c.lineJoin = c.lineCap = 'round'; c.shadowColor = col; c.shadowBlur = h.alive ? 14 : 0;
        c.beginPath(); let pen = false; for (const p of h.path) { if (!p) { pen = false; continue; } pen ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); pen = true; } c.stroke(); c.shadowBlur = 0;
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
    const out = {};
    if (g.type === 'guard') {
      // most lives left wins; a tie goes to whoever blocked more
      const sv = id => g.saves[id] || 0, alive = g.ids.filter(id => g.lives[id] > 0).sort((a, b) => g.lives[b] - g.lives[a] || sv(b) - sv(a)), order = [...alive, ...[...g.outOrder].reverse()];
      const pts = placePts(order, order.length), solo = g.ids.length === 1;
      order.forEach((id, i) => { const lv = g.lives[id], tail = `blocked ${sv(id)} · let in ${g.lost[id] || 0}`;
        out[id] = solo ? { pts: 100 + sv(id) * 25 + lv * 50, ok: false, txt: tail }
          : { pts: pts[id] + sv(id) * 10, ok: i === 0 && lv > 0, txt: `${lv > 0 ? `${lv} ${lv === 1 ? 'life' : 'lives'} left` : `out in place ${i + 1}`} · ${tail}` }; });
    }
    if (g.type === 'bumper') g.ids.forEach(id => { const w = g.wins[id] || 0, k = g.kos[id] || 0; out[id] = { pts: 50 + w * 200 + k * 60, ok: w > 0, txt: `${w} round win${w === 1 ? '' : 's'} · ${k} knockout${k === 1 ? '' : 's'}` }; });
    if (g.type === 'soccer') { const win = g.score.A === g.score.B ? null : g.score.A > g.score.B ? 'A' : 'B'; g.ids.forEach(id => { const gl = g.goals[id] || 0, T = g.team[id]; out[id] = { pts: (win === null ? 250 : win === T ? 400 : 150) + gl * 80, ok: win === T, txt: `${T === 'A' ? 'Red' : 'Blue'} team${win === null ? ' · draw' : win === T ? ' · won' : ''}${gl ? ` · ${gl} goal${gl > 1 ? 's' : ''}` : ''}` }; }); }
    if (g.type === 'trails') { const order = [...g.ids].sort((a, b) => (g.pts[b] || 0) - (g.pts[a] || 0)), pts = placePts(order, order.length); order.forEach((id, i) => out[id] = { pts: pts[id], ok: i === 0, txt: `${g.wins[id] || 0} round win${(g.wins[id] || 0) === 1 ? '' : 's'} · ${g.pts[id] || 0} point${(g.pts[id] || 0) === 1 ? "" : "s"}` }); }
    return out;
  }
  function pub() {
    const g = G; if (!g) return null;
    return { type: g.type, color: g.color, round: g.round || 0, rounds: g.rounds, lives: g.lives || null, out: g.type === 'guard' ? g.outOrder : null, team: g.team || null, score: g.score || null, over: g.over };
  }
  return { start, stop, input, results, pub, get active() { return !!G && !G.over; } };
}
