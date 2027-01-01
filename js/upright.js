// Phones are played upright. Where the browser allows it (Android, full screen or installed) the screen is
// held in portrait; everywhere else a phone turned sideways shows a sign until it is turned back.
import { ic } from './icons.js';
// tablets and computers have room either way, so they never see the sign
const isPhone = () => Math.min(screen.width, screen.height) < 600;
// the phone itself must be turned: the typing keyboard can also make the page wider than it is tall
const turned = () => {
  const t = screen.orientation?.type;
  return t ? t.startsWith('landscape') : Math.abs(window.orientation || 0) === 90;
};
const sideways = () => isPhone() && turned() && innerWidth > innerHeight;
const hold = () => { if (isPhone()) try { screen.orientation?.lock?.('portrait')?.catch?.(() => {}); } catch { /* not allowed here */ } };

export function keepUpright() {
  const el = document.createElement('div');
  el.className = 'upright'; el.hidden = true; el.setAttribute('role', 'alert');
  document.body.append(el);
  const check = () => {
    const on = sideways();
    if (on === !el.hidden) return;
    el.hidden = !on;
    // filled in when shown, so screen readers announce it
    el.innerHTML = on ? `<span class="upic">${ic('smartphone')}</span><div><b>Turn your phone upright</b><p>The game is still going. Turn it back to keep playing.</p></div>` : '';
    if (on) document.activeElement?.blur?.(); // put the typing keyboard away, it would cover the sign
  };
  // iPhones can report the new size a moment after the turn
  const soon = () => { check(); setTimeout(check, 250); };
  addEventListener('resize', soon); addEventListener('orientationchange', soon);
  screen.orientation?.addEventListener?.('change', soon);
  document.addEventListener('fullscreenchange', () => { if (document.fullscreenElement) hold(); });
  hold(); check();
}
