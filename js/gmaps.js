// Google Street View for Street Scout.
// Needs a Google Maps JavaScript API key. On Vercel it comes from the GOOGLE_MAPS_KEY environment variable
// (served to this site's pages by /api/maps-key). On the GitHub Pages backup the publishing step fills in GMAPS_KEY
// below, in the published copy only (.github/workflows/pages.yml). Never commit a key here.
// An older key saved on a device is used only when the site has none.
// Without a key, Street Scout falls back to open Panoramax street photos.
export const GMAPS_KEY = '';
const LS = 'mr-gkey';
let envKey = GMAPS_KEY;
// ask once per page load; local test servers have no /api, which just means no key
export const keyReady = /^(localhost|127\.|192\.168\.)/.test(location.hostname) && !new URLSearchParams(location.search).has('envkey') ? Promise.resolve()
  : fetch('/api/maps-key', { cache: 'no-store' }).then(r => r.ok ? r.json() : {}).then(j => { if (typeof j?.key === 'string' && j.key.trim()) envKey = j.key.trim(); }).catch(() => {});
export const localKey = () => { try { return localStorage.getItem(LS) || ''; } catch { return ''; } };
export const hasEnvKey = () => !!envKey;
export function gKey() { return envKey || localKey(); } // the site's own key comes first
export function setGKey(k) { try { k ? localStorage.setItem(LS, k.trim()) : localStorage.removeItem(LS); } catch {} gLoad = null; }

let gLoad = null;
export function loadGMaps(key = gKey()) {
  if (!key) return Promise.resolve(null);
  if (window.google?.maps?.StreetViewPanorama) return Promise.resolve(window.google.maps);
  return gLoad ||= new Promise(res => {
    const cb = '__gm' + Math.random().toString(36).slice(2);
    const done = v => { clearTimeout(t); delete window[cb]; res(v); };
    const t = setTimeout(() => done(window.google?.maps?.StreetViewPanorama ? window.google.maps : null), 12000);
    window[cb] = () => done(window.google?.maps || null);
    window.gm_authFailure = () => { window.__gmAuthFailed = true; };
    const s = document.createElement('script');
    s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&v=weekly&language=en&region=US&callback=${cb}`;
    s.async = true; s.onerror = () => { gLoad = null; done(null); };
    document.head.append(s);
  });
}

// Find an outdoor Street View spot near a place. Returns { pano, lat, lon } or null.
export async function findPano(gm, lat, lon) {
  const sv = new gm.StreetViewService();
  for (const radius of [800, 3000, 10000]) {
    try {
      const { data } = await sv.getPanorama({ location: { lat, lng: lon }, radius, source: gm.StreetViewSource.OUTDOOR, preference: gm.StreetViewPreference.NEAREST });
      const loc = data?.location;
      // Skip user photo spheres with no street links: they are often indoors or a single spot.
      if (loc?.pano && (data.links?.length || 0) > 0) return { pano: loc.pano, lat: loc.latLng.lat(), lon: loc.latLng.lng() };
    } catch {}
  }
  return null;
}

// Show a panorama. TV mode turns slowly with no controls. Phone mode has GeoGuessr-style arrows and tap-to-walk.
// Street names and the address box are hidden in both.
export async function mountGSV(box, q, opts = {}) {
  const gm = await loadGMaps(q.gk || gKey());
  if (!gm || !box.isConnected) return null;
  box.classList.add('gsv');
  const pano = new gm.StreetViewPanorama(box, {
    pano: q.pano, pov: { heading: q.head || 0, pitch: 0 }, zoom: 0,
    addressControl: false, showRoadLabels: false, fullscreenControl: false, motionTracking: false, motionTrackingControl: false,
    enableCloseButton: false, imageDateControl: false, panControl: false, zoomControl: false,
    linksControl: !opts.tv, clickToGo: !opts.tv, scrollwheel: !opts.tv, disableDefaultUI: !!opts.tv, disableDoubleClickZoom: false
  });
  let spin = 0, alive = true;
  if (opts.tv) {
    let h = q.head || 0;
    spin = setInterval(() => { if (!alive) return; h = (h + 0.25) % 360; pano.setPov({ heading: h, pitch: 0 }); }, 50);
  }
  return {
    home() { pano.setPano(q.pano); pano.setPov({ heading: q.head || 0, pitch: 0 }); pano.setZoom(0); },
    destroy() { alive = false; clearInterval(spin); try { pano.setVisible(false); } catch {} box.innerHTML = ''; }
  };
}

// The guessing map for Street Scout: a Google map in English, with shops, transit and other pins hidden.
// onPick({ lat, lon }) runs on every tap. Returns null when Google Maps can't load.
export async function mountGPin(box, key, onPick) {
  const gm = await loadGMaps(key);
  if (!gm || window.__gmAuthFailed || !box.isConnected) return null;
  box.innerHTML = '';
  const map = new gm.Map(box, {
    center: { lat: 25, lng: 10 }, zoom: 1, minZoom: 1, gestureHandling: 'greedy', clickableIcons: false,
    disableDefaultUI: true, zoomControl: true, zoomControlOptions: { position: gm.ControlPosition.RIGHT_CENTER }, keyboardShortcuts: false,
    styles: [{ featureType: 'poi', stylers: [{ visibility: 'off' }] }, { featureType: 'transit', stylers: [{ visibility: 'off' }] }]
  });
  let mk = null;
  map.addListener('click', e => {
    const p = e.latLng; if (!p) return;
    if (mk) mk.setPosition(p); else mk = new gm.Marker({ position: p, map, clickable: false });
    onPick({ lat: +p.lat().toFixed(4), lon: +(((p.lng() + 540) % 360) - 180).toFixed(4) });
  });
  return { map, whole() { map.setCenter({ lat: 25, lng: 10 }); map.setZoom(1); } };
}
