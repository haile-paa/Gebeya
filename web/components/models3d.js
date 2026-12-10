// web/components/models3d.js
// Premade parametric 3D models. Each builder returns a THREE.Group sized to fit a ~1.9 unit box.
// Materials flagged with userData.tint take the finish colour the seller picks.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

function mat(color, o = {}) {
  const m = new THREE.MeshStandardMaterial({
    color,
    metalness: o.metalness ?? 0.1,
    roughness: o.roughness ?? 0.6,
    flatShading: Boolean(o.flat),
    envMapIntensity: o.env ?? 1,
  });
  if (o.tint) m.userData.tint = true;
  return m;
}

function put(group, geo, material, pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1]) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(...pos);
  m.rotation.set(...rot);
  m.scale.set(...scale);
  group.add(m);
  return m;
}

function roundedRect(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function slab(shape, depth, bevel = 0.02) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 4,
    curveSegments: 16,
  });
  g.translate(0, 0, -depth / 2);
  return g;
}

function normalize(inner) {
  const box = new THREE.Box3().setFromObject(inner);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  inner.position.sub(center);
  const outer = new THREE.Group();
  outer.add(inner);
  outer.scale.setScalar(1.9 / Math.max(size.x, size.y, size.z));
  return outer;
}

function gem(group, y, size = 0.2) {
  const g = new THREE.OctahedronGeometry(size, 0);
  const m = new THREE.MeshStandardMaterial({ color: '#F6F4EE', metalness: 0.15, roughness: 0.04, flatShading: true, envMapIntensity: 2.4 });
  return put(group, g, m, [0, y, 0], [0, Math.PI / 4, 0], [1, 1.25, 1]);
}

