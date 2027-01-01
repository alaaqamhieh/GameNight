// Shows that every tap counts: a ring where the finger lands, a running number, and a bar for how fast you're tapping.
// Used by every tapping game. The number is right the moment you tap; the TV gets it a little later.
export const ordinal = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
export const TAP_GAP = 40; // two touches closer together than this (ms) are one tap with a wobbly finger
const TOP = 12; // taps a second that fill the bar
export const meterHTML = '<div class="tapm" id="tapm"><i><u></u><s></s></i><span>0.0 taps a second</span></div>';
// box: what people tap on. count(): may a tap count right now? Returns hit(event), which says whether the tap counted.
export function tapMeter(box, count = () => true) {
  const el = document.getElementById('tapm'), bar = el?.querySelector('u'), mark = el?.querySelector('s'), txt = el?.querySelector('span');
  let times = [], last = 0, n = 0, best = 0, first = 0;
  const ring = e => { const r = box.getBoundingClientRect(), o = document.createElement('span'); o.className = 'tapring'; o.style.left = `${(e.clientX || r.left + r.width / 2) - r.left}px`; o.style.top = `${(e.clientY || r.top + r.height / 2) - r.top}px`; box.append(o); setTimeout(() => o.remove(), 420); };
  // speed over the last second and a half, or since the first tap when that was shorter ago
  const rate = now => { times = times.filter(t => now - t < 1500); return times.length < 2 ? 0 : times.length / Math.max(.6, Math.min(1.5, (now - first) / 1000)); };
  const paint = () => { const r = rate(performance.now()); if (times.length > 5) best = Math.max(best, r); if (!el) return; bar.style.transform = `scaleX(${Math.min(1, r / TOP)})`; mark.style.left = `${Math.min(1, best / TOP) * 100}%`; txt.textContent = `${r.toFixed(1)} taps a second${best ? ` · best ${best.toFixed(1)}` : ''}`; };
  const iv = setInterval(() => { if (!box.isConnected) return clearInterval(iv); paint(); }, 120);
  return { hit(e) { const t = performance.now(); if (t - last < TAP_GAP) return false; const fresh = t - last > 1500; last = t; ring(e); navigator.vibrate?.(8); if (!count()) return false; if (fresh) { first = t; times = []; } n++; times.push(t); return true; }, get n() { return n; }, get best() { return best; } };
}
