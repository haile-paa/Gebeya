// web/components/StoreRoomScene.js
'use client';

import { Component, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { ChevronDown } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Env from '@/components/threeEnv';
import { imgUrl } from '@/lib/api';
import { tintObject, disposeClone } from '@/components/glbLoader';
import { usePresetObject } from '@/components/usePreset';
import { GLB_MODELS, wallPresetIds, WALL_RACKS } from '@/lib/glbModels';
import { useRack } from '@/components/WallRack';
import GalleryPieces from '@/components/GalleryPieces';
import { WALLS } from '@/lib/storeWalls';

const D = 5.4;
const H = 4.4;
const TWO_PI = Math.PI * 2;
const TINTS = ['#C2500F', '#16120E', '#E8DDC8', '#A3410A', '#51483E', '#F2EADB', '#D8C9AB', '#2A241E'];

const fwd = (yaw) => [-Math.sin(yaw), -Math.cos(yaw)];

function canvasTexture(w, h, draw, repeat) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat) {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  return t;
}

function makeShared() {
  const wall = canvasTexture(512, 256, (x, w, h) => {
    x.fillStyle = '#EFE6D3';
    x.fillRect(0, 0, w, h);
    const sides = x.createLinearGradient(0, 0, w, 0);
    sides.addColorStop(0, 'rgba(110,90,60,0.14)');
    sides.addColorStop(0.16, 'rgba(110,90,60,0)');
    sides.addColorStop(0.84, 'rgba(110,90,60,0)');
    sides.addColorStop(1, 'rgba(110,90,60,0.14)');
    x.fillStyle = sides;
    x.fillRect(0, 0, w, h);
    const low = x.createLinearGradient(0, h, 0, 0);
    low.addColorStop(0, 'rgba(110,90,60,0.22)');
    low.addColorStop(0.32, 'rgba(110,90,60,0)');
    x.fillStyle = low;
    x.fillRect(0, 0, w, h);
    const top = x.createLinearGradient(0, 0, 0, h);
    top.addColorStop(0, 'rgba(110,90,60,0.12)');
    top.addColorStop(0.18, 'rgba(110,90,60,0)');
    x.fillStyle = top;
    x.fillRect(0, 0, w, h);
  });
  const floor = canvasTexture(256, 256, (x, w, h) => {
    const g = x.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.72);
    g.addColorStop(0, '#EDE3CD');
    g.addColorStop(1, '#CDBF9F');
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
  });
  const shadow = canvasTexture(128, 128, (x) => {
    const g = x.createRadialGradient(64, 64, 6, 64, 64, 64);
    g.addColorStop(0, 'rgba(70,55,35,0.42)');
    g.addColorStop(0.6, 'rgba(70,55,35,0.16)');
    g.addColorStop(1, 'rgba(70,55,35,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
  });
  const peg = canvasTexture(32, 32, (x, w, h) => {
    x.fillStyle = '#D8C9AB';
    x.fillRect(0, 0, w, h);
    x.fillStyle = '#B7A683';
    x.beginPath();
    x.arc(w / 2, h / 2, 3.2, 0, TWO_PI);
    x.fill();
  }, [44, 30]);

  return {
    plane: new THREE.PlaneGeometry(1, 1),
    box: new THREE.BoxGeometry(1, 1, 1),
    hook: new THREE.TorusGeometry(0.05, 0.008, 6, 16, Math.PI * 1.4),
    wallTex: wall,
    floorTex: floor,
    shadowTex: shadow,
    pegTex: peg,
    wall: new THREE.MeshBasicMaterial({ map: wall, toneMapped: false }),
    floor: new THREE.MeshBasicMaterial({ map: floor, toneMapped: false }),
    ceiling: new THREE.MeshBasicMaterial({ color: '#F4ECDB', toneMapped: false }),
    shadow: new THREE.MeshBasicMaterial({ map: shadow, transparent: true, depthWrite: false, toneMapped: false }),
    pegBoard: new THREE.MeshBasicMaterial({ map: peg, toneMapped: false }),
    ink: new THREE.MeshStandardMaterial({ color: '#16120E', roughness: 0.45, metalness: 0.3 }),
    wood: new THREE.MeshStandardMaterial({ color: '#CDB48C', roughness: 0.75 }),
    woodBack: new THREE.MeshStandardMaterial({ color: '#BFA67C', roughness: 0.85 }),
  };
}

