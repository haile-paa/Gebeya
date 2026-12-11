// web/components/GalleryPieces.js
// The three gallery pieces: lion statue, Mona Lisa and the line-art set.
'use client';

import { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { loadGlb } from '@/components/glbLoader';

const LION = { file: '/models/lion.glb' };

function useImage(url) {
  const [tex, setTex] = useState(null);
  useEffect(() => {
    let alive = true;
    const t = new THREE.TextureLoader().load(url, (loaded) => alive && setTex(loaded));
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return () => {
      alive = false;
      t.dispose();
    };
  }, [url]);
  return tex;
}

export default function GalleryPieces({ S, onSelect }) {
  const mona = useImage('/gallery/monalisa.webp');
  const decor = useImage('/gallery/decor.webp');
  const [model, setModel] = useState(null);

  useEffect(() => {
    let alive = true;
    loadGlb(LION).then(
      (m) => alive && setModel(m),
      (err) => console.warn('Lion model failed to load', err)
    );
    return () => {
      alive = false;
    };
  }, []);
  const lion = useMemo(() => model && model.clone(true), [model]);

  return (
    <group onClick={(e) => { e.stopPropagation(); if (e.delta < 6) onSelect(); }}>
      {/* lion on a shelf */}
      {lion && (
        <group position={[-1.7, 2.05, 0.55]} scale={1.6 / 1.9}>
          <primitive object={lion} />
        </group>
      )}
      <mesh geometry={S.box} material={S.wood} position={[-1.7, 1.21, 0.42]} scale={[0.95, 0.07, 0.84]} />

      {/* Mona Lisa in a gold frame */}
      {mona && (
        <group position={[-0.45, 2.05, 0.08]}>
          <mesh geometry={S.box} scale={[1.28, 1.84, 0.1]}>
            <meshStandardMaterial color="#B8903F" metalness={0.6} roughness={0.4} />
          </mesh>
          <mesh geometry={S.plane} position={[0, 0, 0.056]} scale={[1.13, 1.69, 1]}>
            <meshBasicMaterial map={mona} toneMapped={false} />
          </mesh>
        </group>
      )}

      {/* line-art set */}
      {decor && (
        <mesh geometry={S.plane} position={[1.32, 2.05, 0.06]} scale={[2.1, 2.1 * (253 / 587), 1]}>
          <meshBasicMaterial map={decor} transparent toneMapped={false} />
        </mesh>
      )}
    </group>
  );
}
