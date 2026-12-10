// web/app/dashboard/orders/page.js
'use client';

import { useCallback, useEffect, useState } from 'react';
import { ExternalLink, MapPin, Phone } from 'lucide-react';
import { api, imgUrl } from '@/lib/api';
import { etb, dateLabel } from '@/lib/format';
import { PAY_METHOD } from '@/lib/constants';
import { OrderChip, PayChip } from '@/components/Status';

const TABS = [
  ['review', 'Needs review', '?pay=pending_review'],
  ['placed', 'New', '?status=placed'],
  ['confirmed', 'Confirmed', '?status=confirmed'],
  ['shipped', 'On the way', '?status=shipped'],
  ['delivered', 'Delivered', '?status=delivered'],
  ['all', 'All', ''],
];

const NEXT = {
  placed: [['confirmed', 'Confirm order', 'cod']],
  confirmed: [['shipped', 'Mark as shipped']],
  shipped: [['delivered', 'Mark as delivered']],
};

function OrderCard({ o, onChange }) {
  const [rejecting, setRejecting] = useState(false);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function run(fn) {
    setBusy(true);
    setError('');
    try {
      await fn();
      setRejecting(false);
      onChange();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  const review = (action) => run(() => api(`/seller/orders/${o.id}/payment`, { method: 'PATCH', body: { action, note } }));
  const move = (status) => run(() => api(`/seller/orders/${o.id}/status`, { method: 'PATCH', body: { status } }));
  const pay = o.payment;
  const steps = (NEXT[o.status] || []).filter(([, , only]) => !only || pay.method === only);
  const canCancel = o.status === 'placed' || o.status === 'confirmed';

  return (
    <article className="card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-display text-xl font-extrabold">{o.code}</p>
          <p className="text-sm text-ink-600">{dateLabel(o.createdAt)}{o.isPreOrder ? ', includes pre-order' : ''}</p>
        </div>
        <div className="flex flex-wrap gap-2"><OrderChip status={o.status} /><PayChip status={pay.status} /></div>
      </div>

      <div className="mt-4 grid gap-5 md:grid-cols-2">
        <div>
          <ul className="divide-y divide-ink/10 text-sm">
            {o.items.map((it, i) => (
              <li key={i} className="flex items-center gap-3 py-2.5">
                <div className="h-12 w-10 shrink-0 overflow-hidden rounded bg-cream-200">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {it.image && <img src={imgUrl(it.image)} alt="" className="h-full w-full object-cover" />}
                </div>
                <div className="flex-1"><p className="font-semibold">{it.title}</p><p className="text-ink-600">{[it.brand, it.color, it.size, `x${it.qty}`].filter(Boolean).join(', ')}</p></div>
                <p className="font-semibold">{etb(it.unitPrice * it.qty)}</p>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-right text-sm text-ink-600">Delivery {o.deliveryFee ? etb(o.deliveryFee) : 'free'}</p>
          <p className="text-right text-lg font-extrabold">{etb(o.total)}</p>
        </div>

        <div className="space-y-4 text-sm">
          <div className="rounded-md bg-cream-200 p-3">
            <p className="font-semibold">{o.delivery.name}</p>
            <p className="mt-1 flex items-center gap-1.5 text-ink-800"><Phone className="h-3.5 w-3.5" aria-hidden="true" /> <a href={`tel:${o.delivery.phone}`} className="hover:underline">{o.delivery.phone}</a></p>
            <p className="mt-1 flex items-start gap-1.5 text-ink-800"><MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" /> {o.delivery.method === 'pickup' ? 'Pickup at the shop' : `${o.delivery.city}, ${o.delivery.address}`}</p>
          </div>

          <div>
            <p className="font-semibold">{PAY_METHOD[pay.method]}{pay.bankName ? `, ${pay.bankName}` : ''}</p>
            {pay.reference && <p className="text-ink-600">Reference: {pay.reference}</p>}
            {pay.screenshotUrl && (
              <a href={imgUrl(pay.screenshotUrl)} target="_blank" rel="noreferrer" className="mt-2 block w-40 overflow-hidden rounded-md border border-ink/20">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={imgUrl(pay.screenshotUrl)} alt="Payment screenshot" className="h-40 w-full object-cover" />
                <span className="flex items-center justify-center gap-1 bg-cream-200 py-1 text-xs font-semibold"><ExternalLink className="h-3 w-3" aria-hidden="true" /> Open full size</span>
              </a>
            )}
            {pay.messageText && <p className="mt-2 whitespace-pre-line rounded-md border border-ink/15 bg-cream-50 p-3 text-ink-800">{pay.messageText}</p>}
            {pay.status === 'rejected' && pay.reviewNote && <p className="mt-2 text-burnt">Rejected: {pay.reviewNote}</p>}
          </div>
        </div>
      </div>

      {error && <p className="mt-4 text-sm font-medium text-burnt" role="alert">{error}</p>}

      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-ink/10 pt-4">
        {pay.status === 'pending_review' && !rejecting && (
          <>
            <button disabled={busy} onClick={() => review('accept')} className="btn btn-ink btn-sm">Accept payment</button>
            <button disabled={busy} onClick={() => setRejecting(true)} className="btn btn-line btn-sm">Reject</button>
          </>
        )}
        {rejecting && (
          <div className="flex w-full flex-wrap items-center gap-2">
            <input className="input min-w-0 flex-1" placeholder="Why? For example: amount does not match" value={note} onChange={(e) => setNote(e.target.value)} aria-label="Reason for rejecting" />
            <button disabled={busy || !note.trim()} onClick={() => review('reject')} className="btn btn-burnt btn-sm">Send rejection</button>
            <button onClick={() => setRejecting(false)} className="btn btn-line btn-sm">Back</button>
          </div>
        )}
        {steps.map(([status, label]) => <button key={status} disabled={busy} onClick={() => move(status)} className="btn btn-ink btn-sm">{label}</button>)}
        {canCancel && <button disabled={busy} onClick={() => window.confirm('Cancel this order? Stock goes back to the product.') && move('cancelled')} className="ml-auto text-sm font-semibold text-ink-600 hover:text-burnt">Cancel order</button>}
      </div>
    </article>
  );
}

export default function SellerOrders() {
  const [tab, setTab] = useState('review');
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    const q = TABS.find((t) => t[0] === tab)[2];
    api(`/seller/orders${q}`).then((d) => setOrders(d.items)).catch((e) => setError(e.message));
  }, [tab]);

  useEffect(() => {
    setOrders(null);
    load();
  }, [load]);

  return (
    <div>
      <h1 className="text-4xl font-extrabold">Orders</h1>
      <div className="mt-5 flex gap-2 overflow-x-auto pb-1" role="tablist">
        {TABS.map(([key, label]) => (
          <button key={key} role="tab" aria-selected={tab === key} onClick={() => setTab(key)} className={`chip shrink-0 ${tab === key ? 'chip-on' : ''}`}>{label}</button>
        ))}
      </div>
      {error && <p className="mt-4 text-sm text-burnt" role="alert">{error}</p>}
      <div className="mt-6 space-y-5">
        {!orders && <div className="skeleton h-48" />}
        {orders?.length === 0 && <p className="rounded-lg border border-dashed border-ink/25 py-14 text-center text-sm text-ink-600">Nothing here right now.</p>}
        {orders?.map((o) => <OrderCard key={o.id} o={o} onChange={load} />)}
      </div>
    </div>
  );
}
