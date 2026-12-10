// web/components/ProductForm.js
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Box, Loader2, Plus, Wand2, X } from 'lucide-react';
import { api, imgUrl, uploadImage } from '@/lib/api';
import { COLOR_PRESETS, SIZE_PRESETS } from '@/lib/constants';
import { shopType as typeOf } from '@/lib/shopTypes';
import { PRESETS } from '@/lib/presets';
import { removeBackground } from '@/lib/removeBackground';
import { useAuth } from '@/components/Providers';
import ImageUpload from '@/components/ImageUpload';
import Product3D from '@/components/Product3D';

const EMPTY = {
  title: '', brand: '', category: '', description: '', cutoutUrl: '', view3d: { mode: 'none', preset: '' }, art: { artist: '', medium: '', widthCm: '', heightCm: '', year: '', framed: true }, price: '', discountPercent: 0,
  colors: [], sizes: [], images: [], tags: [], stock: 1, preOrder: { enabled: false, readyInDays: 7 }, status: 'active',
};

export default function ProductForm({ initial, productId }) {
  const router = useRouter();
  const { shop } = useAuth();
  const type = typeOf(shop?.type);
  const categories = initial?.category && !type.categories.includes(initial.category) ? [initial.category, ...type.categories] : type.categories;
  const [f, setF] = useState(initial ? { ...EMPTY, ...initial, art: { ...EMPTY.art, ...(initial.art || {}) } } : { ...EMPTY, category: type.categories[0] });
  const [showAll, setShowAll] = useState(false);
  const [previewName, setPreviewName] = useState('');
  const [bg, setBg] = useState({ busy: false, progress: 0, error: '' });
  const [tags, setTags] = useState((initial?.tags || []).join(', '));
  const [custom, setCustom] = useState({ name: '', hex: '#C2500F' });
  const [customSize, setCustomSize] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));
  const toggleColor = (c) => setF((s) => ({ ...s, colors: s.colors.some((x) => x.name === c.name) ? s.colors.filter((x) => x.name !== c.name) : [...s.colors, c] }));
  const toggleSize = (z) => setF((s) => ({ ...s, sizes: s.sizes.includes(z) ? s.sizes.filter((x) => x !== z) : [...s.sizes, z] }));

  const mode = f.view3d.mode;
  const presetIds = showAll ? Object.keys(PRESETS) : type.presets;
  const previewColor = (f.colors.find((c) => c.name === previewName) || f.colors[0])?.hex;

  function setMode(next) {
    if (next === 'preset') return choosePreset(f.view3d.preset || type.presets[0]);
    setF((s) => ({ ...s, view3d: { mode: next, preset: '' } }));
  }

  function choosePreset(id) {
    setF((s) => ({
      ...s,
      view3d: { mode: 'preset', preset: id },
      colors: s.colors.length ? s.colors : PRESETS[id].finishes,
    }));
  }

  async function makeCutout(source) {
    setBg({ busy: true, progress: 0, error: '' });
    try {
      const png = await removeBackground(source, (p) => setBg((b) => ({ ...b, progress: p })));
      const url = await uploadImage(png);
      setF((s) => ({ ...s, cutoutUrl: url, view3d: { mode: 'cutout', preset: '' }, images: s.images.length ? s.images : [url] }));
      setBg({ busy: false, progress: 1, error: '' });
    } catch (err) {
      setBg({ busy: false, progress: 0, error: err.message || 'Could not remove the background. Try a clearer photo.' });
    }
  }

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const body = {
      ...f,
      price: Number(f.price),
      discountPercent: Number(f.discountPercent) || 0,
      stock: Number(f.stock) || 0,
      preOrder: { enabled: f.preOrder.enabled, readyInDays: Number(f.preOrder.readyInDays) || 0 },
      art: { ...f.art, widthCm: Number(f.art.widthCm) || 0, heightCm: Number(f.art.heightCm) || 0, year: Number(f.art.year) || 0 },
      tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
    };
    try {
      if (productId) await api(`/seller/products/${productId}`, { method: 'PUT', body });
      else await api('/seller/products', { method: 'POST', body });
      router.push('/dashboard/products');
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-8">
      <section className="card space-y-4 p-5">
        <h2 className="text-lg font-bold">Photos</h2>
        <ImageUpload urls={f.images} onChange={(images) => setF((s) => ({ ...s, images }))} max={8} label="Add photo" size="h-28 w-24" />
        <p className="text-xs text-ink-600">The first photo is the cover. Portrait photos on a plain background look best.</p>
      </section>

      <section className="card grid gap-4 p-5 sm:grid-cols-2">
        <div className="sm:col-span-2"><label className="label" htmlFor="t">Product name</label><input id="t" className="input" value={f.title} onChange={set('title')} required placeholder="Oversized baggy jeans" /></div>
        <div><label className="label" htmlFor="b">Brand</label><input id="b" className="input" value={f.brand} onChange={set('brand')} placeholder="Nike, Zara, local label" /></div>
        <div><label className="label" htmlFor="c">Category</label><select id="c" className="input" value={f.category} onChange={set('category')}>{categories.map((c) => <option key={c}>{c}</option>)}</select></div>
        <div><label className="label" htmlFor="p">Price (ETB)</label><input id="p" type="number" min="1" step="any" className="input" value={f.price} onChange={set('price')} required /></div>
        <div><label className="label" htmlFor="d">Discount (%)</label><input id="d" type="number" min="0" max="95" className="input" value={f.discountPercent} onChange={set('discountPercent')} /></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="ds">Description</label><textarea id="ds" rows={4} className="input" value={f.description} onChange={set('description')} placeholder="Material, fit, what is in the box" /></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="tg">Search tags</label><input id="tg" className="input" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="streetwear, denim, wide leg" /></div>
      </section>

      {type.id === 'art' && (
        <section className="card grid gap-4 p-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <h2 className="text-lg font-bold">Gallery details</h2>
            <p className="mt-1 text-sm text-ink-600">Shown on the wall plaque in your gallery room. Real sizes make the artwork hang at the right scale. Use a straight-on photo as the first image.</p>
          </div>
          <div><label className="label" htmlFor="ar">Artist</label><input id="ar" className="input" value={f.art.artist} onChange={(e) => setF((s) => ({ ...s, art: { ...s.art, artist: e.target.value } }))} /></div>
          <div><label className="label" htmlFor="md">Medium</label><input id="md" list="mediums" className="input" value={f.art.medium} onChange={(e) => setF((s) => ({ ...s, art: { ...s.art, medium: e.target.value } }))} placeholder="Oil on canvas" /></div>
          <datalist id="mediums">{['Oil on canvas', 'Acrylic on canvas', 'Watercolour', 'Charcoal', 'Ink', 'Digital print', 'Photograph', 'Mixed media'].map((m) => <option key={m} value={m} />)}</datalist>
          <div><label className="label" htmlFor="aw">Width (cm)</label><input id="aw" type="number" min="1" className="input" value={f.art.widthCm} onChange={(e) => setF((s) => ({ ...s, art: { ...s.art, widthCm: e.target.value } }))} /></div>
          <div><label className="label" htmlFor="ah">Height (cm)</label><input id="ah" type="number" min="1" className="input" value={f.art.heightCm} onChange={(e) => setF((s) => ({ ...s, art: { ...s.art, heightCm: e.target.value } }))} /></div>
          <div><label className="label" htmlFor="ay">Year</label><input id="ay" type="number" className="input" value={f.art.year} onChange={(e) => setF((s) => ({ ...s, art: { ...s.art, year: e.target.value } }))} /></div>
          <label className="flex items-center gap-2.5 self-end pb-3 text-sm font-medium"><input type="checkbox" className="h-4 w-4 accent-[#C2500F]" checked={f.art.framed} onChange={(e) => setF((s) => ({ ...s, art: { ...s.art, framed: e.target.checked } }))} /> Sold framed</label>
        </section>
      )}

      <section className="card space-y-5 p-5">
        <div>
          <h2 className="text-lg font-bold">Colours</h2>
          <div className="mt-3 flex flex-wrap gap-3">
            {COLOR_PRESETS.map((c) => {
              const on = f.colors.some((x) => x.name === c.name);
              return <button type="button" key={c.name} title={c.name} aria-label={c.name} aria-pressed={on} onClick={() => toggleColor(c)} className={`h-9 w-9 rounded-full border border-ink/30 ${on ? 'ring-2 ring-burnt ring-offset-2 ring-offset-cream-50' : ''}`} style={{ background: c.hex }} />;
            })}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <input type="color" value={custom.hex} onChange={(e) => setCustom((s) => ({ ...s, hex: e.target.value }))} className="h-10 w-12 rounded border border-ink/25 bg-transparent" aria-label="Custom colour" />
            <input className="input w-40" placeholder="Colour name" value={custom.name} onChange={(e) => setCustom((s) => ({ ...s, name: e.target.value }))} aria-label="Custom colour name" />
            <button type="button" className="btn btn-line btn-sm" onClick={() => { if (custom.name.trim()) { toggleColor({ name: custom.name.trim().toLowerCase(), hex: custom.hex }); setCustom((s) => ({ ...s, name: '' })); } }}><Plus className="h-4 w-4" aria-hidden="true" /> Add</button>
          </div>
          {f.colors.length > 0 && <p className="mt-2 text-sm text-ink-600">Selected: {f.colors.map((c) => c.name).join(', ')}</p>}
        </div>

        <div>
          <h2 className="text-lg font-bold">Sizes</h2>
          {type.sizes.length === 0 && <p className="mt-2 text-sm text-ink-600">Add sizes only if this product comes in sizes.</p>}
          {Object.entries(SIZE_PRESETS).filter(([group]) => type.sizes.includes(group)).map(([group, list]) => (
            <div key={group} className="mt-3">
              <p className="mb-1.5 text-xs font-medium text-ink-600">{{ clothes: 'Clothes', jeans: 'Waist', shoes: 'Shoes', rings: 'Ring size' }[group]}</p>
              <div className="flex flex-wrap gap-2">{list.map((z) => <button type="button" key={`${group}${z}`} onClick={() => toggleSize(z)} aria-pressed={f.sizes.includes(z)} className={`chip min-w-11 justify-center ${f.sizes.includes(z) ? 'chip-on' : ''}`}>{z}</button>)}</div>
            </div>
          ))}
          <div className="mt-3 flex items-center gap-2">
            <input className="input w-40" placeholder="Custom size" value={customSize} onChange={(e) => setCustomSize(e.target.value)} aria-label="Custom size" />
            <button type="button" className="btn btn-line btn-sm" onClick={() => { if (customSize.trim()) { toggleSize(customSize.trim()); setCustomSize(''); } }}><Plus className="h-4 w-4" aria-hidden="true" /> Add</button>
          </div>
          {f.sizes.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">{f.sizes.map((z) => <span key={z} className="chip chip-on">{z}<button type="button" onClick={() => toggleSize(z)} aria-label={`Remove size ${z}`}><X className="h-3 w-3" /></button></span>)}</div>
          )}
        </div>
      </section>

      <section className="card space-y-5 p-5">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold"><Box className="h-5 w-5" aria-hidden="true" /> 3D view</h2>
          <p className="mt-1 text-sm text-ink-600">Buyers can rotate the product in 3D. Pick a premade model, or turn your own photo into a 3D cut-out.</p>
        </div>
        <div className="grid grid-cols-3 gap-1 rounded-md bg-cream-200 p-1" role="tablist" aria-label="3D mode">
          {[['none', 'No 3D'], ['preset', 'Premade model'], ['cutout', 'My photo']].map(([v, l]) => (
            <button type="button" key={v} role="tab" aria-selected={mode === v} onClick={() => setMode(v)} className={`rounded px-2 py-2 text-sm font-semibold ${mode === v ? 'bg-ink text-cream' : ''}`}>{l}</button>
          ))}
        </div>

        {mode === 'preset' && (
          <div className="grid gap-5 md:grid-cols-2">
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {presetIds.map((id) => (
                  <button type="button" key={id} onClick={() => choosePreset(id)} aria-pressed={f.view3d.preset === id} className={`chip ${f.view3d.preset === id ? 'chip-on' : ''}`}>{PRESETS[id].label}</button>
                ))}
              </div>
              <button type="button" onClick={() => setShowAll((v) => !v)} className="text-sm font-semibold text-burnt hover:underline">{showAll ? 'Show models for my shop type' : 'Show all models'}</button>
              {f.colors.length > 0 && (
                <div>
                  <p className="label">Preview colour</p>
                  <div className="flex flex-wrap gap-3">
                    {f.colors.map((c) => (
                      <button type="button" key={c.name} title={c.name} aria-label={c.name} onClick={() => setPreviewName(c.name)} className={`h-9 w-9 rounded-full border border-ink/30 ${(previewName || f.colors[0].name) === c.name ? 'ring-2 ring-burnt ring-offset-2 ring-offset-cream-50' : ''}`} style={{ background: c.hex }} />
                    ))}
                  </div>
                </div>
              )}
              {f.view3d.preset && (
                <button type="button" className="btn btn-line btn-sm" onClick={() => setF((s) => ({ ...s, colors: PRESETS[s.view3d.preset].finishes }))}>Use this model's colours</button>
              )}
              <p className="text-xs text-ink-600">Premade models are stylised shapes that take your colours. For an exact look of a specific product, use My photo.</p>
            </div>
            {f.view3d.preset && <Product3D mode="preset" preset={f.view3d.preset} color={previewColor} className="h-[340px]" />}
          </div>
        )}

        {mode === 'cutout' && (
          <div className="grid gap-5 md:grid-cols-2">
            <div className="space-y-4">
              <p className="text-sm text-ink-800">We remove the background in your browser, then show the product as a rounded 3D piece that turns. Works best on one item, well lit, on a plain surface.</p>
              <label className="btn btn-ink cursor-pointer">
                <Wand2 className="h-4 w-4" aria-hidden="true" /> Choose a photo
                <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={bg.busy} onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ''; if (file) makeCutout(file); }} />
              </label>
              {f.images[0] && <button type="button" disabled={bg.busy} onClick={() => makeCutout(imgUrl(f.images[0]))} className="btn btn-line ml-2">Use my first photo</button>}
              {bg.busy && <p className="flex items-center gap-2 text-sm" role="status"><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Removing background{bg.progress > 0 ? ` ${Math.round(bg.progress * 100)}%` : ''}. The first run downloads the model.</p>}
              {bg.error && <p className="text-sm font-medium text-burnt" role="alert">{bg.error}</p>}
            </div>
            {f.cutoutUrl ? <Product3D mode="cutout" cutoutUrl={f.cutoutUrl} shopType={type.id} className="h-[340px]" /> : <div className="grid h-[340px] place-items-center rounded-xl border border-dashed border-ink/30 text-sm text-ink-600">Your 3D preview appears here</div>}
          </div>
        )}
      </section>

      <section className="card grid gap-4 p-5 sm:grid-cols-2">
        <div><label className="label" htmlFor="s">Stock</label><input id="s" type="number" min="0" className="input" value={f.stock} onChange={set('stock')} /></div>
        <div><label className="label" htmlFor="st">Visibility</label><select id="st" className="input" value={f.status} onChange={set('status')}><option value="active">Visible in the shop</option><option value="hidden">Hidden</option></select></div>
        <label className="flex items-center gap-2.5 text-sm font-medium sm:col-span-2">
          <input type="checkbox" className="h-4 w-4 accent-[#C2500F]" checked={f.preOrder.enabled} onChange={(e) => setF((s) => ({ ...s, preOrder: { ...s.preOrder, enabled: e.target.checked } }))} />
          Accept pre-orders (no stock limit, ships after a wait)
        </label>
        {f.preOrder.enabled && (
          <div><label className="label" htmlFor="pr">Ready in (days)</label><input id="pr" type="number" min="1" className="input" value={f.preOrder.readyInDays} onChange={(e) => setF((s) => ({ ...s, preOrder: { ...s.preOrder, readyInDays: e.target.value } }))} /></div>
        )}
      </section>

      {error && <p className="text-sm font-medium text-burnt" role="alert">{error}</p>}
      <div className="flex gap-3">
        <button disabled={busy} className="btn btn-burnt">{busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}{productId ? 'Save changes' : 'Publish product'}</button>
        <button type="button" onClick={() => router.push('/dashboard/products')} className="btn btn-line">Cancel</button>
      </div>
    </form>
  );
}