function disposeShared(s) {
  Object.values(s).forEach((v) => v && v.dispose && v.dispose());
}

function cloneTinted(source, hex) {
  const c = source.clone(true);
  c.traverse((o) => {
    if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map((m) => m.clone()) : o.material.clone();
  });
  tintObject(c, hex);
  return c;
}

function Tile({ product, source, tint, slot, S, hoverRef, setHover, movedRef, onOpen, onShop, sway }) {
  const group = useRef(null);
  const [tex, setTex] = useState(null);
  const cut = product && product.cutoutUrl;
  const url = product ? product.cutoutUrl || (product.images && product.images[0]) : '';
  const [bw, bh] = slot.box;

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
      loaded = t;
      setTex(t);
    });
    return () => {
      alive = false;
      if (loaded) loaded.dispose();
    };
  }, [url]);

  const model = useMemo(() => (product || !source ? null : cloneTinted(source, tint)), [product, source, tint]);
  useEffect(() => () => model && disposeClone(model), [model]);

  const cy = slot.anchor === 'bottom' ? bh / 2 : slot.anchor === 'top' ? -bh / 2 : 0;
  let fw = bw;
  let fh = bh;
  if (tex) {
    const aspect = tex.image.width / tex.image.height;
    const s = Math.min(bw / aspect, bh);
    fw = s * aspect;
    fh = s;
  }

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const lifted = hoverRef.current === slot.id;
    g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, lifted ? 1.07 : 1, 9, delta));
    if (sway) g.rotation.z = Math.sin(state.clock.elapsedTime * 0.8 + slot.id * 1.3) * 0.018;
  });

  const info = product ? { id: product.id, title: product.title, brand: product.brand } : null;

  return (
    <group position={[slot.x, slot.y, slot.z]}>
      {slot.shadow && (
        <mesh geometry={S.plane} material={S.shadow} position={[0.14, slot.anchor === 'top' ? -bh / 2 - 0.12 : bh / 2 - 0.1, -slot.z + 0.015]} scale={[bw * 1.25, bh * 1.2, 1]} />
      )}
      {slot.hang && (
        <>
          <mesh geometry={S.hook} material={S.ink} position={[0, 0.04, 0]} rotation={[0, 0, Math.PI * 0.2]} />
          <mesh geometry={S.box} material={S.ink} position={[0, -0.02, 0]} scale={[bw * 0.72, 0.012, 0.012]} />
        </>
      )}
      <group
        ref={group}
        position={[0, cy, 0]}
        onPointerOver={(e) => {
          if (!info) return;
          e.stopPropagation();
          hoverRef.current = slot.id;
          setHover({ ...info, price: product.price, discountPercent: product.discountPercent });
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          if (!info) return;
          hoverRef.current = -1;
          setHover(null);
          document.body.style.cursor = '';
        }}
        onClick={(e) => {
          e.stopPropagation();
          if (movedRef.current >= 6) return;
          if (info) onOpen(info.id);
          else onShop();
        }}
      >
        {model && (
          <group scale={(slot.kind === 'rail' ? bh * 0.78 : Math.min(bw, bh)) / 1.9} rotation={[0, slot.kind === 'wire' ? -0.35 : 0, 0]}>
            <primitive object={model} />
          </group>
        )}
        {product && tex && !cut && (
          <>
            <mesh geometry={S.box} material={S.ink} position={[0, 0, -0.012]} scale={[fw + 0.03, fh + 0.03, 0.01]} />
            <mesh geometry={S.plane} scale={[fw, fh, 1]}>
              <meshBasicMaterial map={tex} toneMapped={false} />
            </mesh>
          </>
        )}
        {product && tex && cut && (
          <mesh geometry={S.plane} scale={[fw, fh, 1]}>
            <meshBasicMaterial map={tex} alphaTest={0.4} transparent toneMapped={false} />
          </mesh>
        )}
        {product && !tex && <mesh geometry={S.plane} scale={[bw * 0.8, bh * 0.8, 1]}><meshBasicMaterial color="#E8DDC8" /></mesh>}
        {slot.hit && !product && <mesh geometry={S.plane} scale={[0.001, 0.001, 1]} visible={false} />}
      </group>
    </group>
  );
}

