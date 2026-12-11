/* Ancilient 3D office: a procedural Three.js scene the camera travels through as you scroll.
 * Mount: <section data-scene="office"> with .office-canvas and .chapter[data-range="a,b"] children.
 * Everything is built from primitives + canvas textures (no model files), so it deploys as plain static files.
 */
import * as THREE from 'three';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';
import { ribbonGeometry } from './ribbon.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = matchMedia('(max-width: 760px)').matches;

/* ---------- materials ---------- */
const M = {
  floor: new THREE.MeshStandardMaterial({ color: 0x4e3e30, roughness: 0.55, metalness: 0.0 }),
  rug: new THREE.MeshStandardMaterial({ color: 0x2c2e2c, roughness: 0.95 }),
  wall: new THREE.MeshStandardMaterial({ color: 0x1c1e1d, roughness: 0.9 }),
  wallLight: new THREE.MeshStandardMaterial({ color: 0x2a2c2a, roughness: 0.85 }),
  ceiling: new THREE.MeshStandardMaterial({ color: 0x121413, roughness: 1 }),
  desk: new THREE.MeshStandardMaterial({ color: 0xb8a58a, roughness: 0.5 }),
  deskDark: new THREE.MeshStandardMaterial({ color: 0x2b2d2c, roughness: 0.6, metalness: 0.3 }),
  metal: new THREE.MeshStandardMaterial({ color: 0x8e9196, roughness: 0.35, metalness: 0.9 }),
  black: new THREE.MeshStandardMaterial({ color: 0x0d0e0e, roughness: 0.4, metalness: 0.4 }),
  chair: new THREE.MeshStandardMaterial({ color: 0x3a3d3b, roughness: 0.8 }),
  fabric: new THREE.MeshStandardMaterial({ color: 0x4d4f48, roughness: 1 }),
  pot: new THREE.MeshStandardMaterial({ color: 0xcfc6b6, roughness: 0.7 }),
  leaf: new THREE.MeshStandardMaterial({ color: 0x4f6b46, roughness: 0.8, flatShading: true }),
  glass: new THREE.MeshStandardMaterial({ color: 0x9fb0b3, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.12, depthWrite: false }),
  frame: new THREE.MeshStandardMaterial({ color: 0x0f1010, roughness: 0.5, metalness: 0.6 }),
  lamp: new THREE.MeshStandardMaterial({ color: 0xf3e6cf, emissive: 0xf6e3c2, emissiveIntensity: 1.1 }),
  sky: new THREE.MeshBasicMaterial({ color: 0x1b2026 }),
  pad: new THREE.MeshStandardMaterial({ color: 0x1a1b1b, roughness: 0.7 }),
  padLine: new THREE.MeshStandardMaterial({ color: 0xd9cbb0, emissive: 0xd9cbb0, emissiveIntensity: 0.6 }),
};

const box = (w, h, d, mat) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
const cyl = (rt, rb, h, mat, s = 20) => new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, s), mat);
function at(obj, x, y, z, ry = 0) { obj.position.set(x, y, z); obj.rotation.y = ry; return obj; }

