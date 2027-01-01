// Table tennis on the phone of whoever is playing: the same table, turned so your side is at the bottom. Slide a finger and your paddle follows it at once.
const TW = 320, Y0 = 70, Y1 = 830, X0 = 800 - TW - 30, XW = TW * 2 + 60;
export function pongPad(cv, me, colOf, onMove) {
  const c = cv.getContext('2d'); let F = null, at = 0, u = null, down = false, raf = 0; const shown = {};
  const mine = () => F?.p.find(p => p[0] === me);
  const toU = e => { const r = cv.getBoundingClientRect(), z = F?.z || [0, 1]; return Math.max(z[0], Math.min(z[1], (e.clientX - r.left) / r.width)); };
  const move = e => { u = toU(e); onMove(Math.round(u * 500) / 500); };
  cv.onpointerdown = e => { e.preventDefault(); down = true; try { cv.setPointerCapture(e.pointerId); } catch {} move(e); };
  cv.onpointermove = e => { if (down) move(e); }; cv.onpointerup = cv.onpointercancel = () => { down = false; };
  const draw = () => {
    if (!cv.isConnected) return cancelAnimationFrame(raf); raf = requestAnimationFrame(draw);
    const d = Math.min(2, devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight; if (!W) return; if (cv.width !== Math.round(W * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); }
    c.setTransform(d, 0, 0, d, 0, 0); c.fillStyle = '#2c6b3a'; c.fillRect(0, 0, W, H);
    const top = H * .11, bot = H * .84, sx = x => (x - X0) / XW * W, sy = y => { const k = (y - Y0) / (Y1 - Y0); return top + (F?.s ? 1 - k : k) * (bot - top); };
    c.fillStyle = '#5fae3f'; c.fillRect(W * .045, top, W * .91, bot - top); c.strokeStyle = '#e9efe4'; c.lineWidth = 3; c.strokeRect(W * .045, top, W * .91, bot - top);
    c.fillStyle = '#e9efe4'; c.fillRect(W / 2 - 1.5, top, 3, bot - top); c.fillStyle = '#16130d'; c.fillRect(0, (top + bot) / 2 - 4, W, 8); c.fillStyle = '#e9efe4'; c.fillRect(0, (top + bot) / 2 - 1.5, W, 3);
    if (!F) return;
    if (F.z[1] - F.z[0] < .95) { c.fillStyle = '#ffffff1f'; c.fillRect(F.z[0] * W, (top + bot) / 2, (F.z[1] - F.z[0]) * W, H - (top + bot) / 2); }
    const pw = F.w * 116 / XW * W;
    for (const [id, pu, side] of F.p) { const mineNow = id === me && u != null; shown[id] = mineNow ? u : (shown[id] ?? pu) + (pu - (shown[id] ?? pu)) * .3;
      const x = shown[id] * W, y = side === F.s ? bot + 12 : top - 12, h = 16; c.fillStyle = colOf(id); c.strokeStyle = id === me ? '#fff' : '#16130d'; c.lineWidth = id === me ? 4 : 2; c.beginPath(); c.roundRect ? c.roundRect(x - pw / 2, y - h / 2, pw, h, 8) : c.rect(x - pw / 2, y - h / 2, pw, h); c.fill(); c.stroke(); }
    if (F.b) { const [bx, by, vx, vy, wait] = F.b, t = Math.max(0, Math.min(1, (performance.now() - at) / 1000 + F.lead - wait)); let x = bx + vx * t, y = Math.max(Y0, Math.min(Y1, by + vy * t)); const L = 800 - TW - 40, R = 800 + TW + 40; if (x < L) x = 2 * L - x; if (x > R) x = 2 * R - x;
      c.fillStyle = '#0004'; c.beginPath(); c.arc(sx(x) + 3, sy(y) + 4, 9, 0, 7); c.fill(); c.fillStyle = '#fff'; c.strokeStyle = '#16130d'; c.lineWidth = 3; c.beginPath(); c.arc(sx(x), sy(y), 10, 0, 7); c.fill(); c.stroke(); }
    c.textAlign = 'center'; c.font = `800 ${Math.round(H * .09)}px system-ui`; c.fillStyle = '#ffffff66'; c.fillText(F.pts[1 - F.s], W * .25, (top + bot) / 2 - H * .12); c.fillText(F.pts[F.s], W * .25, (top + bot) / 2 + H * .18);
    if (u == null) { c.font = `800 ${Math.round(Math.min(20, W * .055))}px system-ui`; c.fillStyle = '#fff'; c.fillText('Slide your finger to move', W / 2, H * .955); }
  };
  raf = requestAnimationFrame(draw);
  return { feed: m => { if (F && m.m !== F.m) u = null; F = m; at = performance.now(); if (!mine()) u = null; } };
}
