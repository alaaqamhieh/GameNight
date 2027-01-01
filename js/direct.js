// A direct link between each phone and the TV (WebRTC data channel), for steering only.
// The online service just introduces the two (one message each way), then moves travel straight over the Wi-Fi in a few
// milliseconds and cost nothing from the message allowance. If a phone can't get a direct link, everything still goes the usual way.
const ICE = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] };
const ok = () => typeof RTCPeerConnection === 'function';
// one message with every address in it, so the introduction stays at two messages
const gathered = pc => new Promise(r => { if (pc.iceGatheringState === 'complete') return r(); const t = setTimeout(r, 1500); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); r(); } }); });
const live = l => l?.dc?.readyState === 'open' && l.pc.connectionState === 'connected';
const put = (l, m) => { if (!live(l) || l.dc.bufferedAmount > 150000) return false; try { l.dc.send(typeof m === 'string' ? m : JSON.stringify(m)); return true; } catch { return false; } };
const read = (dc, fn) => { dc.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch { return; } if (m && typeof m === 'object') fn(m); }; };

export function directPhone(send, onMsg) {
  let l = null, tries = 0, n = 0, dead = false;
  const shut = () => { try { l?.pc.close(); } catch {} l = null; };
  const dial = async () => {
    if (dead || !ok() || live(l) || tries >= 6) return; tries++; shut();
    try {
      const pc = new RTCPeerConnection(ICE), dc = pc.createDataChannel('m'), me = l = { pc, dc, n: ++n }; read(dc, onMsg);
      await pc.setLocalDescription(await pc.createOffer()); await gathered(pc);
      if (l === me) send({ t: 'rtc', n: me.n, sdp: pc.localDescription.sdp });
    } catch { shut(); }
  };
  // look again now and then, so a phone that slept or changed Wi-Fi gets its link back
  const iv = setInterval(() => { if (live(l)) tries = 0; else if (document.visibilityState !== 'hidden') dial(); }, 12000);
  return { dial, get open() { return live(l); }, send: m => put(l, m),
    answer: async m => { if (!l || m.n !== l.n || l.pc.signalingState !== 'have-local-offer') return; try { await l.pc.setRemoteDescription({ type: 'answer', sdp: m.sdp }); } catch { shut(); } },
    close: () => { dead = true; clearInterval(iv); shut(); } };
}

export function directHost(onMsg) {
  const links = {};
  return {
    offer: async (pid, m, reply) => {
      if (!ok() || typeof m.sdp !== 'string' || m.sdp.length > 20000) return;
      try { links[pid]?.pc.close(); } catch {}
      try {
        const pc = new RTCPeerConnection(ICE), l = links[pid] = { pc, dc: null };
        pc.ondatachannel = e => { l.dc = e.channel; read(l.dc, x => onMsg({ ...x, pid })); }; // a link speaks only for its own phone
        await pc.setRemoteDescription({ type: 'offer', sdp: m.sdp }); await pc.setLocalDescription(await pc.createAnswer()); await gathered(pc);
        if (links[pid] === l) reply({ t: 'rtc', to: pid, n: m.n, sdp: pc.localDescription.sdp });
      } catch { delete links[pid]; }
    },
    has: pid => live(links[pid]), send: (pid, m) => put(links[pid], m), count: () => Object.values(links).filter(live).length,
    close: () => { for (const k in links) { try { links[k].pc.close(); } catch {} delete links[k]; } }
  };
}