/* ---------- screen textures drawn with canvas ---------- */
function screenTex(draw, w = 640, h = 400) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
const FONT = '"Instrument Sans", system-ui, sans-serif';
const screens = {
  qhopp: screenTex((g, w, h) => {
    g.fillStyle = '#F6F4EF'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#1D1D1B'; g.font = `700 34px ${FONT}`; g.fillText('Qhopp', 32, 56);
    g.fillStyle = '#6E6A62'; g.font = `500 20px ${FONT}`; g.fillText('General OPD · Live queue', 32, 92);
    g.fillText('Now serving', 32, 150); g.fillStyle = '#1D1D1B'; g.font = `700 92px ${FONT}`; g.fillText('A·21', 28, 240);
    g.fillStyle = '#ECE7DE'; g.fillRect(330, 120, 280, 140);
    g.fillStyle = '#6E6A62'; g.font = `500 20px ${FONT}`; g.fillText('Your token', 352, 160);
    g.fillStyle = '#1D1D1B'; g.font = `600 40px ${FONT}`; g.fillText('A·24', 352, 210); g.font = `500 22px ${FONT}`; g.fillText('3 ahead of you', 352, 244);
    ['WhatsApp booking', 'QR check-in', 'Call before your turn'].forEach((s, i) => { g.fillStyle = i === 2 ? '#1D1D1B' : '#DCD6CB'; g.fillRect(32 + i * 196, 300, 184, 64); g.fillStyle = i === 2 ? '#F6F4EF' : '#1D1D1B'; g.font = `600 17px ${FONT}`; g.fillText(s, 46 + i * 196, 338); });
  }),
  brunchy: screenTex((g, w, h) => {
    g.fillStyle = '#FFF8E7'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#FFD21F'; g.fillRect(0, 0, w, 84);
    g.fillStyle = '#521F05'; g.font = `800 38px ${FONT}`; g.fillText('Brunchy', 32, 56);
    g.font = `600 18px ${FONT}`; g.fillText('Order food, save time', 420, 52);
    const items = [['Masala dosa', '₹ —'], ['Veg sandwich', '₹ —'], ['Cold coffee', '₹ —']];
    items.forEach(([n], i) => { g.fillStyle = '#FFFFFF'; g.fillRect(32, 110 + i * 78, 360, 64); g.fillStyle = '#521F05'; g.font = `600 22px ${FONT}`; g.fillText(n, 52, 150 + i * 78); g.fillStyle = '#FF6A00'; g.fillRect(320, 124 + i * 78, 56, 36); g.fillStyle = '#fff'; g.font = `700 16px ${FONT}`; g.fillText('Add', 331, 148 + i * 78); });
    g.fillStyle = '#521F05'; g.fillRect(416, 110, 192, 220); g.fillStyle = '#FFD21F'; g.font = `700 22px ${FONT}`; g.fillText('Order ready', 434, 160);
    g.fillStyle = '#FFF8E7'; g.font = `500 17px ${FONT}`; g.fillText('Pick up at', 434, 200); g.fillText('Counter 2', 434, 226); g.font = `700 54px ${FONT}`; g.fillText('#18', 434, 300);
  }),
  hoverx: screenTex((g, w, h) => {
    g.fillStyle = '#0B0C10'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,.07)'; for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.fillStyle = '#E4E1DA'; g.font = `600 26px ${FONT}`; g.fillText('HOVERX · FLEET', 28, 44);
    g.strokeStyle = '#4C8DF6'; g.lineWidth = 4; g.setLineDash([10, 8]); g.beginPath(); g.moveTo(90, 330); g.bezierCurveTo(200, 120, 380, 300, 540, 110); g.stroke(); g.setLineDash([]);
    [[90, 330], [540, 110]].forEach(([x, y]) => { g.fillStyle = '#E4E1DA'; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); });
    g.fillStyle = '#4C8DF6'; g.beginPath(); g.arc(330, 236, 12, 0, 7); g.fill();
    g.fillStyle = '#A9A69D'; g.font = `500 18px ${FONT}`; g.fillText('Mission · in flight · human supervised', 28, 380);
  }),
  code: screenTex((g, w, h) => {
    g.fillStyle = '#111312'; g.fillRect(0, 0, w, h);
    const cols = ['#D9CBB0', '#8C8A82', '#C9CCCF', '#9DB59A'];
    for (let i = 0; i < 14; i++) { let x = 28 + (i % 3) * 22; const y = 34 + i * 25; const n = 2 + (i * 7) % 4; for (let k = 0; k < n; k++) { const ww = 30 + ((i * 13 + k * 29) % 120); g.fillStyle = cols[(i + k) % 4]; g.fillRect(x, y, ww, 9); x += ww + 12; } }
  }),
  wall: screenTex((g, w, h) => {
    g.fillStyle = '#0F1110'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#C9CCCF'; g.font = `600 22px ${FONT}`; g.fillText('ANCILIENT TECHNOLOGIES', 48, 96);
    g.fillStyle = '#E4E1DA'; g.font = `600 66px ${FONT}`; g.fillText('Giving people', 48, 200);
    g.fillStyle = '#D9CBB0'; g.font = `italic 400 66px "Instrument Serif", Georgia, serif`; g.fillText('their time back.', 48, 276);
    g.fillStyle = '#8E8B84'; g.font = `500 20px ${FONT}`; g.fillText('Qhopp  ·  Brunchy  ·  HoverX', 48, 344);
  }, 1024, 420),
};
const screenMat = (tex) => new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });

