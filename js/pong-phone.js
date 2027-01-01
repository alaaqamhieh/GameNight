// Table tennis on the phone of whoever is playing: the same table, turned so your side is at the bottom. Slide a finger and your paddle follows it at once.
import { drawPaddle, pongTable, pongFloor, pongBall } from './pong-art.js';
const TW = 320, Y0 = 70, Y1 = 830, X0 = 800 - TW - 30, XW = TW * 2 + 60;
export function pongPad(cv, me, colOf, nameOf, onMove) {
  const c = cv.getContext('2d'); let F = null, at = 0, u = null, down = false, raf = 0, trail = []; const shown = {};
  const mine = () => F?.p.find(p => p[0] === me);
  const toU = e => { const r = cv.getBoundingClientRect(), z = F?.z || [0, 1]; return Math.max(z[0], Math.min(z[1], ((e.clientX - r.left - view().ox) / view().k - X0) / XW)); };
  const move = e => { u = toU(e); onMove(Math.round(u * 500) / 500); };
  cv.onpointerdown = e => { e.preventDefault(); down = true; try { cv.setPointerCapture(e.pointerId); } catch {} move(e); };
  cv.onpointermove = e => { if (down) move(e); }; cv.onpointerup = cv.onpointercancel = () => { down = false; };
  // the view: the TV's own table and floor, close up, turned so your side is at the bottom
  const view = () => { const W = cv.clientWidth, H = cv.clientHeight, k = Math.min(W / 800, H / 1100); return { W, H, k, ox: W / 2 - 800 * k, oy: H / 2 - 450 * k }; };
  const draw = () => {
    if (!cv.isConnected) return cancelAnimationFrame(raf); raf = requestAnimationFrame(draw);
    const d = Math.min(2, devicePixelRatio || 1), { W, H, k, ox, oy } = view(); if (!W) return; if (cv.width !== Math.round(W * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); }
    c.setTransform(d, 0, 0, d, 0, 0); c.fillStyle = '#c9a46b'; c.fillRect(0, 0, W, H); c.setTransform(d * k, 0, 0, d * k, d * ox, d * oy);
    c.save(); c.translate(0, -105); pongFloor(c); c.translate(0, 210); pongFloor(c); c.restore(); pongTable(c);
    if (!F) return;
    const flip = y => F.s ? Y0 + Y1 - y : y;
    if (F.z[1] - F.z[0] < .95) { c.fillStyle = '#ffffff22'; c.fillRect(X0 + F.z[0] * XW, 458, (F.z[1] - F.z[0]) * XW, Y1 - 458); }
    if (F.b) { const [bx, by, vx, vy, wait] = F.b, t = Math.max(0, Math.min(1, (performance.now() - at) / 1000 + F.lead - wait)); let x = bx + vx * t, y = Math.max(Y0, Math.min(Y1, by + vy * t)); const L = 800 - TW - 40, R = 800 + TW + 40; if (x < L) x = 2 * L - x; if (x > R) x = 2 * R - x;
      y = flip(y); const still = (performance.now() - at) / 1000 + F.lead < wait, l = trail[trail.length - 1]; if (still || (l && Math.hypot(l[0] - x, l[1] - y) > 160)) trail = []; if (!still) { trail.push([x, y]); if (trail.length > 9) trail.shift(); }
      pongBall(c, { x, y, wait: still ? 1 : 0, trail }); }
    const count = [0, 0]; F.p.forEach(x => count[x[2]]++);
    for (const [id, pu, side] of F.p) { const mineNow = id === me && u != null; shown[id] = mineNow ? u : (shown[id] ?? pu) + (pu - (shown[id] ?? pu)) * .3;
      const up = side !== F.s, x = X0 + shown[id] * XW, y = up ? Y0 - 26 : Y1 + 26; c.save(); c.translate(x, y); c.scale(F.w * 1.12, F.w * 1.12); drawPaddle(c, 0, 0, up, colOf(id), 0); c.restore();
      c.textAlign = 'center'; c.font = '800 30px Schibsted Grotesk,system-ui'; c.lineWidth = 7; c.strokeStyle = '#16130d'; c.fillStyle = '#fff'; const ty = up ? y + 82 : y - 58, n = id === me ? 'You' : nameOf(id); c.strokeText(n, x, ty); c.fillText(n, x, ty); }
    for (const [side, y] of [[1 - F.s, 385], [F.s, 590]]) { const f = F.p.find(x => x[2] === side); c.font = '800 120px Schibsted Grotesk,system-ui'; c.textAlign = 'center'; c.lineWidth = 12; c.strokeStyle = '#16130d'; c.fillStyle = f ? colOf(f[0]) : '#fff'; c.strokeText(F.pts[side], 560, y); c.fillText(F.pts[side], 560, y); }
    if (u == null) { c.font = '800 44px Schibsted Grotesk,system-ui'; c.lineWidth = 10; c.strokeStyle = '#16130d'; c.fillStyle = '#fff'; c.strokeText('Slide your finger to move', 800, 720); c.fillText('Slide your finger to move', 800, 720); }
  };
  raf = requestAnimationFrame(draw);
  return { feed: m => { if (F && m.m !== F.m) u = null; if (F && m.m !== F.m) trail = []; F = m; at = performance.now(); if (!mine()) u = null; } };
}
