// web/components/GalleryArt.js
// Framed abstract paintings drawn in code, shown on gallery slots that have no product yet.
'use client';

import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

const PALETTES = [
  ['#F2EADB', '#C2500F', '#16120E', '#E8B010'],
  ['#12324A', '#E8DDC8', '#D9663A', '#6FA8A0'],
  ['#E9D9C0', '#2F5D45', '#A3410A', '#1F1A15'],
  ['#2A1F3D', '#F26A0F', '#F2D7A0', '#B0486B'],
  ['#EFE6D2', '#1D57C2', '#C40C0C', '#16120E'],
  ['#3B2A1E', '#D8C9AB', '#0E8C99', '#E8873A'],
];

function paint(i) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 400;
  const x = c.getContext('2d');
  const [bg, a, b, d] = PALETTES[i % PALETTES.length];
  const circle = (cx, cy, r, col) => {
    x.fillStyle = col;
    x.beginPath();
    x.arc(cx, cy, r, 0, Math.PI * 2);
    x.fill();
  };
  x.fillStyle = bg;
  x.fillRect(0, 0, 512, 400);
  if (i % 3 === 0) {
    // sun over hills
    circle(340, 140, 75, a);
    [[b, 270], [d, 320]].forEach(([col, y]) => {
      x.fillStyle = col;
      x.beginPath();
      x.moveTo(0, y);
      x.bezierCurveTo(140, y - 110, 300, y + 70, 512, y - 50);
      x.lineTo(512, 400);
      x.lineTo(0, 400);
      x.fill();
    });
  } else if (i % 3 === 1) {
    // blocks and circle
    x.fillStyle = a;
    x.fillRect(50, 60, 170, 280);
    x.fillStyle = d;
    x.fillRect(250, 220, 210, 120);
    circle(330, 140, 80, b);
  } else {
    // arches
    [190, 140, 90, 45].forEach((r, k) => circle(256, 360, r, [a, b, d, bg][k]));
    x.fillStyle = bg;
    x.fillRect(0, 360, 512, 40);
    circle(90, 80, 30, a);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export default function GalleryArt({ index, width, height, S }) {
  const tex = useMemo(() => paint(index), [index]);
  useEffect(() => () => tex.dispose(), [tex]);
  return (
    <>
      <mesh geometry={S.box} material={S.ink} position={[0, 0, -0.02]} scale={[width, height, 0.06]} />
      <mesh geometry={S.plane} position={[0, 0, 0.015]} scale={[width - 0.08, height - 0.08, 1]}>
        <meshBasicMaterial color="#F7F1E4" toneMapped={false} />
      </mesh>
      <mesh geometry={S.plane} position={[0, 0, 0.02]} scale={[width - 0.22, height - 0.22, 1]}>
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
    </>
  );
}
