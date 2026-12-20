// Midnight Conquest in 3D: the map becomes a tabletop board with raised mountains, and every territory gets
// painted miniature soldiers (KayKit Knight, CC0) in its side's colour. three.js (MIT) draws it.
// The TV uses it; phones keep the flat map. If anything fails, the game keeps the flat map.
import { TERR, IDS, VIEW, MAP, mapSVG, reliefField } from './conquest-map.js';
import { svgImage } from './conquest-card.js';

let VX, VY, VW, VH, BW = 10, BH = 7, FS = 1; // board size in scene units and figure scale, set for the map when a board is made
const MTN = .42; // how high the tallest mountains rise
const lightDevice = typeof navigator === 'undefined' || /iPhone|iPad|iPod|Android|Mobile/i.test(navigator.userAgent) || matchMedia('(pointer: coarse)').matches;
export const can3d = () => { if (lightDevice || /[?&]flat\b/.test(location.search)) return false; try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } };

let THREE = null, knightGLB = null;
async function libs() {
  if (!THREE) THREE = await import('../vendor/three-bundle.js');
  if (!knightGLB) knightGLB = await new THREE.GLTFLoader().loadAsync('models/knight.glb');
  return THREE;
}
const figsFor = n => n < 1 ? 0 : n <= 2 ? 1 : n <= 6 ? 2 : 3;
const ease = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;

