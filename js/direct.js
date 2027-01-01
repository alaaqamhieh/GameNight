// A direct link between each phone and the TV (WebRTC data channel), for steering only.
// The online service just introduces the two (one message each way), then moves travel straight over the Wi-Fi in a few
// milliseconds and cost nothing from the message allowance. If a phone can't get a direct link, everything still goes the usual way.
// Each link has two lines: 'm' delivers everything in order, 'f' is for steering and positions, where a lost message is
// simply skipped (the next one replaces it) instead of holding up everything behind it.
const ICE = { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }] };
// ?nolink=1 : pretend this phone can't get a direct link, to test the other way
const NOLINK = new URLSearchParams(location.search).has('nolink');
const ok = () => typeof RTCPeerConnection === 'function' && !NOLINK;
// one message with every address in it, so the introduction stays at two messages
const gathered = pc => new Promise(r => { if (pc.iceGatheringState === 'complete') return r(); const t = setTimeout(r, 1500); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); r(); } }); });
const live = l => l?.dc?.readyState === 'open' && !['disconnected', 'failed', 'closed'].includes(l.pc.connectionState || l.pc.iceConnectionState);
const put = (l, m, quick) => {
  if (!live(l)) return false; const q = quick && l.fc?.readyState === 'open', c = q ? l.fc : l.dc;
  if (q && c.bufferedAmount > 20000) return true; // a busy link skips this one, the next is on its way
  if (c.bufferedAmount > 150000) return false; try { c.send(typeof m === 'string' ? m : JSON.stringify(m)); return true; } catch { return false; } };
const read = (dc, fn) => { dc.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch { return; } if (m && typeof m === 'object') fn(m); }; };

export function directPhone(send, onMsg) {
  let l = null, tries = 0, n = 0, dead = false, at = 0;
  const shut = () => { try { l?.pc.close(); } catch {} l = null; };
  const dial = async () => {
    if (dead || !ok() || live(l)) return; tries++; at = Date.now(); shut();
    try {
      const pc = new RTCPeerConnection(ICE), dc = pc.createDataChannel('m'), fc = pc.createDataChannel('f', { ordered: false, maxRetransmits: 0 }), me = l = { pc, dc, fc, n: ++n }; read(dc, onMsg); read(fc, onMsg);
      await pc.setLocalDescription(await pc.createOffer()); await gathered(pc);
      if (l === me) send({ t: 'rtc', n: me.n, sdp: pc.localDescription.sdp });
    } catch { shut(); }
  };
  // look again now and then, so a phone that slept or changed Wi-Fi gets its link back
  // (often at first, then every half minute: it never gives up, because someone may join the Wi-Fi halfway through the night)
  const iv = setInterval(() => { if (live(l)) tries = 0; else if (document.visibilityState !== 'hidden' && Date.now() - at > (tries < 6 ? 9000 : 30000)) dial(); }, 2000);
  // right away when the phone wakes up, gets back online, or a steering game starts
  const kick = () => { if (!live(l) && document.visibilityState !== 'hidden' && Date.now() - at > 4000) { tries = 0; dial(); } };
  document.addEventListener('visibilitychange', kick); addEventListener('online', kick);
  return { dial, kick, get open() { return live(l); }, send: (m, quick) => put(l, m, quick),
    answer: async m => { if (!l || m.n !== l.n || l.pc.signalingState !== 'have-local-offer') return; try { await l.pc.setRemoteDescription({ type: 'answer', sdp: m.sdp }); } catch { shut(); } },
    close: () => { dead = true; clearInterval(iv); document.removeEventListener('visibilitychange', kick); removeEventListener('online', kick); shut(); } };
}

export function directHost(onMsg) {
  const links = {};
  return {
    offer: async (pid, m, reply) => {
      if (!ok() || typeof m.sdp !== 'string' || m.sdp.length > 20000) return;
      try { links[pid]?.pc.close(); } catch {}
      try {
        const pc = new RTCPeerConnection(ICE), l = links[pid] = { pc, dc: null };
        pc.ondatachannel = e => { l[e.channel.label === 'f' ? 'fc' : 'dc'] = e.channel; read(e.channel, x => onMsg({ ...x, pid })); }; // a link speaks only for its own phone
        await pc.setRemoteDescription({ type: 'offer', sdp: m.sdp }); await pc.setLocalDescription(await pc.createAnswer()); await gathered(pc);
        if (links[pid] === l) reply({ t: 'rtc', to: pid, n: m.n, sdp: pc.localDescription.sdp });
      } catch { delete links[pid]; }
    },
    has: pid => live(links[pid]), send: (pid, m, quick) => put(links[pid], m, quick), count: () => Object.values(links).filter(live).length,
    close: () => { for (const k in links) { try { links[k].pc.close(); } catch {} delete links[k]; } }
  };
}
