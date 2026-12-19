// Midnight Conquest in 3D: the map becomes a tabletop board with raised mountains, and every territory gets
// painted miniature soldiers (KayKit Knight, CC0) in its side's colour. three.js (MIT) draws it.
// The TV uses it; phones keep the flat map. If anything fails, the game keeps the flat map.
import { TERR, IDS, VIEW, mapSVG, reliefField } from './conquest-map.js';
import { svgImage } from './conquest-card.js';

const [VX, VY, VW, VH] = VIEW.split(' ').map(Number);
const BW = 10, BH = BW * VH / VW; // board size in scene units
const MTN = .32; // how high the tallest mountains rise
const lightDevice = /iPhone|iPad|iPod|Android|Mobile/i.test(navigator.userAgent) || matchMedia('(pointer: coarse)').matches;
export const can3d = () => { if (lightDevice) return false; try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } };

let THREE = null, knightGLB = null;
async function libs() {
  if (!THREE) THREE = await import('../vendor/three-bundle.js');
  if (!knightGLB) knightGLB = await new THREE.GLTFLoader().loadAsync('models/knight.glb');
  return THREE;
}
const figsFor = n => n < 1 ? 0 : n <= 2 ? 1 : n <= 5 ? 2 : n <= 9 ? 3 : 4;
const ease = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;

