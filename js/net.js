// Live connection between the host screen and phones.
// Production: Supabase Realtime broadcast (no tables, nothing stored).
// ?local=1 : BroadcastChannel between tabs of one browser, for offline testing.
const SB_URL = 'https://wpnmmbrsenaroeyupkqn.supabase.co';
const SB_KEY = 'sb_publishable_Ta4v-UUBB-Qpz8dtCq6pGA_Eq9lBLtl';
export const LOCAL = new URLSearchParams(location.search).has('local');

let client = null;
function sb() {
  if (!client) client = window.supabase.createClient(SB_URL, SB_KEY, {
    realtime: { params: { eventsPerSecond: 40 } },
    auth: { persistSession: false, autoRefreshToken: false }
  });
  return client;
}

// onMsg(msg) for every message from others; onStatus(ok:boolean)
export function connect(code, onMsg, onStatus = () => {}, opts = {}) {
  const name = 'mr-' + code.toLowerCase();
  if (LOCAL) {
    const bc = new BroadcastChannel(name);
    bc.onmessage = e => onMsg(e.data);
    setTimeout(() => onStatus(true), 50);
    return { send: m => bc.postMessage(m), close: () => bc.close() };
  }
  const cl = opts.fresh ? window.supabase.createClient(SB_URL, SB_KEY, { realtime: { params: { eventsPerSecond: 20 } }, auth: { persistSession: false, autoRefreshToken: false, storageKey: 'b' + Math.random() } }) : sb();
  const ch = cl.channel(name, { config: { broadcast: { self: false, ack: false } } });
  ch.on('broadcast', { event: 'm' }, ({ payload }) => onMsg(payload));
  let ok = false;
  const queue = [];
  ch.subscribe(status => {
    ok = status === 'SUBSCRIBED';
    onStatus(ok);
    if (ok) while (queue.length) ch.send({ type: 'broadcast', event: 'm', payload: queue.shift() });
  });
  return {
    send(m) {
      if (ok) ch.send({ type: 'broadcast', event: 'm', payload: m });
      else if (queue.length < 20) queue.push(m);
    },
    close() { cl.removeChannel(ch); }
  };
}

// Fast lane for the real-time games: phones send controls to the TV only, without joining a channel,
// so a move reaches one screen instead of every phone (each delivery counts toward the message limit).
export function inputListen(code, onMsg) {
  const name = 'mr-in-' + code.toLowerCase();
  if (LOCAL) { const bc = new BroadcastChannel(name); bc.onmessage = e => onMsg(e.data); return () => bc.close(); }
  const ch = sb().channel(name, { config: { broadcast: { self: false, ack: false } } });
  ch.on('broadcast', { event: 'i' }, ({ payload }) => onMsg(payload));
  ch.subscribe();
  return () => sb().removeChannel(ch);
}
export function inputSender(code) {
  const name = 'mr-in-' + code.toLowerCase();
  if (LOCAL) { const bc = new BroadcastChannel(name); return m => bc.postMessage(m); }
  // once the channel is open, presses go over the live connection (fastest); until then, as a web request
  const ch = sb().channel(name, { config: { broadcast: { self: false, ack: false } } }); let open = false;
  try { ch.subscribe(st => { open = st === 'SUBSCRIBED'; }); } catch {}
  return m => { try { if (open) ch.send({ type: 'broadcast', event: 'i', payload: m }).catch(() => {}); else ch.httpSend('i', m).catch(() => {}); } catch {} };
}