/* ---------- furniture ---------- */
function monitor(tex, wide = false) {
  const g = new THREE.Group();
  const w = wide ? 0.9 : 0.62, h = wide ? 0.42 : 0.38;
  g.add(at(box(w + 0.03, h + 0.03, 0.025, M.black), 0, 0.42 + h / 2, 0));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(w, h), screenMat(tex)); scr.position.set(0, 0.42 + h / 2, 0.014); g.add(scr);
  g.add(at(box(0.04, 0.4, 0.04, M.metal), 0, 0.22, -0.03));
  g.add(at(box(0.24, 0.015, 0.16, M.metal), 0, 0.01, 0));
  return g;
}
function chair() {
  const g = new THREE.Group();
  g.add(at(box(0.48, 0.07, 0.46, M.chair), 0, 0.47, 0));
  const back = at(box(0.46, 0.55, 0.06, M.chair), 0, 0.8, -0.22); back.rotation.x = -0.12; g.add(back);
  g.add(at(cyl(0.025, 0.025, 0.38, M.metal, 8), 0, 0.26, 0));
  for (let i = 0; i < 5; i++) { const leg = box(0.03, 0.02, 0.3, M.metal); leg.position.set(Math.sin(i * 1.256) * 0.14, 0.04, Math.cos(i * 1.256) * 0.14); leg.rotation.y = i * 1.256; g.add(leg); }
  return g;
}
function desk(tex, { wide = false, laptop = false } = {}) {
  const g = new THREE.Group();
  g.add(at(box(1.6, 0.05, 0.8, M.desk), 0, 0.74, 0));
  for (const x of [-0.74, 0.74]) g.add(at(box(0.05, 0.72, 0.7, M.deskDark), x, 0.36, 0));
  const mon = monitor(tex, wide); mon.position.set(0, 0.765, -0.18); g.add(mon);
  g.add(at(box(0.42, 0.015, 0.14, M.black), 0, 0.775, 0.16));
  if (laptop) { const lp = at(box(0.34, 0.012, 0.24, M.metal), -0.52, 0.775, 0.06); g.add(lp); }
  g.add(at(cyl(0.04, 0.035, 0.1, M.pot, 12), 0.6, 0.81, -0.15));
  const c = chair(); c.position.set(0, 0, 0.62); c.rotation.y = Math.PI + 0.25; g.add(c);
  return g;
}
function plant(scale = 1) {
  const g = new THREE.Group();
  g.add(at(cyl(0.22, 0.17, 0.42, M.pot), 0, 0.21, 0));
  for (let i = 0; i < 7; i++) {
    const l = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22 + (i % 3) * 0.06, 0), M.leaf);
    l.position.set(Math.sin(i * 2.4) * 0.16, 0.6 + i * 0.11, Math.cos(i * 2.4) * 0.16); l.scale.y = 1.5; g.add(l);
  }
  g.scale.setScalar(scale);
  return g;
}
function drone() {
  const g = new THREE.Group();
  g.add(box(0.36, 0.08, 0.36, new THREE.MeshStandardMaterial({ color: 0xd8d9db, metalness: 0.6, roughness: 0.3 })));
  const props = [];
  for (const [x, z] of [[0.3, 0.3], [-0.3, 0.3], [0.3, -0.3], [-0.3, -0.3]]) {
    const arm = box(0.42, 0.025, 0.04, M.black); arm.position.set(x / 2, 0, z / 2); arm.rotation.y = Math.atan2(-z, x); g.add(arm);
    g.add(at(cyl(0.035, 0.035, 0.06, M.black, 10), x, 0.03, z));
    const p = box(0.32, 0.006, 0.03, M.metal); p.position.set(x, 0.065, z); g.add(p); props.push(p);
  }
  g.add(at(box(0.16, 0.1, 0.16, M.deskDark), 0, -0.09, 0));
  g.userData.props = props;
  return g;
}

