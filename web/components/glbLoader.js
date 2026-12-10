// web/components/glbLoader.js
// Loads .glb models once, centres and scales them to the same ~1.9 unit box as the parametric models,
// and hands out cheap clones. Geometry and textures are shared and never disposed (cached for the session).
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

const SIZE = 1.9;
const cache = new Map();
let loader = null;

function getLoader() {
  if (!loader) {
    loader = new GLTFLoader();
    const draco = new DRACOLoader();
    draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
    loader.setDRACOLoader(draco);
    loader.setMeshoptDecoder(MeshoptDecoder);
  }
  return loader;
}

const mats = (o) => (Array.isArray(o.material) ? o.material : [o.material]);

function prepare(scene, cfg) {
  scene.traverse((o) => {
    if (!o.isMesh) return;
    mats(o).forEach((m) => {
      m.envMapIntensity = 1;
      ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap'].forEach((k) => {
        if (m[k]) m[k].anisotropy = 4;
      });
      if (cfg.tint && cfg.tint.includes(m.name)) m.userData.tint = true;
      if (cfg.recolorRed) m.userData.recolorRed = true;
    });
  });
  if (cfg.rotate) scene.rotation.set(...cfg.rotate);
  scene.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(scene);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  scene.position.sub(center);
  const outer = new THREE.Group();
  outer.add(scene);
  outer.scale.setScalar(SIZE / Math.max(size.x, size.y, size.z, 0.0001));
  return outer;
}

export function loadGlb(cfg) {
  if (!cache.has(cfg.file)) {
    const p = new Promise((resolve, reject) => {
      getLoader().load(cfg.file, (gltf) => resolve(prepare(gltf.scene, cfg)), undefined, reject);
    });
    p.catch(() => cache.delete(cfg.file));
    cache.set(cfg.file, p);
  }
  return cache.get(cfg.file);
}

// Clone with its own materials (so tinting one clone never changes another).
export function cloneModel(src) {
  const c = src.clone(true);
  c.traverse((o) => {
    if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map((m) => m.clone()) : o.material.clone();
  });
  return c;
}

export function disposeClone(obj) {
  obj.traverse((o) => {
    if (o.isMesh) mats(o).forEach((m) => m.dispose());
  });
}

// Repaints only the red parts of the texture, so white, black and grey parts stay as they are.
function recolorRed(m, color) {
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uSwap = { value: color.clone() };
    shader.fragmentShader = `uniform vec3 uSwap;\n${shader.fragmentShader}`.replace(
      '#include <map_fragment>',
      `#include <map_fragment>
      float redness = smoothstep(0.03, 0.15, diffuseColor.r - max(diffuseColor.g, diffuseColor.b));
      diffuseColor.rgb = mix(diffuseColor.rgb, uSwap * min(diffuseColor.r / 0.578, 1.3), redness);`
    );
  };
  m.customProgramCacheKey = () => 'recolor-red';
  m.needsUpdate = true;
}

// Works for parametric models and .glb clones, single or multi-material meshes.
export function tintObject(object, hex) {
  const color = new THREE.Color(hex);
  object.traverse((o) => {
    if (!o.isMesh) return;
    mats(o).forEach((m) => {
      if (m.userData && m.userData.tint) m.color.copy(color);
      if (m.userData && m.userData.recolorRed) recolorRed(m, color);
    });
  });
}