function slotsFor(kind) {
  const out = [];
  if (kind === 'rail') {
    for (let i = 0; i < 9; i++) out.push({ x: (i - 4) * 0.8, y: 2.33, z: 0.3, box: [0.74, 1.35], anchor: 'top', shadow: true, hang: true, kind });
  } else if (kind === 'wire') {
    [2.73, 1.83, 0.93].forEach((y) => [-1.4, 0, 1.4].forEach((x) => out.push({ x, y, z: 0.34, box: [1.2, 0.8], anchor: 'bottom', shadow: true, kind })));
  } else if (kind === 'cubby') {
    [3.08, 1.93, 0.78].forEach((y) => [-1.5, 0, 1.5].forEach((x) => out.push({ x, y, z: 0.3, box: [1.15, 1.02], anchor: 'bottom', kind })));
  } else if (kind === 'gallery') {
    // the gallery has fixed pieces (GalleryPieces), so no product slots
  } else {
    [3.0, 2.0, 1.0].forEach((y) => [-1.7, -0.57, 0.57, 1.7].forEach((x) => out.push({ x, y, z: 0.1, box: [0.92, 0.84], anchor: 'center', shadow: true, kind })));
  }
  return out.map((s, i) => ({ ...s, id: i }));
}

function GalleryTitle({ S }) {
  const tex = useMemo(
    () =>
      canvasTexture(512, 96, (x) => {
        x.fillStyle = '#16120E';
        x.font = '700 52px sans-serif';
        x.textAlign = 'center';
        x.textBaseline = 'middle';
        x.fillText('ART GALLERY', 256, 48);
      }),
    []
  );
  useEffect(() => () => tex.dispose(), [tex]);
  return (
    <mesh geometry={S.plane} position={[0, 3.55, 0.03]} scale={[2.6, 0.49, 1]}>
      <meshBasicMaterial map={tex} transparent toneMapped={false} />
    </mesh>
  );
}

function Fixtures({ onShop, kind, S, sign }) {
  const rods = [];
  if (kind === 'gallery') {
    return (
      <group>
        <mesh geometry={S.box} material={S.ink} position={[0, 3.2, 0.03]} scale={[4.6, 0.025, 0.04]} />
        <GalleryTitle S={S} />
        <GalleryPieces S={S} onSelect={() => onShop('art')} />
      </group>
    );
  }
  if (kind === 'rail') {
    return (
      <group>
        <mesh geometry={S.box} material={S.ink} position={[0, 2.4, 0.3]} scale={[7.4, 0.04, 0.04]} />
        {[-3.5, 3.5].map((x) => (
          <mesh key={x} geometry={S.box} material={S.ink} position={[x, 2.4, 0.16]} scale={[0.04, 0.04, 0.3]} />
        ))}
        {sign && (
          <mesh geometry={S.plane} position={[0, 3.55, 0.03]} scale={[2.6, 1.0, 1]}>
            <meshBasicMaterial map={sign} transparent toneMapped={false} />
          </mesh>
        )}
      </group>
    );
  }
  if (kind === 'wire') {
    [-2.1, -0.7, 0.7, 2.1].forEach((x) => rods.push(<mesh key={`v${x}`} geometry={S.box} material={S.ink} position={[x, 2.15, 0.34]} scale={[0.025, 3.1, 0.025]} />));
    [0.9, 1.8, 2.7, 3.6].forEach((y) => rods.push(<mesh key={`h${y}`} geometry={S.box} material={S.ink} position={[0, y, 0.34]} scale={[4.3, 0.025, 0.025]} />));
    [0.9, 3.6].forEach((y) => [-2.1, 2.1].forEach((x) => rods.push(<mesh key={`s${y}${x}`} geometry={S.box} material={S.ink} position={[x, y, 0.17]} scale={[0.025, 0.025, 0.34]} />)));
    return <group>{rods}</group>;
  }
  if (kind === 'cubby') {
    [-2.25, -0.75, 0.75, 2.25].forEach((x) => rods.push(<mesh key={`v${x}`} geometry={S.box} material={S.wood} position={[x, 2.5, 0.3]} scale={[0.07, 3.5, 0.56]} />));
    [0.75, 1.9, 3.05, 4.2].forEach((y) => rods.push(<mesh key={`h${y}`} geometry={S.box} material={S.wood} position={[0, y, 0.3]} scale={[4.57, 0.07, 0.56]} />));
    rods.push(<mesh key="back" geometry={S.plane} material={S.woodBack} position={[0, 2.5, 0.04]} scale={[4.5, 3.5, 1]} />);
    return <group>{rods}</group>;
  }
  return <mesh geometry={S.plane} material={S.pegBoard} position={[0, 2.0, 0.03]} scale={[5.2, 3.6, 1]} />;
}