/* ---------- the office ---------- */
function buildOffice(scene) {
  const W = 24, D = 18, H = 3.6;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), M.floor); floor.rotation.x = -Math.PI / 2; scene.add(floor);
  // plank lines for warmth
  const lineMat = new THREE.MeshBasicMaterial({ color: 0x3f3226 });
  for (let x = -W / 2; x < W / 2; x += 0.6) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.012, D), lineMat); l.rotation.x = -Math.PI / 2; l.position.set(x, 0.001, 0); scene.add(l); }
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W, D), M.ceiling); ceil.rotation.x = Math.PI / 2; ceil.position.y = H; scene.add(ceil);
  // side walls
  scene.add(at(box(0.2, H, D, M.wall), -W / 2, H / 2, 0));
  scene.add(at(box(0.2, H, D, M.wall), W / 2, H / 2, 0));
  // back wall = full-height window with city at dusk
  const back = new THREE.Group(); back.position.z = -D / 2; scene.add(back);
  for (let x = -W / 2; x <= W / 2; x += 2) back.add(at(box(0.08, H, 0.12, M.frame), x, H / 2, 0));
  back.add(at(box(W, 0.1, 0.14, M.frame), 0, 0.05, 0)); back.add(at(box(W, 0.12, 0.14, M.frame), 0, H - 0.06, 0));
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(80, 30), M.sky); sky.position.set(0, 8, -30); scene.add(sky);
  const win = new THREE.MeshBasicMaterial({ color: 0xe9d8b4 });
  const towerMat = new THREE.MeshStandardMaterial({ color: 0x16191c, roughness: 0.9 });
  for (let i = 0; i < 26; i++) {
    const w = 1.5 + (i * 37 % 10) / 4, h = 4 + (i * 53 % 17), x = -36 + i * 2.9, z = -18 - (i * 29 % 9);
    const tower = at(box(w, h, w, towerMat), x, h / 2 - 1, z); scene.add(tower);
    for (let k = 0; k < 10; k++) { if ((i * 7 + k * 3) % 4) continue; const wl = at(box(0.18, 0.12, 0.01, win), x - w / 3 + (k % 3) * (w / 3), 1 + ((k * 13 + i) % Math.max(2, h - 2)), z + w / 2 + 0.01); scene.add(wl); }
  }
  // ceiling light strips
  for (let z = -6; z <= 6; z += 3) for (const x of [-6, 0, 6]) scene.add(at(box(3.2, 0.04, 0.12, M.lamp), x, H - 0.03, z));

  // lobby: reception + wall screen + ribbon sculpture
  scene.add(at(box(3.4, 1.05, 0.7, M.deskDark), 0, 0.525, 4.6));
  scene.add(at(box(3.5, 0.05, 0.8, M.desk), 0, 1.07, 4.6));
  const wallScreen = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.72), screenMat(screens.wall));
  wallScreen.position.set(-5.2, 1.9, 2.2); wallScreen.rotation.y = Math.PI / 2 - 0.0; scene.add(wallScreen);
  scene.add(at(box(0.08, 1.84, 4.32, M.black), -5.25, 1.9, 2.2));
  scene.add(at(cyl(0.55, 0.6, 0.9, M.deskDark, 32), 0, 0.45, 2.6));
  const silver = new THREE.MeshPhysicalMaterial({ color: 0xdcdde0, metalness: 1, roughness: 0.18, clearcoat: 1, side: THREE.DoubleSide });
  const champ = new THREE.MeshPhysicalMaterial({ color: 0xd9c6a2, metalness: 1, roughness: 0.25, clearcoat: 0.8, side: THREE.DoubleSide });
  const sculpt = new THREE.Group();
  const [loop, bar] = ribbonCurves();
  sculpt.add(new THREE.Mesh(ribbonGeometry(loop, { width: 0.42, thick: 0.05, segs: small ? 200 : 360, twist: 0.5 }), silver));
  sculpt.add(new THREE.Mesh(ribbonGeometry(bar, { width: 0.32, thick: 0.045, segs: small ? 100 : 180, twist: -0.9 }), champ));
  sculpt.scale.setScalar(0.42); sculpt.position.set(0, 1.62, 2.6); scene.add(sculpt);

  // Qhopp zone (left)
  const qDesks = [[-4.6, -2.6], [-2.6, -2.6], [-4.6, -4.8], [-2.6, -4.8]];
  qDesks.forEach(([x, z], i) => { const d = desk(i === 0 ? screens.qhopp : screens.code, { laptop: i % 2 === 1 }); d.position.set(x, 0, z); scene.add(d); });
  scene.add(at(box(4.6, 0.01, 4.6, M.rug), -3.6, 0.005, -3.7));
  // Brunchy zone (centre-right)
  const bDesks = [[1.6, -2.6], [3.6, -2.6], [1.6, -4.8]];
  bDesks.forEach(([x, z], i) => { const d = desk(i === 0 ? screens.brunchy : screens.code, { wide: i === 0, laptop: i === 2 }); d.position.set(x, 0, z); scene.add(d); });
  // HoverX lab (right): landing pad, drone, wall display
  scene.add(at(cyl(1.3, 1.3, 0.04, M.pad, 48), 7.4, 0.02, -3.4));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.015, 8, 80), M.padLine); ring.rotation.x = Math.PI / 2; ring.position.set(7.4, 0.05, -3.4); scene.add(ring);
  const dr = drone(); dr.scale.setScalar(1.7); dr.position.set(7.4, 1.3, -3.4); scene.add(dr);
  const hxScreen = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.62), screenMat(screens.hoverx)); hxScreen.position.set(11.85, 1.8, -3.4); hxScreen.rotation.y = -Math.PI / 2; scene.add(hxScreen);
  scene.add(at(box(0.06, 1.72, 2.7, M.black), 11.88, 1.8, -3.4));
  const bench = desk(screens.hoverx, { wide: true }); bench.position.set(8.2, 0, -0.6); bench.rotation.y = Math.PI; scene.add(bench);
  // meeting room (glass box, back-left)
  const mr = new THREE.Group(); mr.position.set(-8.6, 0, -6.4); scene.add(mr);
  mr.add(at(box(2.6, 0.06, 1.2, M.desk), 0, 0.74, 0)); mr.add(at(box(0.3, 0.72, 0.3, M.deskDark), 0, 0.36, 0));
  [[-0.8, 0.9], [0.8, 0.9], [-0.8, -0.9], [0.8, -0.9]].forEach(([x, z]) => { const c = chair(); c.position.set(x, 0, z); c.rotation.y = z > 0 ? Math.PI : 0; mr.add(c); });
  mr.add(at(box(0.04, H, 3.6, M.glass), 2.0, H / 2, 0.4)); mr.add(at(box(3.4, H, 0.04, M.glass), 0.3, H / 2, 2.2));
  mr.add(at(box(0.05, H, 0.05, M.frame), 2.0, H / 2, 2.2));
  // lounge sofa near the window
  scene.add(at(box(2.4, 0.42, 0.9, M.fabric), 2.4, 0.21, -7.6)); scene.add(at(box(2.4, 0.5, 0.2, M.fabric), 2.4, 0.6, -7.95));
  // plants
  [[-5.4, 4.8, 1.2], [5.2, 4.6, 1.1], [-0.2, -7.3, 1.3], [10.8, -7.4, 1.2], [-11, 1, 1.25], [5.6, -6.8, 0.9]].forEach(([x, z, s]) => { const p = plant(s); p.position.set(x, 0, z); scene.add(p); });

  return { sculpt, drone: dr };
}

