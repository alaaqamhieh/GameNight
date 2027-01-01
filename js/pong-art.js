// The table tennis drawings, shared by the TV and the phones so both look the same.
const W = 1600, H = 900, CX = 800, CY = 450, TAU = Math.PI * 2, TW = 320, TY0 = 70, TY1 = 830, K = '#16130d';
export function drawPaddle(c, x, y, up, col, flash) {
  const hy = up ? -1 : 1;
  c.fillStyle = '#0003'; c.beginPath(); c.arc(x + 8, y + 10, 36, 0, Math.PI * 2); c.fill();
  c.strokeStyle = K; c.lineWidth = 6; c.lineJoin = 'round';
  c.fillStyle = '#8a5a2b'; c.beginPath(); if (c.roundRect) c.roundRect(x - 10, hy > 0 ? y + 26 : y - 74, 20, 48, 6); else c.rect(x - 10, hy > 0 ? y + 26 : y - 74, 20, 48); c.fill(); c.stroke();
  c.fillStyle = col; c.beginPath(); c.arc(x, y, 36, 0, Math.PI * 2); c.fill(); c.stroke();
  c.fillStyle = '#ffffff33'; c.beginPath(); c.arc(x - 10, y - 10, 12, 0, Math.PI * 2); c.fill();
  if (flash) { c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.arc(x, y, 44 + (1 - flash / .25) * 10, 0, Math.PI * 2); c.stroke(); }
}
export function pongFloor(c) {
  c.fillStyle = '#c29d63'; for (let x = -H - 700; x < W + 700; x += 70) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 35, 0); c.lineTo(x + 35 + H, H); c.lineTo(x + H, H); c.fill(); }
}
export function pongTable(c) {
  // table
  c.fillStyle = '#0003'; c.fillRect(CX - TW + 16, TY0 + 18, TW * 2, TY1 - TY0);
  c.fillStyle = '#5fae3f'; c.fillRect(CX - TW, TY0, TW * 2, TY1 - TY0); c.strokeStyle = K; c.lineWidth = 12; c.strokeRect(CX - TW, TY0, TW * 2, TY1 - TY0);
  c.fillStyle = '#e9efe4'; c.fillRect(CX - 5, TY0 + 6, 10, TY1 - TY0 - 12);
  // net, with its shadow and posts
  c.fillStyle = '#0003'; c.fillRect(CX - TW - 24, CY + 8, TW * 2 + 48, 10);
  c.fillStyle = K; c.fillRect(CX - TW - 26, CY - 8, TW * 2 + 52, 16); c.fillStyle = '#e9efe4'; c.fillRect(CX - TW - 20, CY - 3, TW * 2 + 40, 6);
  c.fillStyle = K; c.fillRect(CX - TW - 34, CY - 12, 14, 24); c.fillRect(CX + TW + 20, CY - 12, 14, 24);
}
export function pongBall(c, bl) {
  // ball: a trail behind it, and a little hop over each half of the table
  {
    const span = TY1 - TY0, u = Math.max(0, Math.min(1, (bl.y - TY0) / span)), z = bl.wait > 0 ? 0 : Math.abs(Math.sin(u * Math.PI * 2)) * 26;
    if (bl.trail?.length > 2 && !bl.wait) { const tr = bl.trail; for (let k = 1; k < tr.length; k++) { c.strokeStyle = `rgba(255,255,255,${k / tr.length * .55})`; c.lineWidth = 3 + k * 1.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(tr[k - 1][0], tr[k - 1][1] - z * .6); c.lineTo(tr[k][0], tr[k][1] - z * .6); c.stroke(); } }
    c.fillStyle = '#00000040'; c.beginPath(); c.ellipse(bl.x + 6 + z * .4, bl.y + 8 + z * .5, 11, 8, 0, 0, TAU); c.fill();
    const r = 12 + z * .18; c.fillStyle = bl.wait > 0 ? '#ffffffaa' : '#fff'; c.strokeStyle = K; c.lineWidth = 5; c.beginPath(); c.arc(bl.x, bl.y - z, r, 0, TAU); c.fill(); c.stroke();
  }
}
