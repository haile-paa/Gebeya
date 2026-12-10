// web/components/Product3DScene.js
'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import Env from '@/components/threeEnv';
import { imgUrl } from '@/lib/api';
import { buildCutout } from '@/lib/cutout';
import { tintObject } from '@/components/glbLoader';
import { usePresetObject } from '@/components/usePreset';

function PresetObject({ preset, color }) {
  const object = usePresetObject(preset);
  useEffect(() => {
    if (object && color) tintObject(object, color);
  }, [object, color]);
  return object ? <primitive object={object} /> : null;
}

function CutoutObject({ url, shopType }) {
  const [built, setBuilt] = useState(null);

  useEffect(() => {
    let alive = true;
    let made = null;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (!alive) return;
      const shiny = shopType === 'jewelry';
      made = buildCutout(img, { metalness: shiny ? 0.55 : 0.12, roughness: shiny ? 0.26 : 0.5 });
      setBuilt(made);
    };
    img.src = imgUrl(url);
    return () => {
      alive = false;
      if (made) made.dispose();
    };
  }, [url, shopType]);

  if (!built) return null;
  return (
    <group position={[0, 0, 0]}>
      <mesh geometry={built.geometry} material={built.front} />
      <mesh geometry={built.geometry} material={built.back} scale={[1, 1, -1]} />
    </group>
  );
}

function FloorShadow() {
  const tex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(64, 64, 4, 64, 64, 64);
    g.addColorStop(0, 'rgba(22,18,14,0.38)');
    g.addColorStop(1, 'rgba(22,18,14,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }, []);
  useEffect(() => () => tex.dispose(), [tex]);
  return (
    <mesh position={[0, -1.12, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[2.6, 2.6]} />
      <meshBasicMaterial map={tex} transparent depthWrite={false} />
    </mesh>
  );
}

function Stage({ mode, spin, calm, children }) {
  const group = useRef(null);
  const yaw = useRef(0);
  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const s = spin.current;
    if (s.pause) {
      s.last = state.clock.elapsedTime;
      s.pause = false;
    }
    if (!s.down && state.clock.elapsedTime - s.last > 2) {
      if (mode === 'cutout') s.target = calm ? 0 : Math.sin(state.clock.elapsedTime * 0.7) * 0.55;
      else if (!calm) s.target += delta * 0.55;
    }
    yaw.current = THREE.MathUtils.damp(yaw.current, s.target, 7, delta);
    g.rotation.y = yaw.current;
  });
  return <group ref={group}>{children}</group>;
}

export default function Product3DScene({ mode, preset, color, cutoutUrl, shopType, className = 'h-[480px]' }) {
  const spin = useRef({ target: mode === 'preset' ? -0.6 : 0, down: false, x: 0, last: 0, pause: false });
  const [calm, setCalm] = useState(false);

  useEffect(() => {
    setCalm(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  const clampTarget = (v) => (mode === 'cutout' ? THREE.MathUtils.clamp(v, -1.1, 1.1) : v);

  return (
    <div
      className={`relative w-full select-none overflow-hidden rounded-xl bg-gradient-to-b from-cream-50 to-cream-200 ${className}`}
      style={{ touchAction: 'pan-y', cursor: 'grab' }}
      role="img"
      aria-label="Interactive 3D view. Drag sideways to rotate."
      onPointerDown={(e) => {
        spin.current.down = true;
        spin.current.x = e.clientX;
      }}
      onPointerMove={(e) => {
        const s = spin.current;
        if (!s.down) return;
        s.target = clampTarget(s.target + (e.clientX - s.x) * 0.012);
        s.x = e.clientX;
      }}
      onPointerUp={() => {
        spin.current.down = false;
        spin.current.pause = true;
      }}
      onPointerLeave={() => {
        spin.current.down = false;
      }}
    >
      <Canvas dpr={[1, 2]} camera={{ position: [0, 0.15, 4.4], fov: 35 }} gl={{ antialias: true, alpha: true }}>
        <Env />
        <ambientLight intensity={0.35} />
        <directionalLight position={[3, 4, 5]} intensity={1.6} />
        <directionalLight position={[-4, 1, -3]} intensity={0.5} />
        <Stage mode={mode} spin={spin} calm={calm}>
          {mode === 'preset' ? <PresetObject preset={preset} color={color} /> : <CutoutObject url={cutoutUrl} shopType={shopType} />}
        </Stage>
        <FloorShadow />
      </Canvas>
      <p className="pointer-events-none absolute bottom-3 left-4 text-xs font-medium text-ink-600">Drag to rotate</p>
    </div>
  );
}