export async function createBoard3D(host) {
  const T = await libs();
  const el = document.createElement('div'); el.className = 'b3d';
  const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  el.append(renderer.domElement);
  const labels = document.createElement('div'); labels.className = 'b3d-labels'; el.append(labels);
  host.append(el);

  const scene = new T.Scene();
  scene.background = new T.Color(0x07080b); scene.fog = new T.Fog(0x07080b, 14, 30);
  const camera = new T.PerspectiveCamera(38, 16 / 9, .1, 80);

  // lights: warm lamp over the table, cool fill from the sky
  scene.add(new T.HemisphereLight(0xfff0d8, 0x1a140c, .75));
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
  const board = new T.Mesh(geo, new T.MeshStandardMaterial({ map: boardTex, roughness: .78, metalness: 0 }));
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
      else { o.material = o.material.clone(); o.material.roughness = .55; }
    });
    // a round painted base, like a tabletop miniature
    const baseM = new T.Mesh(new T.CylinderGeometry(.42, .46, .08, 24), team); baseM.position.y = .04; baseM.castShadow = baseM.receiveShadow = true; fig.add(baseM);
    fig.scale.setScalar(.2);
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
  const slot = (c, i, n) => { const a = (i - (n - 1) / 2) * .9; return new T.Vector3(c.x + Math.sin(a) * .18 + (i - (n - 1) / 2) * .05, 0, c.z - .06 + Math.cos(a) * .05); };
  function placeGroup(id, own, n, color) {
    let G = groups[id];
    if (!G) { G = groups[id] = { g: new T.Group(), figs: [], n: -1, color: null }; scene.add(G.g); }
    const want = figsFor(n);
    if (G.color !== color) { G.figs.forEach(f => { G.g.remove(f); mixers.delete(f.userData.mixer); }); G.figs = []; G.color = color; }
    while (G.figs.length > want) { const f = G.figs.pop(); G.g.remove(f); mixers.delete(f.userData.mixer); }
    while (G.figs.length < want) { const f = makeFig(color); G.figs.push(f); G.g.add(f); }
    const c = spot(id);
    G.figs.forEach((f, i) => { const p = slot(c, i, G.figs.length); p.y = heightAt(p.x, p.z); f.position.copy(p); f.rotation.y = Math.PI + (Math.random() - .5) * .5; });
    G.n = n;
  }

  // army numbers as crisp labels that follow the board
  const tags = {};
  function tag(id, n, color, cap) {
    let t = tags[id]; if (!t) { t = tags[id] = document.createElement('div'); t.className = 'b3d-tag'; labels.append(t); }
    t.textContent = n; t.style.setProperty('--fc', color); t.classList.toggle('cap', !!cap); t.dataset.id = id;
  }

  // ---------- board picture ----------
  let lastKey = '';
  async function paint(st) {
    const key = JSON.stringify([st.own, st.look, st.held, st.hot, st.arrow, st.focus]);
    if (key === lastKey) return; lastKey = key;
    const svg = mapSVG({ own: st.own, arm: {}, color: st.color, names: true, figs: false, look: st.look, bare: true, hot: st.hot, arrow: st.arrow, focus: st.focus });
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
  const wide = () => { const asp = el.clientWidth / Math.max(1, el.clientHeight); const k = Math.max(1, 1.62 / asp); return { pos: new T.Vector3(0, 9.4 * k, 7.4 * k), look: new T.Vector3(0, 0, .4) }; };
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
  function resize() { const w = el.clientWidth || 1, h = el.clientHeight || 1; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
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
    renderer.render(scene, camera);
    // labels
    if (frame % 2 === 0) { const w = el.clientWidth, h = el.clientHeight; for (const id in tags) { const t = tags[id], [x, y] = TERR[id].at; v.copy(toWorld(x, y)); v.y += .05; v.project(camera); const vis = v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1; t.style.transform = `translate(${(v.x * .5 + .5) * w}px,${(-v.y * .5 + .5) * h}px) translate(-50%,-50%)`; t.style.opacity = vis ? '' : 0; } }
  }
  const battlers = new Set();
  resize(); raf = requestAnimationFrame(tick);

  // ---------- public ----------
  let state = null;
  async function update(st) {
    state = st; await paint(st);
    for (const id of IDS) { const n = st.arm[id] || 0, col = st.color(st.own[id]); placeGroup(id, st.own[id], n, col); tag(id, n, col, st.caps?.[id]); }
  }
  // a battle on the table: attackers march over, both sides fight, the losers fall, the winners cheer
  function battle(L, timeline) {
    const A = groups[L.from], D = groups[L.to]; if (!A || !D) return;
    const att = A.figs.slice(0, Math.max(1, Math.min(3, A.figs.length))), def = D.figs.slice();
    const pa = spot(L.from), pd = spot(L.to), dir = new T.Vector3().subVectors(pd, pa).normalize();
    const mid = new T.Vector3().lerpVectors(pa, pd, .5);
    // low camera from the side of the fight
    const side = new T.Vector3(-dir.z, 0, dir.x);
    const camAt = { pos: mid.clone().add(side.clone().multiplyScalar(1.6)).add(new T.Vector3(0, .9, 0)).add(dir.clone().multiplyScalar(-.3)), look: mid.clone().add(new T.Vector3(0, .12, 0)) };
    const start = att.map(f => f.position.clone()), face = Math.atan2(dir.x, dir.z);
    att.forEach(f => f.rotation.y = face); def.forEach(f => f.rotation.y = face + Math.PI);
    const goal = att.map((f, i) => { const p = pd.clone().add(dir.clone().multiplyScalar(-.32)).add(side.clone().multiplyScalar((i - (att.length - 1) / 2) * .14)); p.y = heightAt(p.x, p.z); return p; });
    let march = null;
    const steps = {
      dive: () => glide(camAt, 1500),
      march: ms => { att.forEach(f => act(f, 'Running_A', { loop: true })); const t0 = performance.now(); march = (dt, now) => { const k = Math.min(1, (now - t0) / ms); att.forEach((f, i) => { f.position.lerpVectors(start[i], goal[i], ease(k)); f.position.y = heightAt(f.position.x, f.position.z); }); if (k >= 1) { battlers.delete(march); att.forEach(f => act(f, 'Idle', { loop: true })); } }; battlers.add(march); },
      clash: () => { att.forEach((f, i) => setTimeout(() => act(f, '1H_Melee_Attack_Chop', { once: () => act(f, 'Idle', { loop: true }) }), i * 120)); def.forEach((f, i) => setTimeout(() => act(f, 'Block', { once: () => act(f, 'Idle', { loop: true }) }), 80 + i * 110)); },
      fall: (sideK, n) => { const list = (sideK === 'a' ? att : def).filter(f => !f.userData.down); list.slice(0, n).forEach((f, i) => setTimeout(() => { f.userData.down = true; act(f, 'Hit_A', { once: () => act(f, 'Death_A') }); }, i * 160)); },
      result: won => { const win = (won ? att : def).filter(f => !f.userData.down); win.forEach((f, i) => setTimeout(() => act(f, 'Cheer', { once: () => act(f, 'Idle', { loop: true }) }), i * 90)); },
      end: () => { battlers.delete(march); glide(wide(), 1400); }
    };
    return steps;
  }
  function dispose() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); renderer.dispose(); el.remove(); }
  glide(wide(), 10);
  return { el, update, focusOn, battle, dispose, resize, attach(parent) { if (el.parentNode !== parent) parent.append(el); resize(); } };
}

// a simple procedural wood grain for the table and frame
function woodTexture(T) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d');
  g.fillStyle = '#6b4528'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 140; i++) { const y = Math.random() * 512, a = Math.random() * .25; g.strokeStyle = `rgba(${Math.random() < .5 ? '40,24,12' : '150,104,62'},${a})`; g.lineWidth = 1 + Math.random() * 3; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + Math.sin(x / 60 + i) * 4); g.stroke(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}
