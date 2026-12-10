// web/components/usePreset.js
'use client';

import { useEffect, useMemo, useState } from 'react';
import { GLB_MODELS } from '@/lib/glbModels';
import { buildPreset, disposeObject } from '@/components/models3d';
import { cloneModel, disposeClone, loadGlb } from '@/components/glbLoader';

// Returns a THREE object for a preset id: a downloaded .glb when registered, otherwise the parametric model.
// Returns null while a .glb is still loading. If the file is missing or broken, the fallback model is used.
export function usePresetObject(id) {
  const cfg = GLB_MODELS[id];
  const [glb, setGlb] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setGlb(null);
    setFailed(false);
    if (!cfg) return undefined;
    let alive = true;
    let made = null;
    loadGlb(cfg).then(
      (model) => {
        if (!alive) return;
        made = cloneModel(model);
        setGlb(made);
      },
      () => alive && setFailed(true)
    );
    return () => {
      alive = false;
      if (made) disposeClone(made);
    };
  }, [id, cfg]);

  const needParametric = !cfg || failed;
  const parametric = useMemo(() => (needParametric ? buildPreset(cfg ? cfg.fallback || 'box' : id) : null), [needParametric, cfg, id]);
  useEffect(() => () => parametric && disposeObject(parametric), [parametric]);

  return glb || parametric;
}
