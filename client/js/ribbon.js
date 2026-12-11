import * as THREE from 'three';

/* Sweep a thin rectangular section along a curve -> ribbon with twist and tapered ends. */
export function ribbonGeometry(curve, { width = 0.34, thick = 0.035, segs = 400, twist = 0, taper = 0.12, colors = null } = {}) {
  const frames = curve.computeFrenetFrames(segs, false);
  const pos = [], idx = [], col = [];
  const c0 = colors && new THREE.Color(colors[0]), c1 = colors && new THREE.Color(colors[1]), cc = new THREE.Color();
  const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs, p = curve.getPointAt(t);
    const ends = Math.min(1, t / taper, (1 - t) / taper);
    const w = width * (0.25 + 0.75 * Math.sin(Math.min(1, ends) * Math.PI / 2)) / 2;
    const a = twist * Math.sin(t * Math.PI);
    const n = frames.normals[i].clone().multiplyScalar(Math.cos(a)).add(frames.binormals[i].clone().multiplyScalar(Math.sin(a)));
    const b = frames.binormals[i].clone().multiplyScalar(Math.cos(a)).sub(frames.normals[i].clone().multiplyScalar(Math.sin(a)));
    for (const [cx, cy] of corners) {
      const v = p.clone().addScaledVector(b, cx * w).addScaledVector(n, cy * thick / 2);
      pos.push(v.x, v.y, v.z);
      if (colors) { cc.copy(c0).lerp(c1, 0.5 - 0.5 * Math.cos(t * Math.PI * 2)); col.push(cc.r, cc.g, cc.b); }
    }
  }
  for (let i = 0; i < segs; i++) for (let k = 0; k < 4; k++) {
    const a = i * 4 + k, b = i * 4 + (k + 1) % 4, c = a + 4, d = b + 4;
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  if (colors) g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

