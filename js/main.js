import './fx.js';
import { $ } from './shared.js';
const qs = new URLSearchParams(location.search);
if (qs.has('host')) {
  document.body.classList.add('is-host');
  import('./host.js').then(m => { m.startHost(); const n = +qs.get('bots'); if (n) { const go = () => window.__code ? import('./bots.js').then(b => b.startBots(window.__code(), n)) : setTimeout(go, 500); setTimeout(go, 1500); } });
} else if (qs.has('remote')) {
  document.body.classList.add('is-phone');
  import('./remote.js').then(m => m.startRemote(qs.get('remote').toUpperCase(), qs.get('k') || ''));
} else if (qs.has('r')) {
  document.body.classList.add('is-phone');
  import('./player.js').then(m => m.startPlayer(qs.get('r')));
} else {
  const keep = qs.has('local') ? '&local=1' : '';
  $('#hostlink').href = '?host' + keep;
  $('#quickjoin').onsubmit = e => {
    e.preventDefault();
    const c = $('#qcode').value.trim().toUpperCase().replace(/[^A-Z]/g, '');
    if (c.length !== 4) { $('#qcode').focus(); return; }
    location.href = '?r=' + c + keep;
  };
}