function Wall({ cfg, items, S, sign, hoverRef, setHover, movedRef, onOpen, onShop, onWallClick }) {
  // up to four different models take turns along a wall (fixed number of hooks)
  const found = wallPresetIds(cfg.key);
  const ids = found.length ? found.slice(0, 4) : [cfg.preset];
  const at = (n) => ids[n % ids.length];
  const sources = [usePresetObject(at(0)), usePresetObject(at(1)), usePresetObject(at(2)), usePresetObject(at(3))];
  const slots = useMemo(() => slotsFor(cfg.kind), [cfg.kind]);
  const [fx, fz] = fwd(cfg.yaw);
  const base = hoverBase(cfg);
  const rack = useRack(WALL_RACKS[cfg.key]);

  return (
    <group position={[fx * D, 0, fz * D]} rotation={[0, cfg.yaw, 0]}>
      {/* The gallery shares the shoe wall, so it draws no wall of its own */}
      {!cfg.noWall && (
        <mesh geometry={S.plane} material={S.wall} position={[0, H / 2, 0]} scale={[D * 2, H, 1]} onClick={(e) => { e.stopPropagation(); if (movedRef.current < 6) onWallClick(cfg.key === 'shoes' && e.uv.x > 0.52 ? 'art' : cfg.key); }} />
      )}
      <group position={[cfg.shift || 0, 0, 0]}>
      {rack ? (
        <primitive object={rack} onClick={(e) => { e.stopPropagation(); if (movedRef.current < 6) onWallClick(cfg.key); }} />
      ) : (
        <>
      <Fixtures onShop={onShop} kind={cfg.kind} S={S} sign={sign} />
      {slots.map((slot) => (
        <Tile
          key={slot.id}
          product={items[slot.id] || null}
          source={sources[slot.id % ids.length]}
          tint={(GLB_MODELS[at(slot.id % ids.length)]?.colors || TINTS)[(slot.id + base) % (GLB_MODELS[at(slot.id % ids.length)]?.colors || TINTS).length]}
          slot={{ ...slot, id: base * 100 + slot.id }}
          S={S}
          hoverRef={hoverRef}
          setHover={setHover}
          movedRef={movedRef}
          onOpen={onOpen}
          onShop={() => onShop(cfg.shopType)}
          sway={cfg.kind === 'rail'}
        />
      ))}
        </>
      )}
      </group>
    </group>
  );
}

function BlankWall({ yaw, S }) {
  const [fx, fz] = fwd(yaw);
  return (
    <group position={[fx * D, 0, fz * D]} rotation={[0, yaw, 0]}>
      <mesh geometry={S.plane} material={S.wall} position={[0, H / 2, 0]} scale={[D * 2, H, 1]} />
    </group>
  );
}

function hoverBase(cfg) {
  return WALLS.findIndex((w) => w.key === cfg.key) + 1;
}

