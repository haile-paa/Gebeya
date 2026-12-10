// web/components/ImageUpload.js
'use client';

import { useRef, useState } from 'react';
import { ImagePlus, Loader2, X } from 'lucide-react';
import { imgUrl, uploadImage } from '@/lib/api';

export default function ImageUpload({ urls, onChange, max = 1, label = 'Add photo', size = 'h-24 w-24' }) {
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function pick(e) {
    const files = Array.from(e.target.files || []).slice(0, max - urls.length);
    e.target.value = '';
    if (files.length === 0) return;
    setBusy(true);
    setError('');
    try {
      const added = [];
      for (const f of files) added.push(await uploadImage(f));
      onChange([...urls, ...added]);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        {urls.map((u, i) => (
          <div key={u} className={`relative ${size} overflow-hidden rounded-md border border-ink/15 bg-cream-200`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imgUrl(u)} alt={`Upload ${i + 1}`} className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={() => onChange(urls.filter((x) => x !== u))}
              className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-ink text-cream"
              aria-label="Remove image"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
        {urls.length < max && (
          <button
            type="button"
            onClick={() => input.current?.click()}
            disabled={busy}
            className={`${size} flex flex-col items-center justify-center gap-1 rounded-md border border-dashed border-ink/40 text-xs font-medium text-ink-600 hover:border-ink hover:text-ink`}
          >
            {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImagePlus className="h-5 w-5" aria-hidden="true" />}
            {label}
          </button>
        )}
      </div>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple={max > 1} className="hidden" onChange={pick} />
      {error && <p className="mt-2 text-sm text-burnt" role="alert">{error}</p>}
    </div>
  );
}