export async function createBoard3D(host) {
  const T = await libs();
  [VX, VY, VW, VH] = VIEW.split(' ').map(Number); BW = 10; BH = BW * VH / VW; FS = Math.min(1, Math.sqrt(971 / VW)); // smaller figures on a map with more ground
  const el = document.createElement('div'); el.className = 'b3d';
  const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.25;
  el.append(renderer.domElement);
  const labels = document.createElement('div'); labels.className = 'b3d-labels'; el.append(labels);
  host.append(el);

  const scene = new T.Scene();
  scene.background = new T.Color(0x07080b); scene.fog = new T.Fog(0x07080b, 14, 30);
  const camera = new T.PerspectiveCamera(38, 16 / 9, .1, 80);

  // lights: warm lamp over the table, cool fill from the sky
  scene.add(new T.HemisphereLight(0xfff0d8, 0x2a2018, 1.0));
  const sun = new T.DirectionalLight(0xffe2b0, 2.2); sun.position.set(-4, 9, 5); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 6, bottom: -6, near: 1, far: 30 }); sun.shadow.bias = -.0006;
  scene.add(sun);
  const rim = new T.DirectionalLight(0x8fb8ff, .55); rim.position.set(6, 4, -6); scene.add(rim);

  // table and wooden frame
  const wood = woodTexture(T);
  const table = new T.Mesh(new T.PlaneGeometry(60, 60), new T.MeshStandardMaterial({ color: 0x2a1c12, roughness: .9, map: wood.clone() }));
  table.material.map.repeat.set(8, 8); table.material.map.wrapS = table.material.map.wrapT = T.RepeatWrapping;
  table.rotation.x = -Math.PI / 2; table.position.y = -.42; table.receiveShadow = true; scene.add(table);
  const frameMat = new T.MeshStandardMaterial({ color: 0x5a3b22, roughness: .55, metalness: .05, map: wood });
  const fw = .38, fh = .34;
  [[0, -BH / 2 - fw / 2, BW + fw * 2, fw], [0, BH / 2 + fw / 2, BW + fw * 2, fw], [-BW / 2 - fw / 2, 0, fw, BH], [BW / 2 + fw / 2, 0, fw, BH]].forEach(([x, z, w, d]) => {
    const m = new T.Mesh(new T.BoxGeometry(w, fh, d), frameMat); m.position.set(x, -.08, z); m.castShadow = m.receiveShadow = true; scene.add(m);
  });
  const base = new T.Mesh(new T.BoxGeometry(BW + fw * 2, .3, BH + fw * 2), frameMat); base.position.y = -.3; base.receiveShadow = true; scene.add(base);

  // the board: map picture on a raised-relief surface
  const rel = reliefField();
  const segX = 220, segZ = Math.round(segX * BH / BW);
  const geo = new T.PlaneGeometry(BW, BH, segX, segZ); geo.rotateX(-Math.PI / 2);
  const boardTex = new T.CanvasTexture(document.createElement('canvas')); boardTex.colorSpace = T.SRGBColorSpace; boardTex.anisotropy = 8;
  const board = new T.Mesh(geo, new T.MeshStandardMaterial({ map: boardTex, emissive: 0xffffff, emissiveMap: boardTex, emissiveIntensity: .62, roughness: .85, metalness: 0 }));
  board.material.toneMapped = false;
  board.receiveShadow = true; scene.add(board);
  let heightAt = () => 0, land = null;

  // ---------- soldiers ----------
  const groups = {}; // territory id -> { g, figs: [], n, color }
  const mixers = new Set();
  const clips = Object.fromEntries(knightGLB.animations.map(a => [a.name, a]));
  const tint = {};
  function makeFig(color) {
    const fig = T.cloneSkinned(knightGLB.scene);
    const team = tint[color] ||= new T.MeshStandardMaterial({ color, roughness: .45, metalness: .25 });
    fig.traverse(o => {
      if (!o.isMesh) return; o.castShadow = true; o.frustumCulled = false;
      // cape and shield wear the side's colour; the rest keeps its painted look
      if (/Cape|Shield|Cylinder\.010|Plane\.004/i.test(o.name)) o.material = team;
      else { o.material = o.material.clone(); o.material.roughness = .55; o.material.color.lerp(new T.Color(color), .28); }
    });
    // a round painted base, like a tabletop miniature
    const baseM = new T.Mesh(new T.CylinderGeometry(.42, .46, .08, 24), team); baseM.position.y = .04; baseM.castShadow = baseM.receiveShadow = true; fig.add(baseM);
    fig.scale.setScalar(.12 * FS);
    const mixer = new T.AnimationMixer(fig); mixers.add(mixer);
    const idle = mixer.clipAction(clips.Idle); idle.time = Math.random() * clips.Idle.duration; idle.timeScale = .7 + Math.random() * .3; idle.play();
    fig.userData = { mixer, cur: idle };
    return fig;
  }
  function act(fig, name, { loop = false, fade = .2, once } = {}) {
    const { mixer, cur } = fig.userData, clip = clips[name]; if (!clip) return;
    const a = mixer.clipAction(clip); a.reset(); a.setLoop(loop ? T.LoopRepeat : T.LoopOnce, loop ? Infinity : 1); a.clampWhenFinished = !loop;
    a.timeScale = 1; if (cur && cur !== a) cur.crossFadeTo(a, fade, false); a.play(); fig.userData.cur = a;
    if (once) { const f = e => { if (e.action === a) { mixer.removeEventListener('finished', f); once(); } }; mixer.addEventListener('finished', f); }
  }
  const spot = id => { const [x, y] = TERR[id].real || TERR[id].at; return toWorld(x, y); };
  function toWorld(x, y) { const wx = (x - VX) / VW * BW - BW / 2, wz = (y - VY) / VH * BH - BH / 2; return new T.Vector3(wx, heightAt(wx, wz), wz); }
  // where each figure stands: a small arc behind the territory's army number
  const slot = (c, i, n) => { const k = i - (n - 1) / 2; return new T.Vector3(c.x + k * .11 * FS, 0, c.z - (.1 + Math.abs(k) * .03) * FS); };
  function placeGroup(id, own, n, color) {
    let G = groups[id];
    if (!G) { G = groups[id] = { g: new T.Group(), figs: [], n: -1, color: null }; scene.add(G.g); }
    const want = figsFor(n);
    if (G.color !== color) { G.figs.forEach(f => { G.g.remove(f); mixers.delete(f.userData.mixer); }); G.figs = []; G.color = color; }
    while (G.figs.length > want) { const f = G.figs.pop(); G.g.remove(f); mixers.delete(f.userData.mixer); }
    while (G.figs.length < want) { const f = makeFig(color); G.figs.push(f); G.g.add(f); }
    const c = spot(id);
    G.figs.forEach((f, i) => { const p = slot(c, i, G.figs.length); p.y = heightAt(p.x, p.z); f.position.copy(p); f.rotation.y = f.userData.rot ??= Math.PI * .1 + (Math.random() - .5) * .6; });
    G.n = n;
  }

  // army numbers as crisp labels that follow the board
  const tags = {};
  function tag(id, n, color, cap) {
    let t = tags[id]; if (!t) { t = tags[id] = document.createElement('div'); t.className = 'b3d-tag'; labels.append(t); }
    t.textContent = n; t.style.setProperty('--fc', color); t.classList.toggle('cap', !!cap); t.dataset.id = id;
  }

  // ---------- capital castles ----------
  // a small stone castle beside each capital; its roofs and flag wear the side's colour, and it crumbles when taken
  const stoneM = new T.MeshStandardMaterial({ color: 0xc9bea8, roughness: .88 }), darkM = new T.MeshStandardMaterial({ color: 0x3b2a1c, roughness: .8 });
  const castles = {}, flags = new Set();
  function makeCastle(color) {
    const g = new T.Group(), team = tint[color] ||= new T.MeshStandardMaterial({ color, roughness: .45, metalness: .25 });
    const flagM = new T.MeshStandardMaterial({ color, roughness: .6, side: T.DoubleSide });
    const add = (geo, mat, x, y, z) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
    add(new T.BoxGeometry(.46, .5, .46), stoneM, 0, .25, 0); // keep
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, r = .21; if (i % 3 === 1) continue; add(new T.BoxGeometry(.08, .08, .08), stoneM, Math.cos(a) * r * 1.05, .54, Math.sin(a) * r * 1.05); }
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { add(new T.CylinderGeometry(.1, .115, .62, 12), stoneM, sx * .34, .31, sz * .34); add(new T.ConeGeometry(.145, .26, 12), team, sx * .34, .75, sz * .34); }
    add(new T.BoxGeometry(.68, .28, .07), stoneM, 0, .14, .34); add(new T.BoxGeometry(.68, .28, .07), stoneM, 0, .14, -.34);
    add(new T.BoxGeometry(.07, .28, .68), stoneM, .34, .14, 0); add(new T.BoxGeometry(.07, .28, .68), stoneM, -.34, .14, 0);
    add(new T.BoxGeometry(.15, .19, .03), darkM, 0, .095, .38); // gate
    add(new T.CylinderGeometry(.012, .012, .42, 6), darkM, 0, .7, 0);
    const flag = add(new T.PlaneGeometry(.22, .13), flagM, .11, .83, 0); flag.geometry.translate(0, 0, 0); flags.add(flag);
    g.scale.setScalar(.3 * FS); g.rotation.y = -.25;
    return g;
  }
  function castleAt(id) { const c = spot(id), p = new T.Vector3(c.x + .2 * FS, 0, c.z - .17 * FS); p.y = heightAt(p.x, p.z) - .01; return p; }
  function crumble(id) {
    const K = castles[id]; if (!K || K.dying) return; K.dying = true;
    const parts = K.g.children.slice(), t0 = performance.now();
    parts.forEach(m => { m.userData.v = new T.Vector3((Math.random() - .5) * 1.6, .6 + Math.random() * 1.4, (Math.random() - .5) * 1.6); m.userData.w = new T.Vector3(Math.random() * 6, Math.random() * 6, Math.random() * 6); flags.delete(m); });
    // a puff of dust
    const N = 60, pos = new Float32Array(N * 3), vel = [];
    for (let i = 0; i < N; i++) { vel.push(new T.Vector3((Math.random() - .5) * .9, Math.random() * .5, (Math.random() - .5) * .9)); }
    const dg = new T.BufferGeometry(); dg.setAttribute('position', new T.BufferAttribute(pos, 3));
    const dust = new T.Points(dg, new T.PointsMaterial({ color: 0xb8ab94, size: .07, map: dot(), transparent: true, depthWrite: false, opacity: .8 }));
    dust.position.copy(K.g.position).add(new T.Vector3(0, .05, 0)); scene.add(dust);
    const f = (dt, now) => {
      const k = (now - t0) / 1900;
      parts.forEach(m => { const u = m.userData; u.v.y -= 4.5 * dt; m.position.addScaledVector(u.v, dt); if (m.position.y < .02) { m.position.y = .02; u.v.multiplyScalar(.4); } m.rotation.x += u.w.x * dt; m.rotation.z += u.w.z * dt; });
      for (let i = 0; i < N; i++) { pos[i * 3] = vel[i].x * k * .5; pos[i * 3 + 1] = vel[i].y * k * .4; pos[i * 3 + 2] = vel[i].z * k * .5; }
      dg.attributes.position.needsUpdate = true; dust.material.opacity = .8 * (1 - k); K.g.scale.setScalar(.3 * FS * (1 - Math.max(0, k - .55) / .45));
      if (k >= 1) { battlers.delete(f); scene.remove(K.g); scene.remove(dust); if (castles[id] === K) delete castles[id]; }
    };
    battlers.add(f);
  }
  function placeCastles(st) {
    const want = st.castles && st.caps ? st.caps : {};
    for (const id in castles) if (!want[id]) crumble(id);
    for (const id in want) {
      const K = castles[id];
      if (K && !K.dying && K.col === want[id]) { K.g.position.copy(castleAt(id)); continue; }
      if (K && !K.dying) { scene.remove(K.g); }
      const g = makeCastle(want[id]); g.position.copy(castleAt(id)); scene.add(g); castles[id] = { g, col: want[id] };
    }
  }
  let dotTex = null;
  function dot() { if (dotTex) return dotTex; const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.5, 'rgba(255,255,255,.6)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); return dotTex = new T.CanvasTexture(c); }

  // ---------- the hero ----------
  // a tall golden knight who leads one attack per side per game
  const goldM = new T.MeshStandardMaterial({ color: 0xf2c14e, roughness: .28, metalness: .85, emissive: 0x3a2400 });
  function makeHero(color) {
    const fig = makeFig(color);
    fig.traverse(o => { if (o.isMesh && !/Cape|Shield|Cylinder\.010|Plane\.004/i.test(o.name) && o.geometry?.type !== 'CylinderGeometry') o.material = goldM; });
    fig.scale.setScalar(.17 * FS);
    const glow = new T.PointLight(0xffd27a, 1.4, 1.2 * FS); glow.position.y = 3; fig.add(glow);
    return fig;
  }

  // ---------- weather ----------
  // drifting snow or blowing sand over the region that the round's event falls on
  let wx = null, wxKey = '';
  function setWeather(w) {
    const key = w ? w.kind + w.realm : ''; if (key === wxKey) return; wxKey = key;
    if (wx) { scene.remove(wx.pts); wx.pts.geometry.dispose(); wx = null; }
    if (!w || (w.kind !== 'snow' && w.kind !== 'sand')) return;
    const ids = IDS.filter(id => TERR[id].realm === w.realm); if (!ids.length) return;
    const snow = w.kind === 'snow', per = snow ? 70 : 110, N = Math.min(1600, ids.length * per), R = .5 * Math.max(.7, FS);
    const pos = new Float32Array(N * 3), home = [];
    for (let i = 0; i < N; i++) {
      const c = spot(ids[i % ids.length]), a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * R;
      home.push({ x: c.x + Math.cos(a) * r, z: c.z + Math.sin(a) * r, y: snow ? Math.random() * 1.1 : .03 + Math.random() * .3, s: .6 + Math.random() * .8, ph: Math.random() * 6.3, run: Math.random() * 2 * R });
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3));
    const pts = new T.Points(g, new T.PointsMaterial({ color: snow ? 0xffffff : 0xe2b878, size: snow ? .1 : .07, map: dot(), transparent: true, depthWrite: false, opacity: snow ? .95 : .8 }));
    pts.frustumCulled = false; scene.add(pts); wx = { pts, home, snow, R, pos };
  }
  function weatherTick(dt, now) {
    if (!wx) return; const { home, snow, R, pos } = wx, t = now / 1000;
    for (let i = 0; i < home.length; i++) {
      const h = home[i];
      if (snow) { h.y -= dt * .22 * h.s; if (h.y < 0) h.y = 1.1; pos[i * 3] = h.x + Math.sin(t * .8 + h.ph) * .05; pos[i * 3 + 1] = heightAt(h.x, h.z) + h.y; pos[i * 3 + 2] = h.z + Math.cos(t * .6 + h.ph) * .04; }
      else { h.run = (h.run + dt * 1.1 * h.s) % (2 * R); const x = h.x - R + h.run; pos[i * 3] = x; pos[i * 3 + 1] = heightAt(x, h.z) + h.y + Math.sin(t * 3 + h.ph) * .03; pos[i * 3 + 2] = h.z + Math.sin(t * 1.3 + h.ph) * .06; }
    }
    wx.pts.geometry.attributes.position.needsUpdate = true;
  }

  // ---------- board picture ----------
  let lastKey = '';
  async function paint(st) {
    const key = JSON.stringify([st.own, st.look, st.held, st.hot, st.arrow, st.focus, st.legend]);
    if (key === lastKey) return; lastKey = key;
    const svg = mapSVG({ own: st.own, arm: {}, color: st.color, names: true, figs: false, look: st.look, bare: true, hot: st.hot, arrow: st.arrow, focus: st.focus, legend: st.legend !== false });
    const im = await svgImage(svg, true);
    const cv = boardTex.image.width ? boardTex.image : document.createElement('canvas');
    const W = 2048, H = Math.round(W * VH / VW); cv.width = W; cv.height = H;
    const g = cv.getContext('2d'); g.drawImage(im, 0, 0, W, H);
    if (!land) buildRelief(g, W, H);
    boardTex.image = cv; boardTex.needsUpdate = true;
  }
  // mountains rise only on land: the sea's dark blue stays flat
  function buildRelief(g, W, H) {
    const px = g.getImageData(0, 0, W, H).data, sx = W / segX, sz = H / segZ;
    land = (x, y) => { const i = (Math.min(H - 1, Math.max(0, y | 0)) * W + Math.min(W - 1, Math.max(0, x | 0))) * 4, r = px[i], gg = px[i + 1], b = px[i + 2]; return !(b > r + 8 && b >= gg - 4 && r < 60); };
    const pos = geo.attributes.position, hAt = (u, v) => { if (!rel) return 0; const x = Math.min(rel.W - 1, Math.max(0, u * rel.W | 0)), y = Math.min(rel.H - 1, Math.max(0, v * rel.H | 0)); return rel.hgt[y * rel.W + x]; };
    let max = 0; for (let i = 0; i < rel?.hgt.length; i++) max = Math.max(max, rel.hgt[i]);
    const H2 = new Float32Array((segX + 1) * (segZ + 1));
    for (let j = 0; j <= segZ; j++) for (let i = 0; i <= segX; i++) {
      const u = i / segX, v = j / segZ, k = j * (segX + 1) + i;
      // soften the coast: land height fades in over a few pixels
      let l = 0; for (const [dx, dy] of [[0, 0], [3, 0], [-3, 0], [0, 3], [0, -3]]) l += land(u * W + dx, v * H + dy) ? .2 : 0;
      H2[k] = (max ? hAt(u, v) / max : 0) * MTN * l + (l > 0 ? .02 : -.01);
      pos.setY(k, H2[k]);
    }
    pos.needsUpdate = true; geo.computeVertexNormals();
    heightAt = (wx, wz) => { const u = (wx + BW / 2) / BW, v = (wz + BH / 2) / BH, i = Math.round(u * segX), j = Math.round(v * segZ); return H2[Math.min(segZ, Math.max(0, j)) * (segX + 1) + Math.min(segX, Math.max(0, i))] || 0; };
  }

  // ---------- camera ----------
  const camState = { pos: new T.Vector3(0, 9.2, 7.6), look: new T.Vector3(0, 0, .35) };
  const camGoal = { pos: camState.pos.clone(), look: camState.look.clone(), t0: 0, d: 1, from: null };
  // the whole table in view, whatever the shape of the screen and of the map
  let frozen = false, ins = { l: 0, r: 0, t: 0, b: 0 };
  const cur = () => frozen ? { l: 0, r: 0, t: 0, b: 0 } : ins;
  function view() { const w = el.clientWidth || 1, h = el.clientHeight || 1, i = cur(); if (i.l || i.r || i.t || i.b) camera.setViewOffset(w, h, (i.r - i.l) / 2, (i.b - i.t) / 2, w, h); else camera.clearViewOffset(); camera.updateProjectionMatrix(); }
  const wide = () => {
    const i = cur(), W0 = el.clientWidth || 1, H0 = Math.max(1, el.clientHeight), aw = Math.max(200, W0 - i.l - i.r), ah = Math.max(150, H0 - i.t - i.b);
    const tv = Math.tan(19 * Math.PI / 180) * ah / H0, th = Math.tan(19 * Math.PI / 180) * aw / H0, el50 = 64 * Math.PI / 180;
    const d = Math.max((BW / 2 + .45) / th, (BH / 2 + .45) * Math.sin(el50) / tv + (BH / 2) * Math.cos(el50)) * 1.04;
    return { pos: new T.Vector3(0, d * Math.sin(el50), d * Math.cos(el50) + .2), look: new T.Vector3(0, 0, .2) };
  };
  function glide(to, ms = 1300) { camGoal.from = { pos: camState.pos.clone(), look: camState.look.clone() }; camGoal.pos = to.pos; camGoal.look = to.look; camGoal.t0 = performance.now(); camGoal.d = ms; }
  function focusOn(ids, close = 1) {
    if (!ids || !ids.length) return glide(wide());
    const c = new T.Vector3(); ids.forEach(id => c.add(spot(id))); c.divideScalar(ids.length);
    let span = 0; ids.forEach(id => span = Math.max(span, spot(id).distanceTo(c)));
    const d = Math.max(2.6, span * 3.2) * close;
    glide({ pos: new T.Vector3(c.x, c.y + d * .9, c.z + d * .85), look: c.clone() });
  }

  // ---------- loop ----------
  let raf = 0, last = performance.now(), alive = true, frame = 0;
  const v = new T.Vector3();
  function resize() { const w = el.clientWidth || 1, h = el.clientHeight || 1; renderer.setSize(w, h, false); camera.aspect = w / h; view(); }
  const ro = new ResizeObserver(resize); ro.observe(el);
  function tick(now) {
    if (!alive) return; raf = requestAnimationFrame(tick);
    const dt = Math.min(.05, (now - last) / 1000); last = now; frame++;
    if (camGoal.from) { const k = Math.min(1, (now - camGoal.t0) / camGoal.d), e = ease(k); camState.pos.lerpVectors(camGoal.from.pos, camGoal.pos, e); camState.look.lerpVectors(camGoal.from.look, camGoal.look, e); if (k >= 1) camGoal.from = null; }
    // a slow breathing drift keeps the table alive
    const sway = Math.sin(now / 4200) * .06;
    camera.position.set(camState.pos.x + sway, camState.pos.y, camState.pos.z); camera.lookAt(camState.look);
    for (const m of mixers) m.update(dt);
    for (const b of battlers) b(dt, now);
    for (const f of flags) f.rotation.y = Math.sin(now / 260 + f.id) * .35;
    weatherTick(dt, now);
    renderer.render(scene, camera);
    // labels
    if (frame % 2 === 0) { const w = el.clientWidth, h = el.clientHeight; for (const id in tags) { const t = tags[id], [x, y] = TERR[id].at; v.copy(toWorld(x, y)); v.z += .1; v.y += .03; v.project(camera); const vis = v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1; t.style.transform = `translate(${(v.x * .5 + .5) * w}px,${(-v.y * .5 + .5) * h}px) translate(-50%,-50%)`; t.style.opacity = vis ? '' : 0; } }
  }
  const battlers = new Set();
  resize(); raf = requestAnimationFrame(tick);

  // ---------- public ----------
  let state = null, pendingSt = null;
  function placeAll(st) {
    for (const id of IDS) {
      const n = st.arm[id] || 0, col = st.color(st.own[id]);
      placeGroup(id, st.own[id], st.fog ? 1 : n, col); tag(id, st.fog ? '?' : n, col, st.caps?.[id]);
    }
    placeCastles(st); setWeather(st.weather);
  }
  async function apply(st) { state = st; const first = !land; placeAll(st); await paint(st); if (first) placeAll(st); }
  function update(st) { if (frozen) { pendingSt = st; return; } return apply(st); }
  // a battle on the table: the camera drops to the border, the attackers march over, both sides fight,
  // the losers fall, the winners cheer, then the camera pulls back and the board catches up
  function battle(L, st) {
    apply(st); frozen = true; pendingSt = null; touring = 0; cap.classList.remove('on'); view();
    el.classList.add('full'); labels.classList.add('dim');
    const A = groups[L.from], D = groups[L.to];
    const att = A ? A.figs.slice(0, Math.max(1, Math.min(3, A.figs.length))) : [], def = D ? D.figs.slice() : [];
    let hero = null;
    if (L.hero && A) { hero = makeHero(A.color); const p = spot(L.from); p.y = heightAt(p.x, p.z); hero.position.copy(p); hero.userData.hero = true; scene.add(hero); att.unshift(hero); }
    const pa = spot(L.from), pd = spot(L.to), dir = new T.Vector3().subVectors(pd, pa).setY(0).normalize();
    const mid = new T.Vector3().lerpVectors(pa, pd, .55), side = new T.Vector3(-dir.z, 0, dir.x);
    const dist = Math.max(2.1 * FS, pa.distanceTo(pd) * 1.8);
    // the camera stays on the near (south) side of the fight, so north is still up and names read the right way
    const sideS = side.z < 0 ? side.clone().negate() : side.clone();
    const away = new T.Vector3().addScaledVector(sideS, .55).add(new T.Vector3(0, 0, .85)).normalize();
    const camAt = { pos: mid.clone().addScaledVector(away, dist * .95).add(new T.Vector3(0, dist * .72, 0)), look: mid.clone().add(new T.Vector3(0, .05, 0)) };
    const face = Math.atan2(dir.x, dir.z);
    att.forEach(f => f.rotation.y = face); def.forEach(f => f.rotation.y = face + Math.PI);
    const start = att.map(f => f.position.clone());
    const goal = att.map((f, i) => { const q = pd.clone().addScaledVector(dir, -.2 * FS).addScaledVector(side, (i - (att.length - 1) / 2) * .09 * FS); q.y = heightAt(q.x, q.z); return q; });
    let march = null;
    const later = (ms, f) => setTimeout(f, ms);
    return {
      dive: ms => glide(camAt, ms),
      march: ms => {
        att.forEach(f => act(f, 'Running_A', { loop: true }));
        const t0 = performance.now();
        march = (dt, now) => {
          const k = Math.min(1, (now - t0) / ms);
          att.forEach((f, i) => { f.position.lerpVectors(start[i], goal[i], ease(k)); f.position.y = heightAt(f.position.x, f.position.z); });
          if (k >= 1) { battlers.delete(march); att.forEach(f => act(f, 'Idle', { loop: true })); }
        };
        battlers.add(march);
        // the camera follows the column in
        glide({ pos: camAt.pos.clone().addScaledVector(away, -dist * .18).add(new T.Vector3(0, -dist * .16, 0)), look: pd.clone().add(new T.Vector3(0, .05, 0)) }, ms + 400);
      },
      clash: () => {
        const swing = () => { att.forEach((f, i) => later(i * 140, () => act(f, '1H_Melee_Attack_Chop', { once: () => act(f, 'Idle', { loop: true }) }))); def.forEach((f, i) => later(90 + i * 120, () => act(f, 'Block', { once: () => act(f, 'Idle', { loop: true }) }))); };
        swing(); later(650, swing);
      },
      fall: () => {
        const nA = att.length, nD = def.length;
        const fa = L.al >= (L.an ?? 0) ? nA : Math.min(nA - 1, Math.round(L.al / Math.max(1, L.an ?? 1) * nA));
        const fd = L.won ? nD : Math.min(nD - 1, Math.round(L.dl / Math.max(1, L.dn ?? 1) * nD));
        const drop = (list, n) => list.filter(f => !f.userData.hero).slice(-n).forEach((f, i) => later(i * 170, () => { f.userData.down = true; act(f, 'Hit_A', { once: () => act(f, 'Death_A') }); }));
        if (fa > 0) drop(att, fa); if (fd > 0) drop(def, fd);
      },
      result: () => { if (L.won && castles[L.to]) later(350, () => crumble(L.to)); const win = (L.won ? att : def).filter(f => !f.userData.down); win.forEach((f, i) => later(250 + i * 110, () => act(f, 'Cheer', { once: () => act(f, 'Idle', { loop: true }) }))); },
      pull: ms => glide(wide(), ms),
      end: () => {
        battlers.delete(march);
        if (hero) { scene.remove(hero); mixers.delete(hero.userData.mixer); hero = null; }
        el.classList.remove('full'); labels.classList.remove('dim');
        // fresh figures for the two territories, then catch up with whatever happened meanwhile
        for (const id of [L.from, L.to]) { const G = groups[id]; if (G) G.color = null; }
        frozen = false; view(); const next = pendingSt || state; pendingSt = null; apply(next);
        glide(wide(), 900);
      }
    };
  }
  let touring = 0;
  const cap = document.createElement('div'); cap.className = 'b3d-cap'; el.append(cap);
  function tour(ids, caption) {
    if (frozen || !ids?.length) return 0;
    const pts = ids.map(spot).sort((a, b) => a.x - b.x), n = Math.min(4, Math.max(1, Math.ceil(pts.length / 3)));
    const stops = Array.from({ length: n }, (_, i) => { const ch = pts.slice(Math.floor(i * pts.length / n), Math.floor((i + 1) * pts.length / n)), c = new T.Vector3(); ch.forEach(p => c.add(p)); return c.divideScalar(ch.length); });
    const leg = 1600, d = 3.9 * Math.max(.75, FS), ms = n * leg + 700;
    touring = performance.now() + ms;
    stops.forEach((c, i) => setTimeout(() => { if (!frozen) glide({ pos: new T.Vector3(c.x - .6 + i * .2, c.y + d * .75, c.z + d * .9), look: c.clone() }, i ? leg : 1100); }, i * leg));
    setTimeout(() => { touring = 0; cap.classList.remove('on'); if (!frozen) glide(wide(), 1200); }, ms);
    cap.innerHTML = caption || ''; cap.classList.toggle('on', !!caption);
    return ms + 1200;
  }
  function dispose() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); renderer.dispose(); el.remove(); }
  glide(wide(), 10);
  return { mapKey: MAP?.key, el, update, focusOn: ids => { if (!frozen && performance.now() > touring) focusOn(ids); }, battle, tour, setInsets(n) { const k = JSON.stringify(n); if (k === JSON.stringify(ins)) return; ins = n; view(); if (!frozen && performance.now() > touring && !camGoal.from) glide(wide(), 500); }, dispose, resize, attach(parent) { if (el.parentNode !== parent) parent.append(el); resize(); } };
}

// a simple procedural wood grain for the table and frame
function woodTexture(T) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d');
  g.fillStyle = '#6b4528'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 140; i++) { const y = Math.random() * 512, a = Math.random() * .25; g.strokeStyle = `rgba(${Math.random() < .5 ? '40,24,12' : '150,104,62'},${a})`; g.lineWidth = 1 + Math.random() * 3; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + Math.sin(x / 60 + i) * 4); g.stroke(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}
