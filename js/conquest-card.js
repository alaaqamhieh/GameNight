// Midnight Conquest: the winner picture, a 1080 x 1350 image of the final map and the result,
// made in the browser so it can be saved or shared to the family chat.
import { mapSVG, VIEW } from './conquest-map.js';

// the map's look without the page's stylesheet (an SVG drawn as an image can't use it)
const MAP_CSS = `.cq-t{fill:var(--fc);stroke:#0b0b0f;stroke-width:1.3;stroke-linejoin:round;opacity:.9}
.cq-bg{fill:#2b2720;stroke:#4a4234;stroke-width:.8}.cq-coast{fill:none;stroke:#7fd3e0;stroke-width:9;opacity:.1}
.cq-rg .sh{fill:#000;opacity:.55}.cq-rg .shore{fill:none;stroke:#7fd3e0;stroke-width:16;opacity:.09}
.cq-rg .rim{fill:none;stroke:var(--rc);stroke-width:7;stroke-linejoin:round;opacity:.95}.cq-rg.held .rim{stroke:var(--hc);stroke-width:8}
#cqsea .s1{stop-color:#163543}#cqsea .s2{stop-color:#081218}
.cq-seas text{fill:#7fa7b8;font:italic 600 14px Georgia,serif;letter-spacing:.12em;text-anchor:middle;opacity:.55}
.cq-lanes line{stroke:#e9c46a;stroke-width:2;stroke-dasharray:5 6;opacity:.7}.cq-ptr line{stroke:#f3ead7;stroke-width:1.5;opacity:.7}.cq-ptr circle{fill:#f3ead7}
.cq-tex{display:none}
.cq-realms rect{fill:#0b0b0fcc;stroke:#e9c46a55}.cq-realms text{fill:#f3ead7;font:700 11px Arial,sans-serif}.cq-realms .hd{fill:#e9c46a;font-size:9px;letter-spacing:.1em}
.cq-b circle{fill:#141210;stroke:var(--fc);stroke-width:3.4}.cq-b text{fill:#f3ead7;font:800 15px Arial,sans-serif;text-anchor:middle}
.cq-names3 text{fill:#fff8e6;font:800 15px Arial,sans-serif;stroke:#0b0b0f;stroke-width:3.6px;stroke-linejoin:round;paint-order:stroke;letter-spacing:.02em}
.cq-b .army{color:var(--fc)}.cq-b .cap{fill:#e9c46a;stroke:var(--cc);stroke-width:1.6}`;