function Room({ S }) {
  return (
    <group rotation={[0, Math.PI / 4, 0]}>
      <mesh geometry={S.plane} material={S.floor} rotation={[-Math.PI / 2, 0, 0]} scale={[D * 2, D * 2, 1]} />
      <mesh geometry={S.plane} material={S.ceiling} position={[0, H, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[D * 2, D * 2, 1]} />
    </group>
  );
}

function nearest(current, base) {
  return base + TWO_PI * Math.round((current - base) / TWO_PI);
}

function Rig({ ctl }) {
  const { camera, size } = useThree();

  useEffect(() => {
    const aspect = size.width / size.height;
    camera.fov = THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(45)) / aspect)), 40, 112);
    camera.updateProjectionMatrix();
  }, [camera, size]);

  useFrame((_, dt) => {
    const c = ctl.current;
    c.yaw = THREE.MathUtils.damp(c.yaw, c.tyaw, 4.2, dt);
    c.push = THREE.MathUtils.damp(c.push, c.tpush, 4.2, dt);
    c.lat = THREE.MathUtils.damp(c.lat, c.tlat, 5, dt);
    c.y = THREE.MathUtils.damp(c.y, c.ty, 4.2, dt);
    c.pitch = THREE.MathUtils.damp(c.pitch, c.tpitch, 4.2, dt);
    const fxv = -Math.sin(c.yaw);
    const fzv = -Math.cos(c.yaw);
    const rxv = Math.cos(c.yaw);
    const rzv = -Math.sin(c.yaw);
    camera.position.set(fxv * c.push + rxv * c.lat, c.y, fzv * c.push + rzv * c.lat);
    camera.rotation.order = 'YXZ';
    camera.rotation.set(c.pitch, c.yaw, 0);
  });
  return null;
}

function Tags({ tagRefs, focusRef }) {
  const { camera, size } = useThree();
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    WALLS.forEach((w, i) => {
      const el = tagRefs.current[i];
      if (!el) return;
      const [fx, fz] = fwd(w.yaw);
      const sh = (w.shift || 0) + (w.kind === 'rail' ? -2.7 : 0);
      v.set(fx * D * 0.97 + Math.cos(w.yaw) * sh, w.kind === 'rail' ? 3.05 : w.kind === 'peg' ? 4.0 : 4.15, fz * D * 0.97 - Math.sin(w.yaw) * sh).project(camera);
      const show = focusRef.current === 'store' && v.z < 1;
      el.style.opacity = show ? '1' : '0';
      el.style.pointerEvents = show ? 'auto' : 'none';
      el.style.transform = `translate(-50%, -50%) translate(${Math.min(size.width - 50, Math.max(50, ((v.x + 1) / 2) * size.width))}px, ${((1 - v.y) / 2) * size.height}px)`;
    });
  });
  return null;
}

class Boundary extends Component {
  constructor(p) {
    super(p);
    this.state = { failed: false };
  }
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) return <div className="grid h-full place-items-center p-6 text-center text-sm text-ink-600">The 3D store is not supported on this device. Use the menu to browse.</div>;
    return this.props.children;
  }
}

