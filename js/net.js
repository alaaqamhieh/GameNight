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
    close() { cl.removeChannel(ch); }, client: cl
  };
}

// The live service allows this many messages a second for the whole room (100 on Supabase's free plan, 2500 on Pro),
// and every copy it delivers counts. With 25 phones one screen update is 26 messages, so nothing a phone says may be
// copied to the other phones, and the TV spaces its updates out as the room grows.
// PLAN is the game's one connection setting. Set it to 'pro' only after the Supabase project is really on the Pro plan
// (going over the allowance drops phones), then put it live. Phones follow the TV.
export const PLAN = 'free';
export let CAP = PLAN === 'pro' ? 2500 : 100;
export const setPro = on => { CAP = on ? 2500 : 100; };
// shortest time between two TV updates for n phones: about half the allowance, the rest is for the phones
export const pushGap = n => Math.min(900, Math.round((n + 1) * 1000 / (CAP * .5)));

// Phones with a direct link to the TV cost nothing. The k phones without one share about half the allowance for steering and
// for the picture of the game. Gaps in ms; pic 0 means there are too many of them for a picture, so all of it goes to steering.
export const slowShare = k => { const per = CAP * .52 / (2 * Math.max(1, k)), pic = per >= 3.7, gap = x => Math.max(70, Math.round(1000 / x)); return { steer: gap(pic ? per * .55 : per), pic: pic ? gap(per * .45) : 0 }; };

// Lanes: each phone talks to the TV on one of 40 side channels, and the TV answers that phone alone the same way.
// Only the TV and that phone (rarely one more) are on a lane, so a message costs 2, not one per player.
const LANES = 40;
const laneOf = pid => { let h = 7; for (const c of String(pid)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % LANES; };
const laneName = (code, i) => `mr-ln-${code.toLowerCase()}-${i}`;
// TV side: hears every lane. to(pid, msg) reaches one phone; close() leaves them all.
export function hostLanes(code, onMsg) {
  const lanes = Array.from({ length: LANES }, (_, i) => {
    const name = laneName(code, i);
    if (LOCAL) { const bc = new BroadcastChannel(name); bc.onmessage = e => { if (!e.data?.down) onMsg(e.data); }; return { send: m => bc.postMessage(m), close: () => bc.close() }; }
    const ch = sb().channel(name, { config: { broadcast: { self: false, ack: false } } });
    ch.on('broadcast', { event: 'u' }, ({ payload }) => onMsg(payload)); ch.subscribe();
    return { send: m => ch.send({ type: 'broadcast', event: 'd', payload: m }), close: () => sb().removeChannel(ch) };
  });
  return { to: (pid, m) => { try { lanes[laneOf(pid)].send(LOCAL ? { ...m, down: 1 } : m); } catch {} }, close: () => lanes.forEach(l => l.close()) };
}
// Phone side: listens to the room and to its own lane, speaks only on its lane.
export function connectPhone(code, pid, onMsg, onStatus = () => {}, opts = {}) {
  let up = false, laneUp = false, q = [];
  const both = () => onStatus(up && laneUp);
  const room = connect(code, onMsg, ok => { up = ok; both(); }, opts);
  const name = laneName(code, laneOf(pid));
  if (LOCAL) {
    const bc = new BroadcastChannel(name); bc.onmessage = e => { if (e.data?.down) onMsg(e.data); }; laneUp = true;
    return { send: m => bc.postMessage(m), close: () => { room.close(); bc.close(); } };
  }
  const cl = room.client, ch = cl.channel(name, { config: { broadcast: { self: false, ack: false } } });
  ch.on('broadcast', { event: 'd' }, ({ payload }) => onMsg(payload));
  const raw = m => ch.send({ type: 'broadcast', event: 'u', payload: m });
  ch.subscribe(st => { laneUp = st === 'SUBSCRIBED'; if (laneUp) { q.forEach(raw); q = []; } both(); });
  // steering ('in', 'gp') is worthless once late, so only real actions wait for a dropped connection
  return { send: m => { if (laneUp) raw(m); else if (m.t !== 'in' && m.t !== 'gp' && m.t !== 'hi' && q.length < 20) q.push(m); }, close: () => { room.close(); cl.removeChannel(ch); } };
}