const BUILDERS = {
  phone() {
    const g = new THREE.Group();
    const W = 0.9;
    const H = 1.85;
    const D = 0.1;
    put(g, slab(roundedRect(W, H, 0.14), D, 0.012), mat('#D9622B', { metalness: 0.75, roughness: 0.28, tint: true }));
    put(g, new THREE.ShapeGeometry(roundedRect(W - 0.05, H - 0.05, 0.12)), mat('#050506', { metalness: 0.3, roughness: 0.08 }), [0, 0, D / 2 + 0.015]);
    put(g, new THREE.ShapeGeometry(roundedRect(0.26, 0.07, 0.035)), mat('#000000', { roughness: 0.3 }), [0, H / 2 - 0.12, D / 2 + 0.018]);
    const plate = put(g, slab(roundedRect(0.52, 0.52, 0.1), 0.03, 0.01), mat('#D9622B', { metalness: 0.6, roughness: 0.3, tint: true }), [-0.14, H / 2 - 0.36, -D / 2 - 0.03]);
    plate.material.userData.tint = true;
    const rim = mat('#9A9CA2', { metalness: 1, roughness: 0.25 });
    const glass = mat('#0A0A12', { metalness: 0.4, roughness: 0.05 });
    [[-0.27, H / 2 - 0.23], [-0.01, H / 2 - 0.23], [-0.14, H / 2 - 0.49]].forEach(([x, y]) => {
      put(g, new THREE.CylinderGeometry(0.1, 0.1, 0.05, 32), rim, [x, y, -D / 2 - 0.065], [Math.PI / 2, 0, 0]);
      put(g, new THREE.CylinderGeometry(0.07, 0.07, 0.056, 32), glass, [x, y, -D / 2 - 0.068], [Math.PI / 2, 0, 0]);
    });
    put(g, new THREE.SphereGeometry(0.03, 16, 16), mat('#F6F4EE', { roughness: 0.2 }), [0.15, H / 2 - 0.2, -D / 2 - 0.05]);
    return normalize(g);
  },

  headphones() {
    const g = new THREE.Group();
    const m = mat('#1B1B1D', { metalness: 0.4, roughness: 0.4, tint: true });
    put(g, new THREE.TorusGeometry(0.78, 0.055, 16, 64, Math.PI), m, [0, 0, 0]);
    [-0.78, 0.78].forEach((x) => {
      put(g, new THREE.CylinderGeometry(0.34, 0.34, 0.24, 40), m, [x, -0.02, 0], [0, 0, Math.PI / 2]);
      put(g, new THREE.TorusGeometry(0.3, 0.07, 16, 40), mat('#2A241E', { roughness: 0.9 }), [x + (x > 0 ? -0.14 : 0.14), -0.02, 0], [0, Math.PI / 2, 0]);
    });
    return normalize(g);
  },

  ring() {
    const g = new THREE.Group();
    const gold = mat('#D4AF37', { metalness: 1, roughness: 0.18, tint: true });
    put(g, new THREE.TorusGeometry(0.6, 0.085, 28, 72), gold);
    put(g, new THREE.CylinderGeometry(0.17, 0.1, 0.16, 8), gold, [0, 0.64, 0]);
    gem(g, 0.84, 0.2);
    return normalize(g);
  },

  necklace() {
    const g = new THREE.Group();
    const gold = mat('#D4AF37', { metalness: 1, roughness: 0.2, tint: true });
    const links = [];
    const n = 90;
    for (let i = 0; i < n; i++) {
      const t = (i / n) * Math.PI * 2;
      const x = Math.sin(t) * 0.95;
      const y = Math.cos(t) * 1.15;
      const tangent = Math.atan2(Math.cos(t) * 0.95, -Math.sin(t) * 1.15);
      const link = new THREE.TorusGeometry(0.04, 0.009, 6, 14);
      link.scale(1.5, 1, 1);
      if (i % 2) link.rotateX(Math.PI / 2);
      link.rotateZ(tangent);
      link.translate(x, y, 0);
      links.push(link);
    }
    put(g, mergeGeometries(links), gold);
    links.forEach((l) => l.dispose());
    put(g, new THREE.TorusGeometry(0.05, 0.012, 8, 20), gold, [0, -1.17, 0]);
    put(g, new THREE.CylinderGeometry(0.12, 0.07, 0.1, 8), gold, [0, -1.28, 0]);
    gem(g, -1.5, 0.19);
    return normalize(g);
  },

  bangle() {
    const g = new THREE.Group();
    const gold = mat('#D4AF37', { metalness: 1, roughness: 0.18, tint: true });
    put(g, new THREE.TorusGeometry(0.8, 0.13, 28, 80), gold);
    put(g, new THREE.TorusGeometry(0.8, 0.134, 8, 80), mat('#16120E', { metalness: 0.4, roughness: 0.5 }), [0, 0, 0], [0, 0, 0], [1, 1, 0.18]);
    g.rotation.x = 1.0;
    const wrap = new THREE.Group();
    wrap.add(g);
    return normalize(wrap);
  },

  watch() {
    const g = new THREE.Group();
    const steel = mat('#C9CCD1', { metalness: 1, roughness: 0.22, tint: true });
    const dark = mat('#202022', { metalness: 0.2, roughness: 0.6 });
    put(g, new THREE.CylinderGeometry(0.55, 0.55, 0.16, 48), steel, [0, 0, 0], [Math.PI / 2, 0, 0]);
    put(g, new THREE.TorusGeometry(0.55, 0.03, 12, 56), steel, [0, 0, 0.08]);
    put(g, new THREE.CylinderGeometry(0.48, 0.48, 0.02, 48), mat('#101012', { metalness: 0.3, roughness: 0.25 }), [0, 0, 0.082], [Math.PI / 2, 0, 0]);
    const ticks = [];
    for (let i = 0; i < 12; i++) {
      const b = new THREE.BoxGeometry(0.025, i % 3 === 0 ? 0.1 : 0.05, 0.01);
      b.translate(0, 0.4, 0);
      b.rotateZ((i / 12) * Math.PI * 2);
      ticks.push(b);
    }
    put(g, mergeGeometries(ticks), mat('#F4F1EA', { roughness: 0.4 }), [0, 0, 0.096]);
    ticks.forEach((t) => t.dispose());
    put(g, new THREE.BoxGeometry(0.03, 0.34, 0.012), mat('#C2500F', { roughness: 0.4 }), [0.08, 0.1, 0.1], [0, 0, -0.5]);
    put(g, new THREE.BoxGeometry(0.04, 0.26, 0.012), mat('#F4F1EA', { roughness: 0.4 }), [-0.08, 0.06, 0.104], [0, 0, 0.9]);
    put(g, new THREE.CylinderGeometry(0.05, 0.05, 0.1, 16), steel, [0.58, 0.1, 0], [0, 0, Math.PI / 2]);
    put(g, new THREE.BoxGeometry(0.5, 0.75, 0.07), dark, [0, 0.9, -0.02]);
    put(g, new THREE.BoxGeometry(0.5, 0.75, 0.07), dark, [0, -0.9, -0.02]);
    return normalize(g);
  },

  sneaker() {
    const g = new THREE.Group();
    const depth = 0.62;
    const upper = new THREE.Shape();
    upper.moveTo(-1.1, 0.18);
    upper.lineTo(-1.12, 0.7);
    upper.quadraticCurveTo(-1.1, 0.92, -0.85, 0.9);
    upper.lineTo(-0.55, 0.76);
    upper.lineTo(-0.15, 0.98);
    upper.quadraticCurveTo(0.3, 0.72, 0.8, 0.44);
    upper.quadraticCurveTo(1.14, 0.34, 1.14, 0.18);
    upper.lineTo(-1.1, 0.18);
    put(g, slab(upper, depth, 0.1), mat('#F4F1EA', { roughness: 0.7, tint: true }));
    put(g, slab(roundedRect(2.36, 0.22, 0.1), depth + 0.04, 0.06), mat('#E8DDC8', { roughness: 0.85 }), [0, 0.08, 0]);
    const stripe = new THREE.Shape();
    stripe.moveTo(-0.7, 0.4);
    stripe.quadraticCurveTo(0, 0.3, 0.6, 0.62);
    stripe.lineTo(0.55, 0.7);
    stripe.quadraticCurveTo(0, 0.45, -0.7, 0.55);
    put(g, slab(stripe, 0.02, 0.01), mat('#C2500F', { roughness: 0.6 }), [0, 0, depth / 2 + 0.11]);
    put(g, slab(stripe, 0.02, 0.01), mat('#C2500F', { roughness: 0.6 }), [0, 0, -depth / 2 - 0.11]);
    const lace = mat('#16120E', { roughness: 0.9 });
    for (let i = 0; i < 4; i++) {
      put(g, new THREE.CylinderGeometry(0.025, 0.025, 0.5, 8), lace, [-0.05 + i * 0.2, 0.88 - i * 0.12, 0], [Math.PI / 2, 0, -0.5]);
    }
    return normalize(g);
  },

  tshirt() {
    const g = new THREE.Group();
    const s = new THREE.Shape();
    s.moveTo(-0.18, 0.5);
    s.lineTo(-0.5, 0.36);
    s.lineTo(-0.4, 0.12);
    s.lineTo(-0.28, 0.2);
    s.lineTo(-0.28, -0.5);
    s.lineTo(0.28, -0.5);
    s.lineTo(0.28, 0.2);
    s.lineTo(0.4, 0.12);
    s.lineTo(0.5, 0.36);
    s.lineTo(0.18, 0.5);
    s.quadraticCurveTo(0, 0.3, -0.18, 0.5);
    put(g, slab(s, 0.1, 0.05), mat('#1B1B1D', { roughness: 0.92, tint: true }));
    put(g, new THREE.TorusGeometry(0.17, 0.018, 8, 24, Math.PI), mat('#2A241E', { roughness: 0.95 }), [0, 0.5, 0.06], [0, 0, Math.PI], [1, 0.9, 1]);
    return normalize(g);
  },

  handbag() {
    const g = new THREE.Group();
    const body = new THREE.Shape();
    body.moveTo(-0.8, -0.6);
    body.lineTo(0.8, -0.6);
    body.lineTo(0.68, 0.5);
    body.lineTo(-0.68, 0.5);
    body.closePath();
    const leather = mat('#6B4A32', { roughness: 0.5, metalness: 0.05, tint: true });
    put(g, slab(body, 0.5, 0.07), leather);
    const flap = new THREE.Shape();
    flap.moveTo(-0.7, 0.5);
    flap.lineTo(0.7, 0.5);
    flap.lineTo(0.62, 0.0);
    flap.quadraticCurveTo(0, -0.12, -0.62, 0.0);
    flap.closePath();
    put(g, slab(flap, 0.02, 0.03), leather, [0, 0, 0.3]);
    put(g, new THREE.TorusGeometry(0.46, 0.04, 12, 40, Math.PI), leather, [0, 0.5, 0]);
    put(g, new THREE.CylinderGeometry(0.07, 0.07, 0.04, 24), mat('#D4AF37', { metalness: 1, roughness: 0.25 }), [0, 0.03, 0.35], [Math.PI / 2, 0, 0]);
    return normalize(g);
  },

  hair() {
    const g = new THREE.Group();
    const strands = [];
    const total = 46;
    for (let i = 0; i < total; i++) {
      const a = (i / total) * Math.PI * 2 * 3.1;
      const r = 0.06 + (i % 9) * 0.03;
      const phase = i * 0.9;
      const pts = [];
      for (let k = 0; k <= 14; k++) {
        const t = k / 14;
        const spread = 0.2 + t * 0.55;
        pts.push(new THREE.Vector3(Math.cos(a) * r * (1 + t * 1.1) + Math.sin(t * 7 + phase) * 0.05 * t * spread, 1 - t * 2.1, Math.sin(a) * r * (1 + t * 1.1) + Math.cos(t * 7 + phase) * 0.04 * t));
      }
      strands.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.03, 6, false));
    }
    put(g, mergeGeometries(strands), mat('#15110E', { roughness: 0.38, metalness: 0.15, tint: true }));
    strands.forEach((s) => s.dispose());
    put(g, new THREE.CylinderGeometry(0.2, 0.22, 0.14, 24), mat('#16120E', { roughness: 0.6 }), [0, 0.98, 0]);
    return normalize(g);
  },

  box() {
    const g = new THREE.Group();
    const m = mat('#E3D5B8', { roughness: 0.7, tint: true });
    put(g, slab(roundedRect(1.2, 1.0, 0.04), 1.2, 0.03), m, [0, -0.1, 0]);
    put(g, slab(roundedRect(1.3, 0.22, 0.04), 1.3, 0.03), m, [0, 0.5, 0]);
    const ribbon = mat('#16120E', { roughness: 0.4 });
    put(g, new THREE.BoxGeometry(0.14, 1.34, 1.34), ribbon, [0, 0.3, 0], [0, 0, 0], [1, 0.9, 1]);
    put(g, new THREE.BoxGeometry(1.34, 0.9, 0.14), ribbon, [0, 0.3, 0]);
    return normalize(g);
  },
};

export function buildPreset(id) {
  const build = BUILDERS[id] || BUILDERS.box;
  return build();
}

export function applyTint(object, hex) {
  const color = new THREE.Color(hex);
  object.traverse((o) => {
    if (o.isMesh && o.material && o.material.userData.tint) o.material.color.copy(color);
  });
}

export function disposeObject(object) {
  object.traverse((o) => {
    if (!o.isMesh) return;
    o.geometry.dispose();
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    mats.forEach((m) => {
      if (m.map) m.map.dispose();
      m.dispose();
    });
  });
}
