// web/components/GalleryRoomScene.js
'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ArrowDown, ArrowUp, LocateFixed } from 'lucide-react';
import Env from '@/components/threeEnv';
import { imgUrl } from '@/lib/api';

const HALF_W = 3;
const WALL_H = 3.6;
const SPACING = 3.4;
const EYE = 1.65;
const ART_Y = 1.75;
const MAX_ART = 2.4;
const MAX_ENTRIES = 40;

function layoutEntries(products) {
  const list = products.slice(0, MAX_ENTRIES);
  const length = Math.max(10, Math.ceil(list.length / 2) * SPACING + 7);
  const entries = list.map((p, i) => {
    const wcm = p.art?.widthCm || 60;
    const hcm = p.art?.heightCm || 80;
    const k = Math.min(1, MAX_ART / (Math.max(wcm, hcm) / 40));
    return {
      product: p,
      index: i,
      left: i % 2 === 0,
      z: length / 2 - 4 - Math.floor(i / 2) * SPACING,
      w: (wcm / 40) * k,
      h: (hcm / 40) * k,
      framed: p.art ? p.art.framed !== false : true,
    };
  });
  return { entries, length };
}

function textTexture(width, height, draw) {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  draw(c.getContext('2d'), width, height);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function fit(ctx, text, maxWidth) {
  const width = ctx.measureText(text).width;
  if (width <= maxWidth) return text;
  return `${text.slice(0, Math.max(4, Math.floor(text.length * (maxWidth / width)) - 3))}...`;
}

function Piece({ entry, shared, hoverRef, movedRef, onPick }) {
  const group = useRef(null);
  const [tex, setTex] = useState(null);
  const { product, w, h, framed, left } = entry;
  const url = product.images && product.images[0];

  useEffect(() => {
    if (!url) return undefined;
    let alive = true;
    let loaded = null;
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin('anonymous');
    loader.load(imgUrl(url), (t) => {
      if (!alive) {
        t.dispose();
        return;
      }
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      const frameAspect = w / h;
      const imgAspect = t.image.width / t.image.height;
      if (imgAspect > frameAspect) {
        t.repeat.x = frameAspect / imgAspect;
        t.offset.x = (1 - t.repeat.x) / 2;
      } else {
        t.repeat.y = imgAspect / frameAspect;
        t.offset.y = (1 - t.repeat.y) / 2;
      }
      loaded = t;
      setTex(t);
    });
    return () => {
      alive = false;
      if (loaded) loaded.dispose();
    };
  }, [url, w, h]);

  const plaque = useMemo(
    () =>
      textTexture(512, 144, (ctx, cw, ch) => {
        ctx.fillStyle = '#FAF5EA';
        ctx.fillRect(0, 0, cw, ch);
        ctx.strokeStyle = 'rgba(22,18,14,0.25)';
        ctx.strokeRect(1, 1, cw - 2, ch - 2);
        ctx.fillStyle = '#16120E';
        ctx.font = '700 34px sans-serif';
        ctx.fillText(fit(ctx, product.title, cw - 40), 20, 48);
        ctx.fillStyle = '#51483E';
        ctx.font = '400 24px sans-serif';
        const line2 = [product.art?.artist, product.art?.year || ''].filter(Boolean).join(', ');
        if (line2) ctx.fillText(fit(ctx, line2, cw - 40), 20, 84);
        const line3 = [product.art?.medium, product.art?.widthCm && product.art?.heightCm ? `${product.art.widthCm} x ${product.art.heightCm} cm` : ''].filter(Boolean).join(', ');
        if (line3) ctx.fillText(fit(ctx, line3, cw - 40), 20, 118);
      }),
    [product]
  );
  useEffect(() => () => plaque.dispose(), [plaque]);

  const matW = framed ? 0.07 : 0;
  const bar = framed ? 0.07 : 0.015;
  const outerW = w + 2 * matW + 2 * bar;
  const outerH = h + 2 * matW + 2 * bar;

  useFrame((_, delta) => {
    const g = group.current;
    if (!g) return;
    g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, hoverRef.current === entry.index ? 1.025 : 1, 10, delta));
  });

  return (
    <group
      ref={group}
      position={[left ? -HALF_W + 0.01 : HALF_W - 0.01, ART_Y, entry.z]}
      rotation={[0, left ? Math.PI / 2 : -Math.PI / 2, 0]}
      onPointerOver={(e) => {
        e.stopPropagation();
        hoverRef.current = entry.index;
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        hoverRef.current = -1;
        document.body.style.cursor = '';
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (movedRef.current < 6) onPick(entry);
      }}
    >
      <mesh geometry={shared.plane} material={shared.shadow} position={[0, -0.06, 0.004]} scale={[outerW * 1.3, outerH * 1.3, 1]} />
      <mesh position={[0, 0, 0.04]} scale={[outerW, outerH, 0.08]} geometry={shared.box} material={shared.ink} />
      {framed && <mesh geometry={shared.plane} material={shared.matte} position={[0, 0, 0.0805]} scale={[w + 2 * matW, h + 2 * matW, 1]} />}
      <mesh geometry={shared.plane} position={[0, 0, 0.082]} scale={[w, h, 1]}>
        {tex ? <meshBasicMaterial map={tex} toneMapped={false} /> : <meshBasicMaterial color="#E8DDC8" />}
      </mesh>
      <mesh geometry={shared.plane} position={[0, -(outerH / 2 + 0.26), 0.012]} scale={[0.85, 0.24, 1]}>
        <meshBasicMaterial map={plaque} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Room({ length, shopName, shared }) {
  const sign = useMemo(
    () =>
      textTexture(1024, 256, (ctx, cw, ch) => {
        ctx.fillStyle = '#FAF5EA';
        ctx.fillRect(0, 0, cw, ch);
        ctx.fillStyle = '#16120E';
        ctx.textAlign = 'center';
        ctx.font = '800 96px sans-serif';
        ctx.fillText(fit(ctx, shopName, cw - 80), cw / 2, 130);
        ctx.fillStyle = '#C2500F';
        ctx.font = '600 40px sans-serif';
        ctx.fillText('Gallery', cw / 2, 200);
      }),
    [shopName]
  );
  useEffect(() => () => sign.dispose(), [sign]);

  const rows = Math.ceil((length - 7) / SPACING);
  const lights = [];
  for (let r = 0; r < rows; r++) {
    const z = length / 2 - 4 - r * SPACING;
    lights.push(
      <group key={r} position={[0, WALL_H - 0.1, z]}>
        <mesh geometry={shared.can} material={shared.ink} position={[-1.7, 0, 0]} />
        <mesh geometry={shared.disc} material={shared.glow} position={[-1.7, -0.08, 0]} rotation={[Math.PI / 2, 0, 0]} />
        <mesh geometry={shared.can} material={shared.ink} position={[1.7, 0, 0]} />
        <mesh geometry={shared.disc} material={shared.glow} position={[1.7, -0.08, 0]} rotation={[Math.PI / 2, 0, 0]} />
      </group>
    );
  }

  return (
    <group>
      <mesh geometry={shared.plane} material={shared.floor} position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[HALF_W * 2, length, 1]} />
      <mesh geometry={shared.plane} material={shared.rug} position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.5, length - 1.5, 1]} />
      <mesh geometry={shared.plane} material={shared.ceiling} position={[0, WALL_H, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[HALF_W * 2, length, 1]} />
      <mesh geometry={shared.plane} material={shared.wall} position={[-HALF_W, WALL_H / 2, 0]} rotation={[0, Math.PI / 2, 0]} scale={[length, WALL_H, 1]} />
      <mesh geometry={shared.plane} material={shared.wall} position={[HALF_W, WALL_H / 2, 0]} rotation={[0, -Math.PI / 2, 0]} scale={[length, WALL_H, 1]} />
      <mesh geometry={shared.plane} material={shared.wallEnd} position={[0, WALL_H / 2, -length / 2]} scale={[HALF_W * 2, WALL_H, 1]} />
      <mesh geometry={shared.plane} material={shared.wallEnd} position={[0, WALL_H / 2, length / 2]} rotation={[0, Math.PI, 0]} scale={[HALF_W * 2, WALL_H, 1]} />
      <mesh geometry={shared.box} material={shared.ink} position={[-HALF_W + 0.02, 0.07, 0]} scale={[0.04, 0.14, length]} />
      <mesh geometry={shared.box} material={shared.ink} position={[HALF_W - 0.02, 0.07, 0]} scale={[0.04, 0.14, length]} />
      <mesh geometry={shared.plane} position={[0, 2.35, -length / 2 + 0.01]} scale={[4, 1, 1]}>
        <meshBasicMaterial map={sign} toneMapped={false} />
      </mesh>
      {lights}
    </group>
  );
}

