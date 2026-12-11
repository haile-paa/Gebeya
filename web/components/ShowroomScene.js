// web/components/ShowroomScene.js
'use client';

import { Component, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useRouter } from 'next/navigation';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { imgUrl } from '@/lib/api';
import { etb, salePrice } from '@/lib/format';
import Env from '@/components/threeEnv';
import { tintObject } from '@/components/glbLoader';
import { usePresetObject } from '@/components/usePreset';

const GAP = 1.9;
const RAIL_Y = 1.4;
const FABRICS = ['#16120E', '#C2500F', '#D8C9AB', '#51483E', '#A3410A', '#E8DDC8', '#2A241E'];

function makeTeeGeometry() {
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
  s.quadraticCurveTo(0, 0.36, -0.18, 0.5);
  return new THREE.ShapeGeometry(s);
}

// Which premade 3D model stands for a product. Returns '' when none fits (its photo is shown instead).
function modelFor(p) {
  if (!p.id) return 'tshirt';
  if (p.view3d?.mode === 'preset' && p.view3d.preset) return p.view3d.preset;
  const title = (p.title || '').toLowerCase();
  if (p.category === 'Trousers & jeans') return 'jeans';
  if (p.category === 'Hoodies & jackets') return title.includes('jacket') ? 'jacket' : 'hoodie';
  if (p.category === 'Shirts') return 'tshirt';
  if (p.shopType === 'shoes') return 'shoe';
  if (p.shopType === 'bags') return 'handbag';
  return '';
}

function Model({ id, hex }) {
  const source = usePresetObject(id);
  const object = useMemo(() => {
    if (!source) return null;
    if (hex) tintObject(source, hex);
    return source;
  }, [source, hex]);
  if (!object) return null;
  return (
    <group position={[0, -1.0, 0]} scale={0.75}>
      <primitive object={object} />
    </group>
  );
}

function Item({ entry, index, hoverRef, setLabel, movedRef, onOpen, calm }) {
  const group = useRef(null);
  const photoMat = useRef(null);
  const [tex, setTex] = useState(null);
  const model = modelFor(entry);
  const url = !model && entry.images && entry.images[0];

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
      const aspect = t.image.width / t.image.height;
      const frame = 0.8;
      if (aspect > frame) {
        t.repeat.x = frame / aspect;
        t.offset.x = (1 - t.repeat.x) / 2;
      } else {
        t.repeat.y = aspect / frame;
        t.offset.y = (1 - t.repeat.y) / 2;
      }
      loaded = t;
      setTex(t);
    });
    return () => {
      alive = false;
      if (loaded) loaded.dispose();
    };
  }, [url]);

  useEffect(
    () => () => {
      if (photoMat.current) photoMat.current.dispose();
    },
    []
  );

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const lifted = hoverRef.current === index;
    const next = THREE.MathUtils.damp(g.scale.x, lifted ? 1.07 : 1, 9, delta);
    g.scale.setScalar(next);
    g.rotation.z = calm ? 0 : Math.sin(state.clock.elapsedTime * 0.9 + index * 1.7) * 0.022;
  });

  return (
    <group
      ref={group}
      position={[index * GAP, RAIL_Y, 0]}
      onPointerOver={(e) => {
        e.stopPropagation();
        hoverRef.current = index;
        setLabel(index);
        document.body.style.cursor = entry.id ? 'pointer' : 'default';
      }}
      onPointerOut={() => {
        hoverRef.current = -1;
        setLabel(-1);
        document.body.style.cursor = '';
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (entry.id && movedRef.current < 6) onOpen(entry.id);
      }}
    >
      <mesh position={[0, -0.15, 0]} geometry={entry.__hook} material={entry.__ink} />
      {model ? (
        <Model id={model} hex={entry.colors?.[0]?.hex} />
      ) : tex ? (
        <>
          <mesh position={[0, -1.05, -0.01]} geometry={entry.__frame} material={entry.__ink} />
          <mesh position={[0, -1.05, 0]} geometry={entry.__photo}>
            <meshBasicMaterial ref={photoMat} map={tex} toneMapped={false} />
          </mesh>
        </>
      ) : (
        <mesh position={[0, -1.0, 0]} scale={[1.6, 1.6, 1]} geometry={entry.__tee}>
          <meshBasicMaterial ref={photoMat} color={FABRICS[index % FABRICS.length]} />
        </mesh>
      )}
    </group>
  );
}

function Rig({ target, max }) {
  useFrame((state, delta) => {
    const x = THREE.MathUtils.clamp(target.current, 0, max);
    state.camera.position.x = THREE.MathUtils.damp(state.camera.position.x, x, 4.5, delta);
  });
  return null;
}