function ribbonCurves() {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  return [
    new THREE.CatmullRomCurve3([V(0.35, -0.95, 0.35), V(1.05, -1.32, 0.15), V(1.62, -1.12, -0.05), V(1.35, -0.45, -0.15), V(0.55, 0.85, 0.05), V(0.1, 1.55, 0.25), V(-0.35, 1.45, 0.15), V(-0.85, 0.55, -0.05), V(-1.55, -0.9, 0.1), V(-1.45, -1.35, 0.35), V(-0.9, -1.2, 0.5)]),
    new THREE.CatmullRomCurve3([V(-1.25, -1.15, 0.55), V(-0.5, -0.55, 0.7), V(0.35, -0.08, 0.45), V(0.95, -0.25, 0.1), V(1.4, -0.95, -0.25)]),
  ];
}

/* ---------- scroll-driven camera ---------- */
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const SHOTS = [ // [progress, camera position, look-at]
  [0.00, V3(0, 3.0, 13.5), V3(0, 1.4, 0)],
  [0.18, V3(1.9, 1.75, 6.2), V3(0, 1.55, 2.6)],
  [0.27, V3(-2.3, 1.7, 4.6), V3(-4.0, 1.3, -1.5)],
  [0.37, V3(-3.7, 1.45, -0.7), V3(-4.6, 1.33, -2.8)],
  [0.46, V3(-1.0, 1.6, 0.6), V3(1.0, 1.3, -2.8)],
  [0.55, V3(2.3, 1.45, -0.7), V3(1.6, 1.3, -2.8)],
  [0.64, V3(3.6, 1.65, 0.4), V3(6.2, 1.4, -3.2)],
  [0.73, V3(5.3, 1.65, -0.9), V3(7.6, 1.35, -3.5)],
  [0.88, V3(-2.4, 2.0, -0.6), V3(-5.2, 1.9, 3.1)],
  [1.00, V3(0.5, 2.0, 1.5), V3(0, 2.2, -12)],
];
const posCurve = new THREE.CatmullRomCurve3(SHOTS.map((s) => s[1]), false, 'centripetal');
const lookCurve = new THREE.CatmullRomCurve3(SHOTS.map((s) => s[2]), false, 'centripetal');
function shotParam(p) { // map scroll progress to curve parameter so each shot lands on its key point
  for (let i = 0; i < SHOTS.length - 1; i++) {
    const [a] = SHOTS[i], [b] = SHOTS[i + 1];
    if (p <= b) { let k = (p - a) / (b - a); k = k * k * (3 - 2 * k); return (i + k) / (SHOTS.length - 1); }
  }
  return 1;
}

