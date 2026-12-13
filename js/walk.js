import { ic } from './icons.js';
// Street Walk viewer: walk along a real street-level photo sequence from Panoramax (open data, CC BY-SA).
// 360° photos use Pannellum; flat photos use a drag-to-pan view. Forward/back follow the photo sequence.
const API = 'https://api.panoramax.xyz/api';
const cache = new Map();
let pnLoad = null;
function loadPannellum() {
  if (window.pannellum) return Promise.resolve(window.pannellum);
  if (pnLoad) return pnLoad;
  pnLoad = new Promise(res => {
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'vendor/pannellum.css'; document.head.append(l);
    const s = document.createElement('script'); s.src = 'vendor/pannellum.js'; s.onload = () => res(window.pannellum || null); s.onerror = () => res(null); document.head.append(s);
  });
  return pnLoad;
}
export async function getItem(col, id) {
  const k = col + '/' + id; if (cache.has(k)) return cache.get(k);
  const p = fetch(`${API}/collections/${col}/items/${id}`).then(r => r.json()).then(f => ({
    id: f.id, col: f.collection || col, sd: f.assets?.sd?.href || f.assets?.hd?.href,
    pano: f.properties?.['pers:interior_orientation']?.field_of_view === 360,
    az: f.properties?.['view:azimuth'] || 0,
    next: f.links?.find(l => l.rel === 'next')?.id || null, prev: f.links?.find(l => l.rel === 'prev')?.id || null
  }));
  cache.set(k, p); p.catch(() => cache.delete(k));
  return p;
}
function preload(url) { if (url) { const i = new Image(); i.crossOrigin = 'anonymous'; i.src = url; } }

// Mount a walker into `box`. start = {id, col, sd, pano, az}. opts.controls shows walk buttons; opts.auto slowly turns (for the TV).
export function mountWalk(box, start, opts = {}) {
  box.classList.add('walk');
  box.innerHTML = `<div class="wview"></div>
    ${opts.controls ? `<div class="wbar"><button class="wbtn" data-w="prev" aria-label="Walk back">${ic('chevron-left')}<small>Back</small></button><button class="wbtn ghost" data-w="home" aria-label="Back to start">${ic('rotate-ccw')}<small>Start</small></button><button class="wbtn" data-w="next" aria-label="Walk forward"><small>Forward</small>${ic('chevron-right')}</button></div>` : ''}
    <div class="wmsg" hidden></div>`;
  const view = box.querySelector('.wview'), msg = box.querySelector('.wmsg');
  let cur = null, viewer = null, yaw = 0, busy = false, dead = false, steps = 0;
  const say = (t, ms = 1800) => { msg.textContent = t; msg.hidden = !t; clearTimeout(say.h); if (t) say.h = setTimeout(() => msg.hidden = true, ms); };
  const kill = () => { try { viewer?.destroy(); } catch {} viewer = null; };
  async function show(it) {
    cur = it; kill(); view.innerHTML = '';
    const pn = it.pano ? await loadPannellum() : null;
    if (dead) return;
    if (pn) {
      const el = document.createElement('div'); el.className = 'wpano'; view.append(el);
      try {
        viewer = pn.viewer(el, { type: 'equirectangular', panorama: it.sd, autoLoad: true, crossOrigin: 'anonymous', showControls: false, showFullscreenCtrl: false, yaw, hfov: 100, minHfov: 40, maxHfov: 120, autoRotate: opts.auto ? -2 : 0, autoRotateInactivityDelay: opts.auto ? 3000 : undefined, compass: false, mouseZoom: true });
        viewer.on('error', e => { box.dataset.err = String(e); flat(it, true); });
        viewer.on('mouseup', () => { yaw = viewer.getYaw(); });
        viewer.on('touchend', () => { yaw = viewer.getYaw(); });
      } catch (e) { box.dataset.err = 'init: ' + e; flat(it, true); }
    } else { if (it.pano) box.dataset.err = 'no pannellum'; flat(it, it.pano); }
    if (it.next) getItem(it.col, it.next).then(n => preload(n.sd)).catch(() => {});
    if (opts.controls) { box.querySelector('[data-w=next]').disabled = !it.next; box.querySelector('[data-w=prev]').disabled = !it.prev; }
  }
  function flat(it, wide) {
    kill(); view.innerHTML = `<div class="wflat ${wide ? 'wide' : ''}"><img src="${it.sd}" alt="A street somewhere in the world" draggable="false" referrerpolicy="no-referrer"></div>`;
    const wrap = view.firstChild; let sx = 0, sl = 0, down = false;
    wrap.onpointerdown = e => { down = true; sx = e.clientX; sl = wrap.scrollLeft; wrap.setPointerCapture(e.pointerId); };
    wrap.onpointermove = e => { if (down) wrap.scrollLeft = sl - (e.clientX - sx); };
    wrap.onpointerup = () => down = false;
    wrap.querySelector('img').onload = () => { wrap.scrollLeft = (wrap.scrollWidth - wrap.clientWidth) / 2; };
  }
  async function step(dir) {
    if (busy || dead || !cur) return; const id = dir === 'home' ? start.id : cur[dir]; if (!id) return say(dir === 'next' ? 'End of this street. Try going back.' : 'You are at the start of this street.');
    busy = true; if (viewer) yaw = viewer.getYaw();
    try { const it = dir === 'home' ? await getItem(start.col, start.id) : await getItem(cur.col, id); if (dir === 'home') yaw = 0; steps += dir === 'home' ? 0 : 1; await show(it); }
    catch { say('Could not load the next step. Try again.'); }
    busy = false;
  }
  if (opts.controls) box.querySelectorAll('[data-w]').forEach(b => b.onclick = () => step(b.dataset.w));
  getItem(start.col, start.id).then(show).catch(() => show({ ...start, next: null, prev: null }));
  return { destroy() { dead = true; kill(); }, step };
}