function Walker({ ctl, bounds }) {
  useFrame((state, delta) => {
    const c = ctl.current;
    c.tz = THREE.MathUtils.clamp(c.tz, bounds.min, bounds.max);
    c.tyaw = THREE.MathUtils.clamp(c.tyaw, -1.4, 1.4);
    c.z = THREE.MathUtils.damp(c.z, c.tz, 4, delta);
    c.yaw = THREE.MathUtils.damp(c.yaw, c.tyaw, 6, delta);
    state.camera.position.z = c.z;
    state.camera.rotation.y = c.yaw;
  });
  return null;
}

export default function GalleryRoomScene({ shopName, products, onSelect, className = 'h-full' }) {
  const { entries, length } = useMemo(() => layoutEntries(products), [products]);
  const bounds = useMemo(() => ({ min: -length / 2 + 2.4, max: length / 2 - 1.2 }), [length]);
  const start = length / 2 - 1.4;
  const ctl = useRef({ z: start, tz: start, yaw: 0, tyaw: 0 });
  const hoverRef = useRef(-1);
  const movedRef = useRef(0);
  const drag = useRef({ down: false, x: 0, y: 0 });
  const box = useRef(null);

  const shared = useMemo(() => {
    const shadowTex = textTexture(128, 128, (ctx) => {
      const g = ctx.createRadialGradient(64, 64, 20, 64, 64, 64);
      g.addColorStop(0, 'rgba(22,18,14,0.34)');
      g.addColorStop(1, 'rgba(22,18,14,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 128);
    });
    return {
      plane: new THREE.PlaneGeometry(1, 1),
      box: new THREE.BoxGeometry(1, 1, 1),
      can: new THREE.CylinderGeometry(0.09, 0.07, 0.16, 16),
      disc: new THREE.CircleGeometry(0.06, 16),
      shadowTex,
      ink: new THREE.MeshStandardMaterial({ color: '#16120E', roughness: 0.5 }),
      matte: new THREE.MeshBasicMaterial({ color: '#FAF5EA' }),
      glow: new THREE.MeshBasicMaterial({ color: '#FFF3D6' }),
      shadow: new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }),
      floor: new THREE.MeshStandardMaterial({ color: '#8E8164', roughness: 0.6, metalness: 0, envMapIntensity: 0.15, toneMapped: false }),
      rug: new THREE.MeshStandardMaterial({ color: '#A8430C', roughness: 0.95, envMapIntensity: 0.15, toneMapped: false }),
      ceiling: new THREE.MeshStandardMaterial({ color: '#2A241E', roughness: 0.9 }),
      wallEnd: new THREE.MeshStandardMaterial({ color: '#CDC4AF', roughness: 0.95, envMapIntensity: 0.15, toneMapped: false }),
      wall: new THREE.MeshStandardMaterial({ color: '#F6EEDD', roughness: 0.95, envMapIntensity: 0.15, toneMapped: false }),
    };
  }, []);

  useEffect(
    () => () => {
      Object.values(shared).forEach((v) => v.dispose && v.dispose());
    },
    [shared]
  );

  useEffect(() => {
    const el = box.current;
    if (!el) return undefined;
    const onWheel = (e) => {
      e.preventDefault();
      ctl.current.tz += e.deltaY * 0.012;
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', onWheel);
      document.body.style.cursor = '';
    };
  }, []);

  function pick(entry) {
    ctl.current.tz = entry.z;
    ctl.current.tyaw = entry.left ? 1.25 : -1.25;
    onSelect(entry.product);
  }

  const walk = (dz) => {
    ctl.current.tz += dz;
    ctl.current.tyaw = 0;
  };

  return (
    <div
      ref={box}
      className={`relative w-full select-none overflow-hidden bg-cream-200 ${className}`}
      style={{ touchAction: 'none', cursor: 'grab' }}
      tabIndex={0}
      role="application"
      aria-label="Virtual art gallery. Drag to look around, scroll or use the arrow keys to walk, click an artwork to see details."
      onKeyDown={(e) => {
        const k = e.key.toLowerCase();
        if (k === 'arrowup' || k === 'w') walk(-1.4);
        if (k === 'arrowdown' || k === 's') walk(1.4);
        if (k === 'arrowleft' || k === 'a') ctl.current.tyaw += 0.5;
        if (k === 'arrowright' || k === 'd') ctl.current.tyaw -= 0.5;
      }}
      onPointerDown={(e) => {
        drag.current = { down: true, x: e.clientX, y: e.clientY };
        movedRef.current = 0;
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d.down) return;
        const dx = e.clientX - d.x;
        const dy = e.clientY - d.y;
        d.x = e.clientX;
        d.y = e.clientY;
        movedRef.current += Math.abs(dx) + Math.abs(dy);
        ctl.current.tyaw += dx * 0.004;
        ctl.current.tz += dy * 0.02;
      }}
      onPointerUp={() => (drag.current.down = false)}
      onPointerLeave={() => (drag.current.down = false)}
      onPointerCancel={() => (drag.current.down = false)}
    >
      <Canvas dpr={[1, 2]} camera={{ position: [0, EYE, start], fov: 62, near: 0.1, far: 60 }} gl={{ antialias: true }}>
        <color attach="background" args={['#FAF5EA']} />
        <Env />
        <hemisphereLight args={['#FFF8EA', '#D8C9AB', 0.62]} />
        <directionalLight position={[0, 6, 2]} intensity={0.12} />
        <Walker ctl={ctl} bounds={bounds} />
        <Room length={length} shopName={shopName} shared={shared} />
        {entries.map((entry) => (
          <Piece key={entry.product.id} entry={entry} shared={shared} hoverRef={hoverRef} movedRef={movedRef} onPick={pick} />
        ))}
      </Canvas>

      <div className="absolute bottom-4 right-4 z-10 flex flex-col gap-2">
        <button onClick={() => walk(-1.8)} className="grid h-11 w-11 place-items-center rounded-full bg-ink text-cream hover:bg-ink-800" aria-label="Walk forward"><ArrowUp className="h-5 w-5" /></button>
        <button onClick={() => walk(1.8)} className="grid h-11 w-11 place-items-center rounded-full bg-ink text-cream hover:bg-ink-800" aria-label="Walk back"><ArrowDown className="h-5 w-5" /></button>
        <button onClick={() => { ctl.current.tz = start; ctl.current.tyaw = 0; onSelect(null); }} className="grid h-11 w-11 place-items-center rounded-full bg-burnt text-cream-50 hover:bg-burnt-600" aria-label="Back to the entrance"><LocateFixed className="h-5 w-5" /></button>
      </div>
      {entries.length === 0 && (
        <p className="pointer-events-none absolute inset-x-0 top-1/3 text-center text-sm font-medium text-ink-600">The walls are empty. Artworks appear here as soon as they are posted.</p>
      )}
    </div>
  );
}
