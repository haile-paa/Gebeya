// web/app/dashboard/settings/page.js
'use client';

import { useEffect, useState } from 'react';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import { SITE, api } from '@/lib/api';
import { BANK_SUGGESTIONS } from '@/lib/constants';
import { useAuth } from '@/components/Providers';
import { SHOP_TYPES } from '@/lib/shopTypes';
import ImageUpload from '@/components/ImageUpload';
import ShareLink from '@/components/ShareLink';

export default function Settings() {
  const { setShop } = useAuth();
  const [s, setS] = useState(null);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api('/seller/shop').then(setS).catch((e) => setError(e.message));
  }, []);

  if (!s) return <div>{error ? <p className="text-burnt" role="alert">{error}</p> : <div className="skeleton h-64" />}</div>;

  const top = (k) => (e) => setS((x) => ({ ...x, [k]: e.target.value }));
  const del = (k, v) => setS((x) => ({ ...x, delivery: { ...x.delivery, [k]: v } }));
  const acc = (k, f) => (e) => setS((x) => ({ ...x, payments: { ...x.payments, [k]: { ...x.payments[k], [f]: e.target.value } } }));
  const banks = s.payments.otherBanks;
  const setBanks = (list) => setS((x) => ({ ...x, payments: { ...x.payments, otherBanks: list } }));

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setSaved(false);
    const body = {
      ...s,
      delivery: { ...s.delivery, fee: Number(s.delivery.fee) || 0, freeOver: Number(s.delivery.freeOver) || 0 },
    };
    try {
      const updated = await api('/seller/shop', { method: 'PUT', body });
      setS(updated);
      setShop(updated);
      setSaved(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="max-w-3xl space-y-8">
      <h1 className="text-4xl font-extrabold">Shop settings</h1>

      <section className="card space-y-4 p-5">
        <h2 className="text-lg font-bold">Your shop link</h2>
        <ShareLink url={`${SITE}/s/${s.slug}`} text={`Shop at ${s.name}`} />
      </section>

      <section className="card grid gap-4 p-5 sm:grid-cols-2">
        <div className="sm:col-span-2"><p className="label">Logo</p><ImageUpload urls={s.logoUrl ? [s.logoUrl] : []} onChange={(u) => setS((x) => ({ ...x, logoUrl: u[0] || '' }))} label="Logo" /></div>
        <div><label className="label" htmlFor="nm">Shop name</label><input id="nm" className="input" value={s.name} onChange={top('name')} required /></div>
        <div><label className="label" htmlFor="ty">Shop type</label><select id="ty" className="input" value={s.type || 'general'} onChange={top('type')}>{SHOP_TYPES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}</select></div>
        <div><label className="label" htmlFor="ct">City</label><input id="ct" className="input" value={s.city} onChange={top('city')} placeholder="Addis Ababa" /></div>
        <div><label className="label" htmlFor="ph">Shop phone</label><input id="ph" className="input" inputMode="tel" value={s.phone} onChange={top('phone')} /></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="bio">About your shop</label><textarea id="bio" rows={3} className="input" value={s.bio} onChange={top('bio')} /></div>
      </section>

      <section className="card grid gap-4 p-5 sm:grid-cols-2">
        <h2 className="text-lg font-bold sm:col-span-2">Delivery and pickup</h2>
        <label className="flex items-center gap-2.5 text-sm font-medium"><input type="checkbox" className="h-4 w-4 accent-[#C2500F]" checked={s.delivery.enabled} onChange={(e) => del('enabled', e.target.checked)} /> I deliver orders</label>
        <label className="flex items-center gap-2.5 text-sm font-medium"><input type="checkbox" className="h-4 w-4 accent-[#C2500F]" checked={s.delivery.pickupEnabled} onChange={(e) => del('pickupEnabled', e.target.checked)} /> Buyers can pick up</label>
        {s.delivery.enabled && (
          <>
            <div><label className="label" htmlFor="fee">Delivery fee (ETB)</label><input id="fee" type="number" min="0" className="input" value={s.delivery.fee} onChange={(e) => del('fee', e.target.value)} /></div>
            <div><label className="label" htmlFor="fo">Free delivery over (ETB, 0 for never)</label><input id="fo" type="number" min="0" className="input" value={s.delivery.freeOver} onChange={(e) => del('freeOver', e.target.value)} /></div>
            <div className="sm:col-span-2"><label className="label" htmlFor="ar">Areas you deliver to</label><input id="ar" className="input" value={s.delivery.areas} onChange={(e) => del('areas', e.target.value)} placeholder="Bole, Piassa, CMC, Megenagna" /></div>
          </>
        )}
        {s.delivery.pickupEnabled && <div className="sm:col-span-2"><label className="label" htmlFor="pa">Pickup address</label><input id="pa" className="input" value={s.delivery.pickupAddress} onChange={(e) => del('pickupAddress', e.target.value)} /></div>}
      </section>

      <section className="card space-y-5 p-5">
        <div>
          <h2 className="text-lg font-bold">How you get paid</h2>
          <p className="mt-1 text-sm text-ink-600">Buyers see these accounts at checkout, send the money, then attach their screenshot and SMS for you to review. Leave a method empty to turn it off.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label" htmlFor="tn">Telebirr number</label><input id="tn" className="input" inputMode="tel" value={s.payments.telebirr.number} onChange={acc('telebirr', 'number')} /></div>
          <div><label className="label" htmlFor="th">Name on Telebirr</label><input id="th" className="input" value={s.payments.telebirr.holder} onChange={acc('telebirr', 'holder')} /></div>
          <div><label className="label" htmlFor="cn">CBE account number</label><input id="cn" className="input" inputMode="numeric" value={s.payments.cbe.number} onChange={acc('cbe', 'number')} /></div>
          <div><label className="label" htmlFor="ch">Name on CBE account</label><input id="ch" className="input" value={s.payments.cbe.holder} onChange={acc('cbe', 'holder')} /></div>
        </div>

        <div>
          <p className="label">Other banks</p>
          <datalist id="banks">{BANK_SUGGESTIONS.map((b) => <option key={b} value={b} />)}</datalist>
          <div className="space-y-3">
            {banks.map((b, i) => (
              <div key={i} className="grid gap-2 sm:grid-cols-[1fr_1fr_1fr_auto]">
                <input list="banks" className="input" placeholder="Bank" aria-label="Bank name" value={b.bank} onChange={(e) => setBanks(banks.map((x, j) => (j === i ? { ...x, bank: e.target.value } : x)))} />
                <input className="input" placeholder="Account number" aria-label="Account number" value={b.number} onChange={(e) => setBanks(banks.map((x, j) => (j === i ? { ...x, number: e.target.value } : x)))} />
                <input className="input" placeholder="Account name" aria-label="Account name" value={b.holder} onChange={(e) => setBanks(banks.map((x, j) => (j === i ? { ...x, holder: e.target.value } : x)))} />
                <button type="button" onClick={() => setBanks(banks.filter((_, j) => j !== i))} className="grid h-11 w-11 place-items-center rounded-md hover:bg-cream-200" aria-label="Remove bank"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
          <button type="button" onClick={() => setBanks([...banks, { bank: '', number: '', holder: '' }])} className="btn btn-line btn-sm mt-3"><Plus className="h-4 w-4" aria-hidden="true" /> Add a bank</button>
        </div>

        <label className="flex items-center gap-2.5 text-sm font-medium"><input type="checkbox" className="h-4 w-4 accent-[#C2500F]" checked={s.payments.cashOnDelivery} onChange={(e) => setS((x) => ({ ...x, payments: { ...x.payments, cashOnDelivery: e.target.checked } }))} /> Accept cash on delivery</label>
      </section>

      {error && <p className="text-sm font-medium text-burnt" role="alert">{error}</p>}
      {saved && <p className="text-sm font-medium" role="status">Saved.</p>}
      <button disabled={busy} className="btn btn-burnt">{busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />} Save settings</button>
    </form>
  );
}
