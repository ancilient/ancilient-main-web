/* Ancilient 3D office: a realistic Three.js interior the camera travels through as you scroll.
 * Mount: <section data-scene="office"> with .office-canvas and .chapter[data-range="a,b"] children.
 * Materials are physically based (CC0 textures, HDRI and furniture models from Poly Haven, in assets/3d/).
 * Everything ships as plain static files, so it deploys on Catalyst web client hosting as-is.
 */
import * as THREE from 'three';
import { GLTFLoader } from './vendor/jsm/loaders/GLTFLoader.js';
import { RGBELoader } from './vendor/jsm/loaders/RGBELoader.js';
import { RoundedBoxGeometry } from './vendor/jsm/geometries/RoundedBoxGeometry.js';
import { RectAreaLightUniformsLib } from './vendor/jsm/lights/RectAreaLightUniformsLib.js';
import { ribbonGeometry } from './ribbon.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = matchMedia('(max-width: 760px)').matches;
const A = 'assets/3d/';

const manager = new THREE.LoadingManager();
const texLoader = new THREE.TextureLoader(manager);
const gltfLoader = new GLTFLoader(manager);

/* ---------- PBR materials ---------- */
function pbr(name, repeat, extra = {}) {
  const set = (t, srgb) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  return new THREE.MeshStandardMaterial({
    map: set(texLoader.load(`${A}tex/${name}_diffuse.jpg`), true),
    normalMap: set(texLoader.load(`${A}tex/${name}_nor_gl.jpg`)),
    roughnessMap: set(texLoader.load(`${A}tex/${name}_rough.jpg`)),
    ...extra,
  });
}
let M;
function wallMat(color, repeat) { // smooth painted plaster: only a faint normal map, no blotchy colour texture
  const n = texLoader.load(`${A}tex/grey_plaster_02_nor_gl.jpg`); n.wrapS = n.wrapT = THREE.RepeatWrapping; n.repeat.set(repeat[0], repeat[1]);
  return new THREE.MeshStandardMaterial({ color, roughness: 0.88, normalMap: n, normalScale: new THREE.Vector2(0.25, 0.25) });
}
/* Night skyline painted once to a canvas and softly blurred, like a city seen out of focus through glass. */
function skylineTex() {
  const w = 2048, h = 512, c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#05070b'); sky.addColorStop(0.55, '#0e1420'); sky.addColorStop(0.75, '#1a1f28'); sky.addColorStop(1, '#0a0b0d');
  g.fillStyle = sky; g.fillRect(0, 0, w, h);
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (const [layer, base, shade] of [[0, 0.62, '#11151b'], [1, 0.7, '#0b0e12'], [2, 0.8, '#07090b']]) {
    for (let x = -40; x < w;) {
      const bw = 30 + rnd() * (layer === 2 ? 110 : 70), top = h * (base - rnd() * (0.18 + layer * 0.12));
      g.fillStyle = shade; g.fillRect(x, top, bw, h - top);
      const lit = 0.18 + layer * 0.1;
      for (let y = top + 10; y < h * 0.9; y += 9 + layer * 2) for (let xx = x + 4; xx < x + bw - 5; xx += 8 + layer * 2) {
        if (rnd() > lit) continue;
        g.fillStyle = rnd() > 0.25 ? `rgba(255,${200 + rnd() * 40 | 0},${140 + rnd() * 60 | 0},${0.35 + layer * 0.2})` : `rgba(190,215,255,${0.3 + layer * 0.15})`;
        g.fillRect(xx, y, 3 + layer, 2 + layer);
      }
      x += bw + rnd() * 30;
    }
  }
  for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,${180 + rnd() * 60 | 0},120,${0.15 + rnd() * 0.25})`; g.beginPath(); g.arc(rnd() * w, h * (0.82 + rnd() * 0.12), 3 + rnd() * 7, 0, 7); g.fill(); }
  const o = document.createElement('canvas'); o.width = w / 2; o.height = h / 2; // one soft blur pass for the whole skyline
  const og = o.getContext('2d'); og.filter = 'blur(1.5px)'; og.drawImage(c, 0, 0, w / 2, h / 2);
  const t = new THREE.CanvasTexture(o); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function makeMaterials() {
  M = {
    floor: pbr('herringbone_parquet', [7, 5], { color: 0xb59a80, normalScale: new THREE.Vector2(0.6, 0.6) }),
    wall: wallMat(0x77756f, [10, 1.6]),
    wallWarm: wallMat(0xe9e4da, [4, 1.2]),
    oak: pbr('oak_veneer_01', [1, 0.5], { color: 0xf0e2cc }),
    oakDark: pbr('oak_veneer_01', [2, 0.6], { color: 0x8a6f55 }),
    leather: pbr('fabric_leather_02', [1, 1], { color: 0x3a3a38 }),
    ceiling: new THREE.MeshStandardMaterial({ color: 0x3a3a38, roughness: 0.95 }),
    white: new THREE.MeshPhysicalMaterial({ color: 0xeeece8, roughness: 0.35, clearcoat: 0.3 }),
    alu: new THREE.MeshStandardMaterial({ color: 0xc8cacc, metalness: 1, roughness: 0.32 }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: 0.08 }),
    black: new THREE.MeshStandardMaterial({ color: 0x111212, roughness: 0.45, metalness: 0.2 }),
    mesh: new THREE.MeshStandardMaterial({ color: 0x1d1e1e, roughness: 0.9 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0xdfe8ea, metalness: 0, roughness: 0.04, transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide }),
    frame: new THREE.MeshStandardMaterial({ color: 0x18191a, metalness: 0.7, roughness: 0.4 }),
    panel: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff0dc, emissiveIntensity: 2.2 }),
    pad: new THREE.MeshStandardMaterial({ color: 0x202122, roughness: 0.75 }),
    ringLight: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xd9cbb0, emissiveIntensity: 1.6 }),
    ceramic: new THREE.MeshPhysicalMaterial({ color: 0xf3f1ec, roughness: 0.25, clearcoat: 0.6 }),
  };
}

const rbox = (w, h, d, mat, r = 0.01) => { const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2)), mat); m.castShadow = m.receiveShadow = true; return m; };
const box = (w, h, d, mat) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.castShadow = m.receiveShadow = true; return m; };
const cyl = (rt, rb, h, mat, s = 24) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, s), mat); m.castShadow = m.receiveShadow = true; return m; };
function at(obj, x, y, z, ry = 0) { obj.position.set(x, y, z); obj.rotation.y = ry; return obj; }

/* ---------- screen UIs drawn with canvas ---------- */
const FONT = '"Instrument Sans", system-ui, sans-serif';
function screenTex(draw, w = 960, h = 540) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
function chrome(g, w, title, bg = '#FFFFFF', fg = '#1D1D1B') {
  g.fillStyle = bg; g.fillRect(0, 0, w, 52);
  g.fillStyle = fg; g.font = `700 24px ${FONT}`; g.fillText(title, 28, 34);
}
let S;
function makeScreens() {
  S = {
    qhopp: screenTex((g, w, h) => {
      g.fillStyle = '#F3F2EE'; g.fillRect(0, 0, w, h); chrome(g, w, 'Qhopp  ·  Staff dashboard');
      g.fillStyle = '#6E6A62'; g.font = `500 16px ${FONT}`; g.fillText('General OPD', 800, 33);
      g.fillStyle = '#FFFFFF'; rr(g, 24, 72, 300, 200, 12);
      g.fillStyle = '#6E6A62'; g.font = `500 17px ${FONT}`; g.fillText('Now serving', 44, 108);
      g.fillStyle = '#1D1D1B'; g.font = `700 96px ${FONT}`; g.fillText('A 21', 40, 210);
      g.fillStyle = '#2E7D4F'; g.font = `600 16px ${FONT}`; g.fillText('● Room 3 · Dr. on duty', 44, 250);
      [['Waiting', '14'], ['Checked in (QR)', '9'], ['Avg. wait', '11 min']].forEach(([k, v], i) => {
        g.fillStyle = '#FFFFFF'; rr(g, 344 + i * 200, 72, 184, 96, 12);
        g.fillStyle = '#6E6A62'; g.font = `500 15px ${FONT}`; g.fillText(k, 362 + i * 200, 104);
        g.fillStyle = '#1D1D1B'; g.font = `700 36px ${FONT}`; g.fillText(v, 362 + i * 200, 150);
      });
      g.fillStyle = '#FFFFFF'; rr(g, 344, 184, 584, 330, 12);
      g.fillStyle = '#1D1D1B'; g.font = `600 17px ${FONT}`; g.fillText('Live queue', 364, 216);
      ['A 22  ·  WhatsApp', 'A 23  ·  Walk-in', 'A 24  ·  WhatsApp', 'A 25  ·  QR check-in', 'A 26  ·  WhatsApp'].forEach((s, i) => {
        g.fillStyle = i % 2 ? '#FFFFFF' : '#F6F5F1'; g.fillRect(356, 232 + i * 54, 560, 50);
        g.fillStyle = '#1D1D1B'; g.font = `500 17px ${FONT}`; g.fillText(s, 372, 263 + i * 54);
        g.fillStyle = i === 0 ? '#1D1D1B' : '#E5E2DB'; rr(g, 790, 241 + i * 54, 112, 32, 16);
        g.fillStyle = i === 0 ? '#FFFFFF' : '#4A4741'; g.font = `600 13px ${FONT}`; g.fillText(i === 0 ? 'Voice call sent' : 'Waiting', 806, 262 + i * 54);
      });
      g.fillStyle = '#FFFFFF'; rr(g, 24, 288, 300, 226, 12);
      g.strokeStyle = '#1D1D1B'; g.lineWidth = 3; g.beginPath();
      [30, 52, 44, 70, 62, 88, 74, 96, 80, 60].forEach((v, i) => { const x = 44 + i * 29, y = 490 - v * 1.6; i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke();
      g.fillStyle = '#6E6A62'; g.font = `500 15px ${FONT}`; g.fillText('Patients served today', 44, 318);
    }),
    brunchy: screenTex((g, w, h) => {
      g.fillStyle = '#FFFBF0'; g.fillRect(0, 0, w, h); chrome(g, w, 'Brunchy  ·  Vendor orders', '#FFD21F', '#521F05');
      [['New', '#FF6A00', ['#1042  Masala dosa ×2', '#1043  Cold coffee', '#1044  Veg sandwich']], ['Preparing', '#521F05', ['#1039  Paneer roll', '#1040  Lime soda ×3']], ['Ready for pickup', '#2E7D4F', ['#1036  Idli set', '#1037  Fried rice', '#1038  Tea ×2']]].forEach(([col, c, items], i) => {
        const x = 24 + i * 312;
        g.fillStyle = '#521F05'; g.font = `700 18px ${FONT}`; g.fillText(col, x, 92);
        g.fillStyle = c; rr(g, x + 200, 76, 64, 24, 12); g.fillStyle = '#fff'; g.font = `700 13px ${FONT}`; g.fillText(String(items.length), x + 226, 93);
        items.forEach((s, k) => {
          g.fillStyle = '#FFFFFF'; rr(g, x, 114 + k * 104, 292, 92, 12);
          g.fillStyle = c; g.fillRect(x, 114 + k * 104, 5, 92);
          g.fillStyle = '#2B1A0E'; g.font = `600 18px ${FONT}`; g.fillText(s, x + 20, 150 + k * 104);
          g.fillStyle = '#8A7A6A'; g.font = `500 14px ${FONT}`; g.fillText(i === 2 ? 'Pick up at counter 2' : 'Paid · campus pickup', x + 20, 180 + k * 104);
        });
      });
      g.fillStyle = '#521F05'; g.font = `500 15px ${FONT}`; g.fillText('Skip the canteen queue. Order ahead, pick up when it is ready.', 24, 516);
    }),
    hoverx: screenTex((g, w, h) => {
      g.fillStyle = '#0D0F12'; g.fillRect(0, 0, w, h); chrome(g, w, 'HoverX  ·  Fleet operations', '#15181C', '#E4E1DA');
      g.fillStyle = '#12161A'; g.fillRect(24, 68, 640, 450);
      g.strokeStyle = 'rgba(255,255,255,.05)'; g.lineWidth = 1;
      for (let x = 24; x < 664; x += 40) { g.beginPath(); g.moveTo(x, 68); g.lineTo(x, 518); g.stroke(); }
      for (let y = 68; y < 518; y += 40) { g.beginPath(); g.moveTo(24, y); g.lineTo(664, y); g.stroke(); }
      g.strokeStyle = 'rgba(201,204,207,.25)'; g.lineWidth = 2; g.beginPath(); g.moveTo(24, 400); g.bezierCurveTo(200, 360, 300, 470, 664, 300); g.stroke();
      g.strokeStyle = '#5AA9FF'; g.lineWidth = 3; g.setLineDash([10, 8]); g.beginPath(); g.moveTo(110, 430); g.bezierCurveTo(240, 180, 420, 360, 580, 140); g.stroke(); g.setLineDash([]);
      [[110, 430], [580, 140]].forEach(([x, y]) => { g.fillStyle = '#E4E1DA'; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill(); });
      g.fillStyle = '#5AA9FF'; g.beginPath(); g.arc(352, 296, 10, 0, 7); g.fill();
      [['Status', 'In flight'], ['Altitude', '60 m'], ['Battery', '78%'], ['ETA', '06:40'], ['Mode', 'Human supervised']].forEach(([k, v], i) => {
        g.fillStyle = '#171B20'; rr(g, 684, 68 + i * 90, 252, 78, 10);
        g.fillStyle = '#8E8B84'; g.font = `500 14px ${FONT}`; g.fillText(k, 702, 96 + i * 90);
        g.fillStyle = '#E4E1DA'; g.font = `600 22px ${FONT}`; g.fillText(v, 702, 128 + i * 90);
      });
    }),
    code: screenTex((g, w, h) => {
      g.fillStyle = '#16181A'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#1E2124'; g.fillRect(0, 0, 200, h); g.fillRect(0, 0, w, 34);
      const cols = ['#C9CCCF', '#8C8A82', '#D9CBB0', '#9DB59A', '#B7A7D9'];
      for (let i = 0; i < 18; i++) { g.fillStyle = '#4A4E52'; g.fillRect(16, 54 + i * 26, 120 - (i * 23) % 60, 8); }
      for (let i = 0; i < 18; i++) { let x = 236 + (i % 4) * 24; const y = 54 + i * 26; g.fillStyle = '#4A4E52'; g.fillRect(212, y, 12, 8); const n = 1 + (i * 7) % 4; for (let k = 0; k < n; k++) { const ww = 30 + ((i * 13 + k * 29) % 150); g.fillStyle = cols[(i + k) % 5]; g.fillRect(x, y, ww, 9); x += ww + 12; } }
    }),
  };
}
const screenMat = (tex) => new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, color: 0xd8d8d8 });

/* ---------- furniture ---------- */
function monitor(tex, w = 0.62) {
  const g = new THREE.Group(), h = w * 0.5625;
  const y = 0.18 + h / 2;
  g.add(at(rbox(w + 0.018, h + 0.018, 0.022, M.black, 0.006), 0, y, 0));
  g.add(at(rbox(w * 0.6, h * 0.6, 0.03, M.alu, 0.01), 0, y, -0.02));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(w, h), screenMat(tex)); scr.position.set(0, y, 0.0115); g.add(scr);
  g.add(at(rbox(0.05, y, 0.018, M.alu, 0.006), 0, y / 2, -0.05));
  g.add(at(rbox(0.22, 0.01, 0.17, M.alu, 0.004), 0, 0.005, -0.02));
  return g;
}
function officeChair() {
  const g = new THREE.Group();
  g.add(at(rbox(0.5, 0.08, 0.48, M.leather, 0.035), 0, 0.48, 0));
  const back = at(rbox(0.47, 0.6, 0.05, M.mesh, 0.025), 0, 0.86, -0.24); back.rotation.x = -0.1; g.add(back);
  const frame = at(rbox(0.5, 0.64, 0.02, M.black, 0.01), 0, 0.86, -0.27); frame.rotation.x = -0.1; g.add(frame);
  for (const x of [-0.27, 0.27]) { g.add(at(rbox(0.04, 0.03, 0.3, M.black, 0.012), x, 0.68, -0.02)); g.add(at(rbox(0.025, 0.18, 0.025, M.black, 0.008), x, 0.58, 0.02)); }
  g.add(at(cyl(0.022, 0.022, 0.36, M.chrome, 16), 0, 0.27, 0));
  for (let i = 0; i < 5; i++) {
    const a = i * 1.2566, leg = rbox(0.035, 0.025, 0.32, M.chrome, 0.01);
    leg.position.set(Math.sin(a) * 0.15, 0.07, Math.cos(a) * 0.15); leg.rotation.y = a; g.add(leg);
    g.add(at(cyl(0.025, 0.025, 0.03, M.black, 12), Math.sin(a) * 0.3, 0.03, Math.cos(a) * 0.3));
  }
  return g;
}
function desk(tex, { second = null, lamp = false } = {}) {
  const g = new THREE.Group();
  g.add(at(rbox(1.6, 0.035, 0.8, M.oak, 0.008), 0, 0.735, 0));
  for (const x of [-0.74, 0.74]) { g.add(at(rbox(0.04, 0.72, 0.04, M.white, 0.01), x, 0.36, -0.34)); g.add(at(rbox(0.04, 0.72, 0.04, M.white, 0.01), x, 0.36, 0.34)); g.add(at(rbox(0.04, 0.04, 0.7, M.white, 0.01), x, 0.7, 0)); }
  g.add(at(rbox(1.44, 0.06, 0.03, M.white, 0.01), 0, 0.68, -0.34));
  const m1 = monitor(tex); m1.position.set(second ? -0.34 : 0, 0.753, -0.2); if (second) m1.rotation.y = 0.12; g.add(m1);
  if (second) { const m2 = monitor(second); m2.position.set(0.34, 0.753, -0.2); m2.rotation.y = -0.12; g.add(m2); }
  g.add(at(rbox(0.42, 0.012, 0.13, M.alu, 0.005), 0, 0.76, 0.14));
  g.add(at(rbox(0.06, 0.018, 0.1, M.white, 0.009), 0.32, 0.762, 0.15));
  g.add(at(cyl(0.04, 0.036, 0.095, M.ceramic, 20), -0.6, 0.8, 0.1));
  if (lamp && models.lamp) { const l = models.lamp.clone(); l.position.set(0.68, 0.753, -0.25); l.rotation.y = -2.4; g.add(l); }
  const c = officeChair(); c.position.set(0.05, 0, 0.62); c.rotation.y = Math.PI + 0.22; g.add(c);
  return g;
}
function drone() {
  const g = new THREE.Group();
  g.add(rbox(0.34, 0.09, 0.42, M.white, 0.04));
  g.add(at(rbox(0.2, 0.05, 0.24, M.black, 0.02), 0, 0.06, 0));
  const props = [];
  for (const [x, z] of [[0.32, 0.32], [-0.32, 0.32], [0.32, -0.32], [-0.32, -0.32]]) {
    const arm = rbox(0.42, 0.03, 0.05, M.white, 0.012); arm.position.set(x / 2, 0, z / 2); arm.rotation.y = Math.atan2(-z, x); g.add(arm);
    g.add(at(cyl(0.04, 0.04, 0.06, M.black, 16), x, 0.03, z));
    const p = rbox(0.34, 0.005, 0.035, M.black, 0.002); p.position.set(x, 0.068, z); g.add(p); props.push(p);
  }
  const cam = at(new THREE.Mesh(new THREE.SphereGeometry(0.05, 24, 16), M.black), 0, -0.07, 0.17); g.add(cam);
  for (const x of [-0.12, 0.12]) g.add(at(rbox(0.02, 0.12, 0.3, M.black, 0.008), x, -0.1, 0));
  g.userData.props = props;
  return g;
}

/* ---------- models ---------- */
const models = {};
function loadModel(name, key) {
  gltfLoader.load(`${A}models/${name}/${name}.gltf`, (gl) => {
    gl.scene.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } });
    models[key] = gl.scene;
  });
}

/* ---------- brand logo "A" in Ancilient colours ---------- */
function ribbonCurves() {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  return [
    new THREE.CatmullRomCurve3([V(0.35, -0.95, 0.35), V(1.05, -1.32, 0.15), V(1.62, -1.12, -0.05), V(1.35, -0.45, -0.15), V(0.55, 0.85, 0.05), V(0.1, 1.55, 0.25), V(-0.35, 1.45, 0.15), V(-0.85, 0.55, -0.05), V(-1.55, -0.9, 0.1), V(-1.45, -1.35, 0.35), V(-0.9, -1.2, 0.5)]),
    new THREE.CatmullRomCurve3([V(-1.25, -1.15, 0.55), V(-0.5, -0.55, 0.7), V(0.35, -0.08, 0.45), V(0.95, -0.25, 0.1), V(1.4, -0.95, -0.25)]),
  ];
}
function brandA() {
  const blue = new THREE.MeshPhysicalMaterial({ color: 0xffffff, vertexColors: true, metalness: 0.35, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.04, iridescence: 0.15, side: THREE.DoubleSide });
  const silver = new THREE.MeshPhysicalMaterial({ color: 0xe8eaee, metalness: 1, roughness: 0.1, clearcoat: 1, side: THREE.DoubleSide });
  const g = new THREE.Group();
  const [loop, bar] = ribbonCurves();
  const a = new THREE.Mesh(ribbonGeometry(loop, { width: 0.46, thick: 0.06, segs: small ? 220 : 420, twist: 0.5, colors: [0x0a3dff, 0x14c8ff] }), blue);
  const b = new THREE.Mesh(ribbonGeometry(bar, { width: 0.34, thick: 0.05, segs: small ? 110 : 200, twist: -0.9 }), silver);
  a.castShadow = b.castShadow = true;
  g.add(a, b);
  return g;
}

/* ---------- the office ---------- */
function buildOffice(scene, cityTex, logoTex) {
  const W = 24, D = 18, H = 3.4;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), M.floor); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W, D), M.ceiling); ceil.rotation.x = Math.PI / 2; ceil.position.y = H; scene.add(ceil);
  scene.add(at(box(0.2, H, D, M.wall), -W / 2 - 0.1, H / 2, 0));
  scene.add(at(box(0.2, H, D, M.wall), W / 2 + 0.1, H / 2, 0));
  // skirting
  scene.add(at(box(0.02, 0.08, D, M.black), -W / 2 + 0.01, 0.04, 0)); scene.add(at(box(0.02, 0.08, D, M.black), W / 2 - 0.01, 0.04, 0));

  // floor-to-ceiling glazing with a night city outside
  const back = new THREE.Group(); back.position.z = -D / 2; scene.add(back);
  for (let x = -W / 2; x <= W / 2 + 0.01; x += 2) back.add(at(box(0.06, H, 0.1, M.frame), x, H / 2, 0));
  back.add(at(box(W, 0.08, 0.12, M.frame), 0, 0.04, 0)); back.add(at(box(W, 0.1, 0.12, M.frame), 0, H - 0.05, 0));
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(W, H), M.glass); pane.position.set(0, H / 2, 0.02); back.add(pane);
  const city = new THREE.Mesh(new THREE.CylinderGeometry(40, 40, 36, 48, 1, true, Math.PI * 0.62, Math.PI * 0.76),
    new THREE.MeshBasicMaterial({ map: cityTex, side: THREE.BackSide, toneMapped: false }));
  city.position.set(0, 3, 8); scene.add(city);

  // recessed linear light panels
  const panels = small ? [[-4, -3.4], [2.6, -3.4], [0, 3.2]] : [[-4, -3.4], [2.6, -3.4], [7.6, -3.4], [0, 3.2], [-8.6, -6]];
  for (const [x, z] of panels) {
    scene.add(at(box(2.5, 0.02, 0.6, M.black), x, H - 0.005, z));
    const p = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.5), M.panel); p.rotation.x = Math.PI / 2; p.position.set(x, H - 0.017, z); scene.add(p);
    const l = new THREE.RectAreaLight(0xfff0dc, 6, 2.4, 0.5); l.position.set(x, H - 0.02, z); l.lookAt(x, 0, z); scene.add(l);
  }

  // reception: dark oak desk, warm plaster feature wall with the real logo
  scene.add(at(rbox(3.4, 1.05, 0.7, M.oakDark, 0.02), 0, 0.525, 5.2));
  scene.add(at(rbox(3.5, 0.04, 0.8, M.white, 0.01), 0, 1.07, 5.2));
  scene.add(at(box(0.02, 0.04, 3.3, M.panel), 0, 0.03, 5.56).rotateY(Math.PI / 2));
  scene.add(at(box(7.2, H, 0.2, M.wallWarm), 0, H / 2, 9));
  const logo = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2 * 246 / 900), new THREE.MeshStandardMaterial({ map: logoTex, transparent: true, roughness: 0.4, metalness: 0.2 }));
  logo.position.set(0, 2.2, 8.88); logo.rotation.y = Math.PI; scene.add(logo);
  const wash = new THREE.SpotLight(0xfff2e0, 18, 7, 0.75, 0.7, 1.4); wash.position.set(0, H - 0.1, 7.6); wash.target.position.set(0, 1.6, 8.9); scene.add(wash, wash.target);

  // sculpture on a white plinth with a spotlight
  scene.add(at(rbox(0.9, 0.95, 0.9, M.white, 0.02), 0, 0.475, 2.4));
  const sculpt = brandA(); sculpt.scale.setScalar(0.42); sculpt.position.set(0, 1.62, 2.4); scene.add(sculpt);
  const spot = new THREE.SpotLight(0xffffff, 40, 8, 0.42, 0.55, 1.5); spot.position.set(1.2, H - 0.1, 3.4); spot.target.position.set(0, 1.5, 2.4);
  spot.castShadow = !small; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -0.0004; scene.add(spot, spot.target);

  // Qhopp desks (left)
  [[-4.6, -2.6], [-2.6, -2.6], [-4.6, -4.8], [-2.6, -4.8]].forEach(([x, z], i) => {
    const d = desk(i === 0 ? S.qhopp : S.code, { second: i === 0 ? S.code : null, lamp: i === 1 }); d.position.set(x, 0, z); scene.add(d);
  });
  // Brunchy desks (centre-right)
  [[1.6, -2.6], [3.6, -2.6], [1.6, -4.8]].forEach(([x, z], i) => {
    const d = desk(i === 0 ? S.brunchy : S.code, { lamp: i === 2 }); d.position.set(x, 0, z); scene.add(d);
  });
  // HoverX lab (right)
  scene.add(at(cyl(1.3, 1.3, 0.03, M.pad, 64), 7.4, 0.015, -3.4));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.08, 0.012, 8, 120), M.ringLight); ring.rotation.x = Math.PI / 2; ring.position.set(7.4, 0.035, -3.4); scene.add(ring);
  const dr = drone(); dr.scale.setScalar(1.6); dr.position.set(7.4, 1.3, -3.4); scene.add(dr);
  const hx = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.4625), screenMat(S.hoverx)); hx.position.set(11.93, 1.75, -3.4); hx.rotation.y = -Math.PI / 2; scene.add(hx);
  scene.add(at(rbox(0.04, 1.52, 2.66, M.black, 0.01), 11.97, 1.75, -3.4));
  const bench = desk(S.hoverx, { second: S.code }); bench.position.set(8.2, 0, -0.6); bench.rotation.y = Math.PI; scene.add(bench);

  // glass meeting room (back-left)
  const mr = new THREE.Group(); mr.position.set(-8.6, 0, -6.4); scene.add(mr);
  mr.add(at(rbox(2.6, 0.05, 1.2, M.oak, 0.02), 0, 0.74, 0)); mr.add(at(cyl(0.05, 0.05, 0.72, M.chrome), -0.8, 0.36, 0)); mr.add(at(cyl(0.05, 0.05, 0.72, M.chrome), 0.8, 0.36, 0));
  [[-0.8, 0.85], [0.8, 0.85], [-0.8, -0.85], [0.8, -0.85]].forEach(([x, z]) => { const c = officeChair(); c.position.set(x, 0, z); c.rotation.y = z > 0 ? Math.PI : 0; mr.add(c); });
  mr.add(at(box(0.02, H, 3.6, M.glass), 2.0, H / 2, 0.4)); mr.add(at(box(3.4, H, 0.02, M.glass), 0.3, H / 2, 2.2));
  mr.add(at(box(0.04, H, 0.04, M.frame), 2.0, H / 2, 2.2)); mr.add(at(box(3.4, 0.05, 0.05, M.frame), 0.3, H - 0.03, 2.2)); mr.add(at(box(0.05, 0.05, 3.6, M.frame), 2.0, H - 0.03, 0.4));

  return { sculpt, drone: dr };
}
function placeModels(scene) {
  const put = (key, x, z, ry = 0, s = 1) => { if (!models[key]) return; const m = models[key].clone(); m.position.set(x, 0, z); m.rotation.y = ry; m.scale.setScalar(s); scene.add(m); };
  [[-5.4, 5.2], [5.2, 5.0], [-0.4, -7.9], [10.9, -7.6], [-11.3, 1], [5.9, -7.6], [-6.3, -1.2], [10.9, 1.8]].forEach(([x, z], i) => put('plant', x, z, i, 4.2));
  put('sofa', 2.6, -7.9, 0, 1.3);
  put('table', 2.6, -6.7, Math.PI / 2, 1.1);
  put('armchair', 0.6, -6.6, Math.PI / 2 + 0.3, 1);
  put('armchair', 4.6, -6.6, -Math.PI / 2 - 0.3, 1);
}

/* ---------- scroll-driven camera ---------- */
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const SHOTS = [ // [progress, camera position, look-at]
  [0.00, V3(3.8, 2.4, 8.3), V3(-1.5, 1.2, -2)],
  [0.18, V3(1.7, 1.7, 4.8), V3(0, 1.55, 2.4)],
  [0.27, V3(-2.3, 1.7, 3.4), V3(-4.0, 1.3, -1.5)],
  [0.37, V3(-3.7, 1.45, -0.7), V3(-4.6, 1.3, -2.8)],
  [0.46, V3(-1.0, 1.6, 0.6), V3(1.0, 1.3, -2.8)],
  [0.55, V3(2.3, 1.45, -0.7), V3(1.6, 1.28, -2.8)],
  [0.64, V3(3.6, 1.65, 0.4), V3(6.2, 1.4, -3.2)],
  [0.73, V3(5.3, 1.65, -0.9), V3(7.6, 1.35, -3.5)],
  [0.88, V3(2.6, 1.75, 4.4), V3(0, 1.9, 8.9)],
  [1.00, V3(0.5, 2.0, 0.5), V3(0, 2.0, -12)],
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
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.25 : 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.95;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = !small; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.opacity = '0'; renderer.domElement.style.transition = 'opacity 1.2s ease';
  holder.appendChild(renderer.domElement);
  RectAreaLightUniformsLib.init();

  makeMaterials(); makeScreens();
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0f1110);
  const pmrem = new THREE.PMREMGenerator(renderer);
  new RGBELoader(manager).load(`${A}env/brown_photostudio_02_1k.hdr`, (hdr) => { scene.environment = pmrem.fromEquirectangular(hdr).texture; hdr.dispose(); });
  scene.environmentIntensity = 0.45;
  scene.add(new THREE.HemisphereLight(0xfff3e2, 0x3a3026, 0.35));
  const key = new THREE.DirectionalLight(0xfff1de, 0.9); key.position.set(-6, 9, 6); key.target.position.set(0, 0, -2);
  if (!small) { key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -13, right: 13, top: 11, bottom: -11, near: 1, far: 30 }); key.shadow.bias = -0.0003; key.shadow.normalBias = 0.02; key.shadow.radius = 4; }
  scene.add(key, key.target);

  const cityTex = skylineTex();
  const logoTex = texLoader.load('assets/logos/ancilient.png'); logoTex.colorSpace = THREE.SRGBColorSpace; logoTex.anisotropy = 8;
  loadModel('potted_plant_04', 'plant'); loadModel('desk_lamp_arm_01', 'lamp');
  if (!small) { loadModel('sofa_02', 'sofa'); loadModel('modern_coffee_table_01', 'table'); loadModel('modern_arm_chair_01', 'armchair'); }

  let sculpt = null, dr = null, ready = false;
  const show = () => { if (ready) return; ready = true; const o = buildOffice(scene, cityTex, logoTex); sculpt = o.sculpt; dr = o.drone; placeModels(scene); renderer.domElement.style.opacity = '1'; };
  manager.onLoad = show;
  setTimeout(show, 6000);

  const camera = new THREE.PerspectiveCamera(48, 1, 0.05, 120);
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
    if (!reduce) { camera.position.x += mx * 0.2; camera.position.y -= my * 0.1; }
    camera.lookAt(look);
    if (sculpt) sculpt.rotation.y = reduce ? 0.4 : t * 0.3;
    if (dr) {
      dr.position.y = 1.3 + (reduce ? 0 : Math.sin(t * 1.6) * 0.06) + prog * 0.2;
      dr.rotation.y = reduce ? 0 : Math.sin(t * 0.4) * 0.3;
      if (!reduce) dr.userData.props.forEach((p, i) => { p.rotation.y = t * 40 * (i % 2 ? 1 : -1); });
    }
    if (ready) renderer.render(scene, camera);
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
