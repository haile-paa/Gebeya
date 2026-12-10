// web/lib/useFetch.js
'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';

export function useFetch(path, deps = []) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(Boolean(path));

  useEffect(() => {
    if (!path) return undefined;
    let live = true;
    setLoading(true);
    setError('');
    api(path)
      .then((d) => live && setData(d))
      .catch((e) => live && setError(e.message))
      .finally(() => live && setLoading(false));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, ...deps]);

  return { data, error, loading };
}