function Scene({ entries, hoverRef, setLabel, movedRef, target, onOpen, calm }) {
  const shared = useMemo(
    () => ({
      hook: new THREE.CylinderGeometry(0.012, 0.012, 0.3, 8),
      photo: new THREE.PlaneGeometry(1.2, 1.5),
      frame: new THREE.PlaneGeometry(1.28, 1.58),
      tee: makeTeeGeometry(),
      ink: new THREE.MeshBasicMaterial({ color: '#16120E' }),
    }),
    []
  );
  const rail = useMemo(() => {
    const length = (entries.length - 1) * GAP + 8;
    return { geo: new THREE.CylinderGeometry(0.025, 0.025, length, 12), length };
  }, [entries.length]);
  const railMat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#16120E' }), []);

  useEffect(
    () => () => {
      shared.hook.dispose();
      shared.photo.dispose();
      shared.frame.dispose();
      shared.tee.dispose();
      shared.ink.dispose();
    },
    [shared]
  );
  useEffect(() => () => rail.geo.dispose(), [rail]);
  useEffect(() => () => railMat.dispose(), [railMat]);

  const wired = useMemo(
    () =>
      entries.map((e) => ({
        ...e,
        __hook: shared.hook,
        __photo: shared.photo,
        __frame: shared.frame,
        __tee: shared.tee,
        __ink: shared.ink,
      })),
    [entries, shared]
  );

  return (
    <>
      <Rig target={target} max={(entries.length - 1) * GAP} />
      <mesh geometry={rail.geo} material={railMat} position={[((entries.length - 1) * GAP) / 2, RAIL_Y, 0]} rotation={[0, 0, Math.PI / 2]} />
      {wired.map((entry, i) => (
        <Item key={entry.id || `ph-${i}`} entry={entry} index={i} hoverRef={hoverRef} setLabel={setLabel} movedRef={movedRef} onOpen={onOpen} calm={calm} />
      ))}
    </>
  );
}

class SceneBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) {
      return <div className="grid h-full w-full place-items-center p-6 text-center text-sm text-ink-600">The 3D view is not supported on this device. Browse the grid below instead.</div>;
    }
    return this.props.children;
  }
}

const PLACEHOLDERS = Array.from({ length: 7 }, (_, i) => ({ id: null, title: 'Your product hangs here', brand: '', price: 0, discountPercent: 0, images: [], key: i }));

export default function ShowroomScene({ products = [], className = 'h-[460px]' }) {
  const router = useRouter();
  const entries = products.length ? products : PLACEHOLDERS;
  const hoverRef = useRef(-1);
  const movedRef = useRef(0);
  const target = useRef(0);
  const drag = useRef({ down: false, x: 0 });
  const [label, setLabel] = useState(-1);
  const [calm, setCalm] = useState(false);

  useEffect(() => {
    setCalm(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    return () => {
      document.body.style.cursor = '';
    };
  }, []);

  const max = (entries.length - 1) * GAP;
  const nudge = (dir) => {
    target.current = THREE.MathUtils.clamp(Math.round(target.current / GAP + dir) * GAP, 0, max);
  };
  const active = label >= 0 ? entries[label] : null;

  return (
    <div
      className={`relative w-full select-none overflow-hidden rounded-xl bg-gradient-to-b from-cream-50 to-cream-200 ${className}`}
      style={{ touchAction: 'pan-y' }}
      tabIndex={0}
      role="region"
      aria-label="Shop rail. Drag, scroll or use the arrow keys to move along the rail."
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') nudge(1);
        if (e.key === 'ArrowLeft') nudge(-1);
      }}
      onPointerDown={(e) => {
        drag.current = { down: true, x: e.clientX };
        movedRef.current = 0;
      }}
      onPointerMove={(e) => {
        if (!drag.current.down) return;
        const dx = e.clientX - drag.current.x;
        drag.current.x = e.clientX;
        movedRef.current += Math.abs(dx);
        target.current = THREE.MathUtils.clamp(target.current - dx * 0.012, 0, max);
      }}
      onPointerUp={() => (drag.current.down = false)}
      onPointerLeave={() => (drag.current.down = false)}
      onPointerCancel={() => (drag.current.down = false)}
      onWheel={(e) => {
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
          target.current = THREE.MathUtils.clamp(target.current + e.deltaX * 0.004, 0, max);
        }
      }}
    >
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[22%] border-t border-ink/10 bg-cream-300/40" aria-hidden="true" />
      <SceneBoundary>
        <Canvas dpr={[1, 2]} camera={{ position: [0, 0.55, 5.2], fov: 38 }} gl={{ antialias: true, alpha: true }}>
          <Env />
          <hemisphereLight args={['#FFF8EA', '#D8C9AB', 0.8]} />
          <directionalLight position={[2, 3, 4]} intensity={0.6} />
          <Scene entries={entries} hoverRef={hoverRef} setLabel={setLabel} movedRef={movedRef} target={target} onOpen={(id) => router.push(`/product/${id}`)} calm={calm} />
        </Canvas>
      </SceneBoundary>

      {entries.length > 1 && (
        <div className="absolute bottom-4 right-4 z-10 flex gap-2">
          <button onClick={() => nudge(-1)} className="grid h-10 w-10 place-items-center rounded-full bg-ink text-cream hover:bg-ink-800" aria-label="Previous item">
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button onClick={() => nudge(1)} className="grid h-10 w-10 place-items-center rounded-full bg-ink text-cream hover:bg-ink-800" aria-label="Next item">
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      )}

      <div className="pointer-events-none absolute bottom-4 left-4 z-10 max-w-[60%]" aria-live="polite">
        {active && active.id ? (
          <div className="rounded-md bg-ink px-3.5 py-2.5 text-cream">
            <p className="text-xs text-cream/70">{active.brand || 'Open product'}</p>
            <p className="text-sm font-semibold">{active.title}</p>
            <p className="text-sm text-burnt-100">{etb(salePrice(active))}</p>
          </div>
        ) : (
          <p className="text-xs font-medium text-ink-600">Drag to walk along the rail</p>
        )}
      </div>
    </div>
  );
}
