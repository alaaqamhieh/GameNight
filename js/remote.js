// Host remote: the host's own phone shows answers privately and controls the show.
import { connectPhone } from './net.js';
import { $, $$, esc } from './shared.js';
export function startRemote(code, k) {
  const app = $('#app');
  app.innerHTML = `<main class="phone remote"><div class="phone-brand"><span class="mark"></span>Host remote · ${esc(code)}</div>
    <section class="pbody"><div class="rcard"><p class="kicker" id="rround">Waiting for the host screen…</p><p class="muted" id="rq"></p><p class="rsecret" id="rsecret">—</p><p class="muted small">Only you can see this.</p></div>
    <div class="rbtns"><button class="btn big full" data-cmd="next">Next</button><button class="btn full" data-cmd="clip">Play / pause song</button><button class="btn ghost full" data-cmd="longer">Longer clip now / next hint</button><button class="btn ghost full" data-cmd="reveal">Reveal now</button><button class="btn ghost full" data-cmd="skip">Skip question</button><button class="btn ghost full" data-cmd="extra">One more question</button><button class="btn ghost full" data-cmd="endround">End this round</button><button class="btn ghost full" data-cmd="midnight">Midnight countdown</button><button class="btn ghost full" data-cmd="end" data-sure="1">End the game</button><button class="btn ghost full" data-cmd="lobby" data-sure="Leave this game and go back to the lobby?">Back to lobby</button></div></section></main>`;
  const net = connectPhone(code, 'remote', m => {
    if (m?.t !== 'secret' || m.k !== k) return;
    $('#rround').textContent = m.round ? `${m.round} · ${m.phase === 'q' ? 'playing' : m.phase}` : m.phase;
    $('#rq').textContent = m.qi >= 0 && m.of ? `Question ${m.qi + 1} of ${m.of}` : '';
    $('#rsecret').textContent = m.secret || '—';
  }, ok => ok && net.send({ t: 'rhello', pid: 'remote', k }));
  setInterval(() => net.send({ t: 'rhello', pid: 'remote', k }), 6000);
  $$('[data-cmd]').forEach(b => b.onclick = () => { if (b.dataset.sure && !confirm(b.dataset.sure === '1' ? 'End the game now and show the winner?' : b.dataset.sure)) return; net.send({ t: 'ctl', pid: 'remote', k, cmd: b.dataset.cmd }); if (navigator.vibrate) navigator.vibrate(20); });
}