export function mountOffice(section) {
  const holder = section.querySelector('.office-canvas');
  const renderer = new THREE.WebGLRenderer({ antialias: !small, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.25 : 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  holder.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0f1110);
  scene.fog = new THREE.Fog(0x0f1110, 14, 46);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
  scene.add(new THREE.HemisphereLight(0xfff1dc, 0x2a2420, 0.7));
  const warm = new THREE.PointLight(0xffe2b8, 18, 14, 1.6); warm.position.set(0, 3.2, 3); scene.add(warm);
  const warm2 = new THREE.PointLight(0xffe2b8, 14, 12, 1.6); warm2.position.set(-3.6, 3.2, -3.6); scene.add(warm2);
  const warm3 = new THREE.PointLight(0xffe2b8, 14, 12, 1.6); warm3.position.set(3.4, 3.2, -3.6); scene.add(warm3);
  const cool = new THREE.PointLight(0xc8d4e0, 12, 12, 1.6); cool.position.set(7.4, 3.0, -2.4); scene.add(cool);

  const { sculpt, drone: dr } = buildOffice(scene);
  const camera = new THREE.PerspectiveCamera(small ? 62 : 48, 1, 0.05, 120);

  function resize() {
    const w = holder.clientWidth, h = holder.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w / h < 0.8 ? 66 : 48; camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(holder); resize();

  const chapters = [...section.querySelectorAll('.chapter')].map((el) => ({ el, r: el.dataset.range.split(',').map(Number) }));
  const bar = section.querySelector('.office-progress i');
  const dim = section.querySelector('.office-dim');
  let target = 0, prog = 0, mx = 0, my = 0, visible = true;
  const readScroll = () => {
    const r = section.getBoundingClientRect();
    const total = section.offsetHeight - innerHeight;
    target = Math.min(1, Math.max(0, -r.top / Math.max(1, total)));
  };
  addEventListener('scroll', readScroll, { passive: true }); readScroll();
  addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }, { passive: true });
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(section);

  const look = new THREE.Vector3(), clock = new THREE.Clock();
  function frame() {
    const dt = Math.min(0.1, clock.getDelta()); const t = clock.elapsedTime;
    prog += (target - prog) * (reduce ? 1 : 1 - Math.exp(-dt * 5));
    const u = shotParam(prog);
    camera.position.copy(posCurve.getPoint(u));
    look.copy(lookCurve.getPoint(u));
    if (!reduce) { camera.position.x += mx * 0.25; camera.position.y -= my * 0.12; }
    camera.lookAt(look);
    sculpt.rotation.y = reduce ? 0.4 : t * 0.35;
    dr.position.y = 1.3 + (reduce ? 0 : Math.sin(t * 1.6) * 0.08) + prog * 0.2;
    dr.rotation.y = reduce ? 0 : Math.sin(t * 0.4) * 0.3;
    if (!reduce) dr.userData.props.forEach((p, i) => { p.rotation.y = t * 40 * (i % 2 ? 1 : -1); });
    renderer.render(scene, camera);
    chapters.forEach(({ el, r: [a, b] }) => {
      const fade = 0.04, o = Math.max(0, Math.min(1, (prog - a) / fade, (b - prog) / fade));
      const on = a === 0 ? (prog < b ? Math.min(1, (b - prog) / fade) : 0) : o;
      el.style.opacity = on.toFixed(3); el.style.transform = `translateY(${((1 - on) * 24).toFixed(1)}px)`;
      el.style.pointerEvents = on > 0.5 ? 'auto' : 'none';
    });
    if (dim) dim.style.opacity = Math.max(0, 1 - prog / 0.12).toFixed(3);
    if (bar) bar.style.transform = `scaleX(${prog.toFixed(4)})`;
  }
  (function loop() { if (visible || Math.abs(target - prog) > 0.001) frame(); requestAnimationFrame(loop); })();
  section.classList.add('is-3d');
}