export function svgImage(svg, keepRealms) {
  const src = svg.replace(/&(?![a-zA-Z]+;|#\d+;)/g, '&amp;').replace(/<image [^>]*\/>/g, '').replace('<svg class="cq-map', `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${VIEW.split(' ')[2]}" height="${VIEW.split(' ')[3]}" class="cq-map`).replace('</defs>', `<style>${MAP_CSS}${keepRealms ? "" : ".cq-realms{display:none}"}</style></defs>`);
  return new Promise((ok, no) => { const im = new Image(); const t = setTimeout(() => no(new Error('map image timeout')), 6000); im.onload = () => { clearTimeout(t); ok(im); }; im.onerror = e => { clearTimeout(t); no(e); }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src); });
}
const fit = (g, text, max, size, weight = 800, family = 'Georgia, serif') => { let s = size; do { g.font = `${weight} ${s}px ${family}`; s -= 2; } while (g.measureText(text).width > max && s > 20); };

// q: the game's public state, fac(id) -> side. Returns a PNG Blob.
export async function winnerCard(q, fac) {
  const W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d'), E = q.end, win = fac(E.winner), allies = (E.allies || []).map(fac).filter(Boolean);
  const color = id => fac(id)?.color || '#6f6a5e';
  // background: night sky with a gold glow
  const bg = g.createRadialGradient(W / 2, 260, 40, W / 2, 520, 900); bg.addColorStop(0, '#2a2112'); bg.addColorStop(.55, '#0f0f14'); bg.addColorStop(1, '#07070a');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) { g.globalAlpha = Math.random() * .6 + .2; g.fillStyle = '#f6dd9b'; g.beginPath(); g.arc(Math.random() * W, Math.random() * 300, Math.random() * 1.8 + .4, 0, 7); g.fill(); }
  g.globalAlpha = 1; g.textAlign = 'center';
  g.fillStyle = '#e9c46a'; g.font = '700 30px Arial, sans-serif'; g.fillText('MIDNIGHT CONQUEST', W / 2, 92);
  const date = new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
  g.fillStyle = '#f3ead7aa'; g.font = '500 26px Arial, sans-serif'; g.fillText(E.daily ? `Daily map · ${date}` : date, W / 2, 132);
  // the winner, or the allies who won together
  const names = [win, ...allies].map(f => f.name);
  const head = names.join(' & ');
  fit(g, head, W - 120, 92);
  { // each name in its own colour
    const sides = [win, ...allies], amp = ' & ', total = g.measureText(head).width; let x = W / 2 - total / 2; g.textAlign = 'left';
    sides.forEach((f, i) => { if (i) { g.fillStyle = '#f3ead7'; g.fillText(amp, x, 238); x += g.measureText(amp).width; } g.fillStyle = f.color; g.fillText(f.name, x, 238); x += g.measureText(f.name).width; });
    g.textAlign = 'center';
  }
  g.fillStyle = '#f3ead7'; g.font = 'italic 600 44px Georgia, serif';
  g.fillText(allies.length ? 'win together, allies to the end' : E.why === 'mission' ? 'win with their secret mission' : E.why === 'rule' ? 'rule the whole map' : 'win the night', W / 2, 300);
  // the final map
  try {
    const im = await svgImage(mapSVG({ own: q.own, arm: q.arm, color, names: false, figs: false, caps: null, look: 'classic' }));
    const [, , vw, vh] = VIEW.split(' ').map(Number), mw = W - 80, mh = Math.min(780, mw * vh / vw), my = 340 + (780 - mh) / 2;
    g.save(); g.beginPath(); g.roundRect(40, my, mw, mh, 28); g.clip(); g.drawImage(im, 40, my, mw, mh); g.restore();
    g.strokeStyle = '#e9c46a88'; g.lineWidth = 3; g.beginPath(); g.roundRect(40, my, mw, mh, 28); g.stroke();
  } catch (e) { console.warn('map image failed', e); }
  // the standings
  let y = 1150; g.textAlign = 'left';
  (E.rank || []).slice(0, 3).forEach((r, i) => {
    const f = fac(r.id); if (!f) return;
    const x = 80 + i * 320;
    g.fillStyle = f.color; g.beginPath(); g.arc(x + 14, y - 12, 13, 0, 7); g.fill();
    fit(g, f.name, 250, 34, 700, 'Arial, sans-serif'); g.fillStyle = '#f3ead7'; g.fillText(f.name, x + 38, y);
    g.fillStyle = '#e9c46a'; g.font = '700 28px Arial, sans-serif'; g.fillText(`${r.stars} stars · ${r.terr} lands`, x + 38, y + 42);
  });
  g.textAlign = 'center'; g.fillStyle = '#f3ead777'; g.font = '500 24px Arial, sans-serif'; g.fillText(`Midnight Rounds · round ${Math.min(q.round, q.cfg?.rounds || q.round)}`, W / 2, H - 50);
  return new Promise(ok => {
    const viaData = () => { const b64 = cv.toDataURL('image/png').split(',')[1], bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); ok(new Blob([u], { type: 'image/png' })); };
    let done = false; const t = setTimeout(() => { if (!done) { done = true; viaData(); } }, 2500);
    try { cv.toBlob(b => { if (done) return; done = true; clearTimeout(t); b ? ok(b) : viaData(); }, 'image/png'); } catch { done = true; clearTimeout(t); viaData(); }
  });
}

// Share on a phone (the share sheet), or download on a computer.
export async function shareCard(blob, name = 'midnight-conquest.png') {
  const file = new File([blob], name, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], title: 'Midnight Conquest' }); return 'shared'; } catch (e) { if (e?.name === 'AbortError') return 'cancelled'; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000); return 'downloaded';
}