export default function StoreRoomScene({ data, focus, onFocus, onHover }) {
  const router = useRouter();
  const S = useMemo(() => makeShared(), []);
  useEffect(() => () => disposeShared(S), [S]);

  const [sign, setSign] = useState(null);
  useEffect(() => {
    let alive = true;
    let made = null;
    const build = () => {
      if (!alive) return;
      made = canvasTexture(1024, 400, (x, w, h) => {
        x.clearRect(0, 0, w, h);
        x.fillStyle = '#16120E';
        x.beginPath();
        x.moveTo(w / 2 - 60, 120);
        x.lineTo(w / 2, 40);
        x.lineTo(w / 2 + 60, 120);
        x.lineTo(w / 2 + 28, 120);
        x.lineTo(w / 2, 86);
        x.lineTo(w / 2 - 28, 120);
        x.closePath();
        x.fill();
        x.textAlign = 'center';
        x.font = 'italic 800 150px Kanit, Arial Black, sans-serif';
        x.fillText('GEBEYA', w / 2, 270);
        x.fillStyle = '#C2500F';
        x.font = 'italic 700 40px Kanit, sans-serif';
        x.fillText('STORE', w / 2, 340);
      });
      setSign(made);
    };
    const fonts = document.fonts;
    if (fonts && fonts.load) fonts.load('italic 800 100px Kanit').then(build, build);
    else build();
    return () => {
      alive = false;
      if (made) made.dispose();
    };
  }, []);

  const ctl = useRef({ yaw: 0, tyaw: 0, push: 0, tpush: 0, lat: 0, tlat: 0, y: 1.65, ty: 1.65, pitch: -0.11, tpitch: -0.11 });
  const hoverRef = useRef(-1);
  const movedRef = useRef(0);
  const drag = useRef({ down: false, x: 0 });
  const focusRef = useRef('store');
  const tagRefs = useRef([]);

  useEffect(() => {
    focusRef.current = focus;
    const c = ctl.current;
    if (focus === 'store') {
      c.tyaw = nearest(c.yaw, 0);
      c.tpush = window.innerWidth < window.innerHeight ? -2.8 : -1.4;
      c.tlat = 0;
      c.ty = 1.65;
      c.tpitch = -0.11;
      return;
    }
    const wall = WALLS.find((w) => w.key === focus);
    if (!wall) return;
    c.tyaw = nearest(c.yaw, wall.yaw);
    const aspect = window.innerWidth / window.innerHeight;
    const vf = THREE.MathUtils.degToRad(THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(45)) / aspect)), 40, 112));
    const hf = 2 * Math.atan(Math.tan(vf / 2) * aspect);
    const dims = { rail: [3.6, 3.0, 1.9], wire: [4.5, 3.2, 2.15], cubby: [4.7, 4.2, 2.5], peg: [5.3, 3.7, 2.0], gallery: [4.9, 3.2, 2.15] }[wall.kind];
    const dist = Math.max((dims[1] * 1.12) / (2 * Math.tan(vf / 2)), (dims[0] * 1.05) / (2 * Math.tan(hf / 2)), 1.8);
    c.tpush = D - dist;
    c.tlat = wall.shift || 0;
    c.tlatBase = wall.shift || 0;
    c.tpitch = 0;
    c.ty = dims[2];
  }, [focus]);

  useEffect(
    () => () => {
      document.body.style.cursor = '';
    },
    []
  );

  const open = (id) => router.push(`/product/${id}`);

  return (
    <div
      className="absolute inset-0 select-none"
      style={{ touchAction: 'pan-y', cursor: 'grab' }}
      onPointerDown={(e) => {
        drag.current = { down: true, x: e.clientX };
        movedRef.current = 0;
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d.down) return;
        const dx = e.clientX - d.x;
        d.x = e.clientX;
        movedRef.current += Math.abs(dx);
        const c = ctl.current;
        if (focusRef.current === 'store') c.tyaw += dx * 0.0055;
        else c.tlat = THREE.MathUtils.clamp(c.tlat - dx * 0.012, (c.tlatBase || 0) - 3.2, (c.tlatBase || 0) + 3.2);
      }}
      onPointerUp={() => (drag.current.down = false)}
      onPointerLeave={() => (drag.current.down = false)}
      onPointerCancel={() => (drag.current.down = false)}
    >
      <Boundary>
        <Canvas dpr={[1, 2]} camera={{ position: [0, 1.65, 0], fov: 52, near: 0.1, far: 40 }} gl={{ antialias: true }}>
          <color attach="background" args={['#EFE6D3']} />
          <Env />
          <ambientLight intensity={0.55} />
          <directionalLight position={[2, 5, 3]} intensity={0.9} />
          <Rig ctl={ctl} />
          <Tags tagRefs={tagRefs} focusRef={focusRef} />
          <Room S={S} />
          {WALLS.map((cfg) => (
            <Wall key={cfg.key} cfg={cfg} items={[]} onShop={(type) => router.push(`/shops?type=${type}`)} S={S} sign={sign} hoverRef={hoverRef} setHover={onHover} movedRef={movedRef} onOpen={open} onWallClick={(k) => focusRef.current === 'store' && onFocus(k)} />
          ))}
          <BlankWall yaw={(3 * Math.PI) / 4} S={S} />
        </Canvas>
      </Boundary>

      {WALLS.map((w, i) => (
        <button
          key={w.key}
          ref={(el) => (tagRefs.current[i] = el)}
          onClick={() => onFocus(w.key)}
          className="absolute left-0 top-0 inline-flex items-center gap-1 rounded-md bg-cream-50 px-2.5 py-1 text-[11px] font-semibold text-ink opacity-0 shadow-[0_1px_6px_rgba(22,18,14,0.18)] transition-opacity"
          style={{ willChange: 'transform' }}
          aria-label={`Go to ${w.label}`}
        >
          {w.label} <ChevronDown className="h-3 w-3" aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}
