// web/lib/cutout.js
// Turns a transparent PNG (product with background removed) into a thick, rounded 3D slab:
// the alpha mask is blurred into a height field, so the middle of the product bulges forward and back.
import * as THREE from 'three';

const MASK_W = 128;

function boxBlur(src, w, h, radius) {
  const tmp = new Float32Array(src.length);
  const out = new Float32Array(src.length);
  const size = radius * 2 + 1;
  for (let y = 0; y < h; y++) {
    let acc = 0;
    for (let x = -radius; x <= radius; x++) acc += src[y * w + Math.min(w - 1, Math.max(0, x))];
    for (let x = 0; x < w; x++) {
      tmp[y * w + x] = acc / size;
      acc += src[y * w + Math.min(w - 1, x + radius + 1)] - src[y * w + Math.max(0, x - radius)];
    }
  }
  for (let x = 0; x < w; x++) {
    let acc = 0;
    for (let y = -radius; y <= radius; y++) acc += tmp[Math.min(h - 1, Math.max(0, y)) * w + x];
    for (let y = 0; y < h; y++) {
      out[y * w + x] = acc / size;
      acc += tmp[Math.min(h - 1, y + radius + 1) * w + x] - tmp[Math.max(0, y - radius) * w + x];
    }
  }
  return out;
}

export function buildCutout(img, { metalness = 0.12, roughness = 0.5 } = {}) {
  const maxSide = 1024;
  const k = Math.min(1, maxSide / Math.max(img.width, img.height));
  const fw = Math.max(1, Math.round(img.width * k));
  const fh = Math.max(1, Math.round(img.height * k));
  const full = document.createElement('canvas');
  full.width = fw;
  full.height = fh;
  const fctx = full.getContext('2d', { willReadFrequently: true });
  fctx.drawImage(img, 0, 0, fw, fh);
  const px = fctx.getImageData(0, 0, fw, fh).data;

  let minX = fw, minY = fh, maxX = 0, maxY = 0;
  for (let y = 0; y < fh; y++) {
    for (let x = 0; x < fw; x++) {
      if (px[(y * fw + x) * 4 + 3] > 24) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX <= minX || maxY <= minY) {
    minX = 0; minY = 0; maxX = fw - 1; maxY = fh - 1;
  }
  const pad = Math.round(Math.max(maxX - minX, maxY - minY) * 0.04);
  const cx = Math.max(0, minX - pad);
  const cy = Math.max(0, minY - pad);
  const cw = Math.min(fw - cx, maxX - minX + pad * 2 + 1);
  const ch = Math.min(fh - cy, maxY - minY + pad * 2 + 1);

  const crop = document.createElement('canvas');
  crop.width = cw;
  crop.height = ch;
  crop.getContext('2d').drawImage(full, cx, cy, cw, ch, 0, 0, cw, ch);

  const mw = MASK_W;
  const mh = Math.max(16, Math.round((MASK_W * ch) / cw));
  const small = document.createElement('canvas');
  small.width = mw;
  small.height = mh;
  const sctx = small.getContext('2d', { willReadFrequently: true });
  sctx.drawImage(crop, 0, 0, mw, mh);
  const sp = sctx.getImageData(0, 0, mw, mh).data;
  let mask = new Float32Array(mw * mh);
  for (let i = 0; i < mask.length; i++) mask[i] = sp[i * 4 + 3] > 127 ? 1 : 0;
  const r = Math.max(2, Math.round(mw * 0.045));
  for (let pass = 0; pass < 3; pass++) mask = boxBlur(mask, mw, mh, r);
  for (let i = 0; i < mask.length; i++) {
    const h = Math.min(1, Math.max(0, (mask[i] - 0.5) * 2));
    mask[i] = Math.sqrt(h);
  }

  const aspect = cw / ch;
  const W = aspect >= 1 ? 2 : 2 * aspect;
  const H = aspect >= 1 ? 2 / aspect : 2;
  const depth = 0.3 * Math.min(W, H) + 0.08;
  const gw = 90;
  const gh = Math.min(160, Math.max(24, Math.round(gw / aspect)));
  const geometry = new THREE.PlaneGeometry(W, H, gw, gh);
  const uv = geometry.attributes.uv;
  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const mx = Math.min(mw - 1, Math.round(uv.getX(i) * (mw - 1)));
    const my = Math.min(mh - 1, Math.round((1 - uv.getY(i)) * (mh - 1)));
    pos.setZ(i, mask[my * mw + mx] * depth);
  }
  geometry.computeVertexNormals();

  const texture = new THREE.CanvasTexture(crop);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;

  const front = new THREE.MeshStandardMaterial({ map: texture, alphaTest: 0.5, metalness, roughness });
  const back = new THREE.MeshStandardMaterial({ map: texture, alphaTest: 0.5, metalness, roughness, color: '#8f867a' });

  return {
    geometry,
    front,
    back,
    texture,
    dispose() {
      geometry.dispose();
      front.dispose();
      back.dispose();
      texture.dispose();
    },
  };
}
