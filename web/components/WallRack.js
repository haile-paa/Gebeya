// web/components/WallRack.js
// Shows one whole .glb (a full clothing row) on a wall, auto-sized to fit it.
'use client';

import { useEffect, useState } from 'react';
import * as THREE from 'three';
import { loadGlb } from '@/components/glbLoader';

export function useRack(cfg) {
  const [rack, setRack] = useState(null);

  useEffect(() => {
    if (!cfg) return undefined;
    let alive = true;
    loadGlb(cfg).then(
      (model) => {
        if (!alive) return;
        const obj = model.clone(true);
        obj.scale.setScalar(1);
        let box = new THREE.Box3().setFromObject(obj);
        let size = box.getSize(new THREE.Vector3());
        const group = new THREE.Group();
        group.add(obj);
        // A row seen end-on is turned to run along the wall.
        if (size.z > size.x) group.rotation.y = Math.PI / 2;
        box = new THREE.Box3().setFromObject(group);
        size = box.getSize(new THREE.Vector3());
        const s = Math.min(cfg.width / size.x, cfg.height / size.y);
        group.scale.setScalar(s);
        box = new THREE.Box3().setFromObject(group);
        const c = box.getCenter(new THREE.Vector3());
        group.position.set(-c.x, cfg.y - c.y, 0.08 - box.min.z);
        setRack(group);
      },
      (err) => console.warn('Rack model failed to load:', cfg.file, err)
    );
    return () => {
      alive = false;
    };
  }, [cfg]);

  return rack;
}
