import './fx.js';
import { $ } from './shared.js';
import { keepUpright } from './upright.js';
const qs = new URLSearchParams(location.search);
// Phones: no page zoom (pinch or double-tap). Maps and street views handle their own pinch.
// Double-tap zoom is turned off in CSS (touch-action: manipulation) so fast taps still register.
function noZoom() {
  document.querySelector('meta[name=viewport]')?.setAttribute('content', 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover');
  const stop = e => e.preventDefault();
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(ev => document.addEventListener(ev, stop, { passive: false }));
  document.addEventListener('touchmove', e => { if (e.scale !== undefined && e.scale !== 1) e.preventDefault(); }, { passive: false });
}
if (qs.has('host')) {
  document.body.classList.add('is-host');
  import('./host.js').then(m => { m.startHost(); const n = +qs.get('bots'); if (n) { const go = () => window.__code ? import('./bots.js').then(b => b.startBots(window.__code(), n)) : setTimeout(go, 500); setTimeout(go, 1500); } });
} else if (qs.has('remote')) {
  document.body.classList.add('is-phone'); noZoom(); keepUpright();
  import('./remote.js').then(m => m.startRemote(qs.get('remote').toUpperCase(), qs.get('k') || ''));
} else if (qs.has('r')) {
  document.body.classList.add('is-phone'); noZoom(); keepUpright();
  import('./player.js').then(m => m.startPlayer(qs.get('r')));
} else {
  const keep = qs.has('local') ? '&local=1' : '';
  $('#hostlink').href = '?host' + keep;
  import('./landing-fan.js').then(f => f.mountFan());
  $('#quickjoin').onsubmit = e => {
    e.preventDefault();
    const c = $('#qcode').value.trim().toUpperCase().replace(/[^A-Z]/g, '');
    if (c.length !== 4) { $('#qcode').focus(); return; }
    location.href = '?r=' + c + keep;
  };
}
