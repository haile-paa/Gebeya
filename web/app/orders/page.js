// web/app/orders/page.js
'use client';

import Link from 'next/link';
import { Suspense, useCallback, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { CircleCheck } from 'lucide-react';
import { api, imgUrl } from '@/lib/api';
import { etb, dateLabel } from '@/lib/format';
import { PAY_METHOD } from '@/lib/constants';
import { useAuth } from '@/components/Providers';
import { OrderChip, PayChip } from '@/components/Status';
import ImageUpload from '@/components/ImageUpload';

function Resubmit({ order, onDone }) {
  const [shots, setShots] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function send() {
    setBusy(true);
    setError('');
    try {
      await api(`/orders/${order.id}/proof`, { method: 'PUT', body: { screenshotUrl: shots[0] || '', messageText: message } });
      onDone();
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }

  return (
    <div className="mt-4 space-y-3 rounded-md bg-burnt-100 p-4">
      <p className="text-sm font-semibold text-burnt-600">The seller could not confirm your payment{order.payment.reviewNote ? `: ${order.payment.reviewNote}` : '.'} Send new proof below.</p>
      <ImageUpload urls={shots} onChange={setShots} label="Screenshot" />
      <textarea className="input" rows={2} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Paste the confirmation message" aria-label="Confirmation message" />
      {error && <p className="text-sm font-medium text-burnt" role="alert">{error}</p>}
      <button onClick={send} disabled={busy} className="btn btn-burnt btn-sm">Send new proof</button>
    </div>
  );
}

function Orders() {
  const router = useRouter();
  const params = useSearchParams();
  const { user, ready } = useAuth();
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    api('/orders/mine').then((d) => setOrders(d.items)).catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (!user) router.replace('/login?next=/orders');
    else load();
  }, [ready, user, router, load]);

  async function cancel(id) {
    try {
      await api(`/orders/${id}/cancel`, { method: 'POST' });
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  const placed = params.get('placed');

  return (
    <div className="wrap max-w-4xl py-10">
      <h1 className="text-4xl font-extrabold md:text-5xl">My orders</h1>
      {placed && (
        <p className="mt-5 flex items-start gap-2 rounded-md bg-ink p-4 text-sm text-cream">
          <CircleCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          Order {placed} placed. The seller will review your payment and confirm.
        </p>
      )}
      {error && <p className="mt-4 text-sm font-medium text-burnt" role="alert">{error}</p>}

      <div className="mt-8 space-y-6">
        {!orders && <div className="skeleton h-40" />}
        {orders && orders.length === 0 && (
          <div className="py-16 text-center"><p className="text-ink-600">You have not ordered anything yet.</p><Link href="/browse" className="btn btn-ink mt-5">Browse products</Link></div>
        )}
        {orders?.map((o) => (
          <article key={o.id} className="card p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-display text-xl font-extrabold">{o.code}</p>
                <p className="text-sm text-ink-600"><Link href={`/s/${o.shopSlug}`} className="hover:text-burnt hover:underline">{o.shopName}</Link>, {dateLabel(o.createdAt)}</p>
              </div>
              <div className="flex flex-wrap gap-2"><OrderChip status={o.status} /><PayChip status={o.payment.status} /></div>
            </div>
            <ul className="mt-4 divide-y divide-ink/10">
              {o.items.map((it, i) => (
                <li key={i} className="flex items-center gap-3 py-3 text-sm">
                  <div className="h-14 w-12 shrink-0 overflow-hidden rounded bg-cream-200">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {it.image && <img src={imgUrl(it.image)} alt="" className="h-full w-full object-cover" />}
                  </div>
                  <div className="flex-1"><p className="font-semibold">{it.title}</p><p className="text-ink-600">{[it.color, it.size, `x${it.qty}`, it.preOrder && 'Pre-order'].filter(Boolean).join(', ')}</p></div>
                  <p className="font-semibold">{etb(it.unitPrice * it.qty)}</p>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-4 text-sm">
              <p className="text-ink-600">{PAY_METHOD[o.payment.method]}{o.payment.bankName ? `, ${o.payment.bankName}` : ''} / {o.delivery.method === 'pickup' ? 'Pickup' : `Delivery to ${o.delivery.city}`}</p>
              <p className="text-lg font-extrabold">{etb(o.total)}</p>
            </div>
            {o.payment.status === 'rejected' && o.status === 'placed' && <Resubmit order={o} onDone={load} />}
            {o.status === 'placed' && o.payment.status !== 'accepted' && (
              <button onClick={() => cancel(o.id)} className="mt-4 text-sm font-semibold text-ink-600 underline-offset-2 hover:text-burnt hover:underline">Cancel order</button>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}

export default function OrdersPage() {
  return (
    <Suspense fallback={<div className="wrap py-10"><div className="skeleton h-40" /></div>}>
      <Orders />
    </Suspense>
  );
}
