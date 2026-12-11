/* Ancilient 3D layer (Three.js, vendored locally so it runs on Catalyst static hosting).
 *  - [data-scene="ribbon"]  : home hero sculpture, a brushed-metal ribbon "A" with orbit rings
 *  - [data-scene="rings"]   : light 3D contour rings for inner page heroes
 * Falls back to the 2D SVG contour if WebGL is unavailable. Honours prefers-reduced-motion.
 */
import * as THREE from 'three';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';
import { ribbonGeometry } from './ribbon.js';

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = window.matchMedia('(max-width: 700px)').matches;

function webglOK() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); }
  catch (e) { return false; }
}

function ringLines(count, color, opacity) {
  const group = new THREE.Group();
  for (let i = 0; i < count; i++) {
    const r = 1.4 + i * 0.42;
    const curve = new THREE.EllipseCurve(0, 0, r, r * 0.72, 0, Math.PI * 2);
    const g = new THREE.BufferGeometry().setFromPoints(curve.getPoints(160));
    const m = new THREE.LineBasicMaterial({ color, transparent: true, opacity: opacity * (1 - i / (count + 2)) });
    const l = new THREE.LineLoop(g, m);
    l.rotation.x = -1.15 + i * 0.03; l.rotation.z = i * 0.09;
    group.add(l);
  }
  return group;
}

function setup(el, kind) {
  const renderer = new THREE.WebGLRenderer({ antialias: !small, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  el.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0, kind === 'ribbon' ? 9 : 11);

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const rig = new THREE.Group(); scene.add(rig);
  let sculpt = null, rings;

  if (kind === 'ribbon') {
    const silver = new THREE.MeshPhysicalMaterial({ color: 0xdcdde0, metalness: 1, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.12, side: THREE.DoubleSide });
    const champagne = new THREE.MeshPhysicalMaterial({ color: 0xd9c6a2, metalness: 1, roughness: 0.26, clearcoat: 0.8, clearcoatRoughness: 0.2, side: THREE.DoubleSide });
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    // Outer loop of the "A": rises to the apex and curls back in at the base.
    const loop = new THREE.CatmullRomCurve3([
      V(0.35, -0.95, 0.35), V(1.05, -1.32, 0.15), V(1.62, -1.12, -0.05), V(1.35, -0.45, -0.15),
      V(0.55, 0.85, 0.05), V(0.1, 1.55, 0.25), V(-0.35, 1.45, 0.15), V(-0.85, 0.55, -0.05),
      V(-1.55, -0.9, 0.1), V(-1.45, -1.35, 0.35), V(-0.9, -1.2, 0.5)
    ], false, 'catmullrom', 0.5);
    // Crossbar swoosh through the middle.
    const bar = new THREE.CatmullRomCurve3([
      V(-1.25, -1.15, 0.55), V(-0.5, -0.55, 0.7), V(0.35, -0.08, 0.45), V(0.95, -0.25, 0.1), V(1.4, -0.95, -0.25)
    ], false, 'catmullrom', 0.5);
    const segs = small ? 220 : 420;
    sculpt = new THREE.Group();
    sculpt.add(new THREE.Mesh(ribbonGeometry(loop, { width: 0.42, thick: 0.05, segs, twist: 0.5 }), silver));
    sculpt.add(new THREE.Mesh(ribbonGeometry(bar, { width: 0.32, thick: 0.045, segs: segs / 2, twist: -0.9 }), champagne));
    sculpt.position.y = 0.05;
    rig.add(sculpt);
    rings = ringLines(small ? 4 : 6, 0x8c8a82, 0.55);
    rings.position.y = -0.2;
    rig.add(rings);
    const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(3, 4, 5); scene.add(key);
    const rim = new THREE.DirectionalLight(0xd9cbb0, 1.0); rim.position.set(-4, -2, -3); scene.add(rim);
  } else {
    rings = ringLines(small ? 5 : 8, 0x8c8a82, 0.6);
    rig.add(rings);
  }

  function resize() {
    const w = el.clientWidth, h = el.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // keep the sculpture comfortably inside narrow viewports
    camera.position.z = (kind === 'ribbon' ? 9 : 11) * Math.max(1, 1.15 / camera.aspect);
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(el); resize();

  const target = { x: 0, y: 0 }, cur = { x: 0, y: 0 };
  window.addEventListener('pointermove', (e) => {
    target.x = (e.clientX / window.innerWidth) * 2 - 1;
    target.y = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  let visible = true;
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(el);

  const clock = new THREE.Clock();
  function frame() {
    const t = clock.getElapsedTime();
    const scrollK = Math.min(1, window.scrollY / Math.max(1, el.clientHeight));
    cur.x += (target.x - cur.x) * 0.05; cur.y += (target.y - cur.y) * 0.05;
    rig.rotation.y = cur.x * 0.45 + (reduce ? 0 : Math.sin(t * 0.25) * 0.18);
    rig.rotation.x = cur.y * 0.22 + scrollK * 0.35;
    if (sculpt) {
      sculpt.position.y = 0.05 + (reduce ? 0 : Math.sin(t * 0.8) * 0.06);
      sculpt.rotation.y = reduce ? 0 : t * 0.12;
      rig.position.y = scrollK * 0.8;
    }
    if (rings) rings.rotation.z = reduce ? 0 : t * 0.03;
    renderer.render(scene, camera);
  }
  function loop() { if (visible) frame(); if (!reduce) requestAnimationFrame(loop); }
  if (reduce) { frame(); window.addEventListener('pointermove', () => requestAnimationFrame(frame), { passive: true }); }
  else requestAnimationFrame(loop);
  el.classList.add('is-3d');
}

if (webglOK()) {
  document.querySelectorAll('[data-scene]').forEach(async (el) => {
    try {
      if (el.dataset.scene === 'office') { const { mountOffice } = await import('./office3d.js'); mountOffice(el); }
      else setup(el, el.dataset.scene);
    } catch (e) { console.warn('3D scene disabled', e); el.classList.add('no-3d'); }
  });
} else {
  document.querySelectorAll('[data-scene]').forEach((el) => el.classList.add('no-3d'));
}

/* 3D tilt for cards (pointer devices only). */
if (!reduce && window.matchMedia('(hover: hover)').matches) {
  document.querySelectorAll('.tilt').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(1000px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 8).toFixed(2)}deg) translateZ(0)`;
      card.style.setProperty('--mx', `${(x + 0.5) * 100}%`); card.style.setProperty('--my', `${(y + 0.5) * 100}%`);
    });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });
  });
}

/* Scroll parallax for elements with data-depth (e.g. 0.1 = slow, -0.1 = opposite). */
const depthEls = [...document.querySelectorAll('[data-depth]')];
if (!reduce && depthEls.length) {
  let ticking = false;
  const update = () => {
    const vh = window.innerHeight;
    depthEls.forEach((el) => {
      const r = el.getBoundingClientRect();
      const off = (r.top + r.height / 2 - vh / 2) * parseFloat(el.dataset.depth);
      el.style.translate = `0 ${off.toFixed(1)}px`;
    });
    ticking = false;
  };
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();
}
