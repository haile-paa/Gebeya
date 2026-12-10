// web/app/checkout/page.js
'use client';

import Link from 'next/link';
import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Banknote, Landmark, Loader2, Smartphone, Store, Truck } from 'lucide-react';
import { api, imgUrl } from '@/lib/api';
import { etb } from '@/lib/format';
import { useAuth, useCart } from '@/components/Providers';
import ImageUpload from '@/components/ImageUpload';

function Checkout() {
  const router = useRouter();
  const params = useSearchParams();
  const shopId = params.get('shop');
  const { user, ready } = useAuth();
  const { items, loaded, clearShop } = useCart();
  const lines = items.filter((i) => i.shopId === shopId);
  const slug = lines[0]?.shopSlug;

  const [shop, setShop] = useState(null);
  const [method, setMethod] = useState('delivery');
  const [pay, setPay] = useState('');
  const [bank, setBank] = useState('');
  const [form, setForm] = useState({ name: '', phone: '', city: '', address: '' });
  const [shots, setShots] = useState([]);
  const [message, setMessage] = useState('');
  const [reference, setReference] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (ready && !user && shopId) router.replace(`/register?next=${encodeURIComponent(`/checkout?shop=${shopId}`)}`);
  }, [ready, user, shopId, router]);

  useEffect(() => {
    if (user) setForm((f) => ({ ...f, name: f.name || user.name, phone: f.phone || user.phone }));
  }, [user]);

  useEffect(() => {
    if (!slug) return;
    api(`/shops/${slug}`).then((s) => {
      setShop(s);
      setMethod(s.delivery.enabled ? 'delivery' : 'pickup');
    }).catch((e) => setError(e.message));
  }, [slug]);

  if (!loaded || !ready) return <div className="wrap py-10"><div className="skeleton h-64" /></div>;
  if (lines.length === 0) {
    return (
      <div className="wrap py-24 text-center">
        <h1 className="text-3xl font-extrabold">Nothing to check out</h1>
        <Link href="/cart" className="btn btn-ink mt-6">Back to cart</Link>
      </div>
    );
  }
  if (!shop) return <div className="wrap py-10">{error ? <p className="text-burnt" role="alert">{error}</p> : <div className="skeleton h-64" />}</div>;

  const subtotal = lines.reduce((n, l) => n + l.unitPrice * l.qty, 0);
  let fee = 0;
  if (method === 'delivery') {
    fee = shop.delivery.fee;
    if (shop.delivery.freeOver > 0 && subtotal >= shop.delivery.freeOver) fee = 0;
  }
  const total = subtotal + fee;
  const pre = lines.some((l) => l.preOrder);
  const p = shop.payments;
  const needsProof = pay && pay !== 'cod';
  const account = pay === 'telebirr' ? p.telebirr : pay === 'cbe' ? p.cbe : pay === 'bank' ? p.otherBanks.find((b) => b.bank === bank) : null;
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function place(e) {
    e.preventDefault();
    setError('');
    if (!pay) return setError('Choose how you want to pay.');
    if (pay === 'bank' && !bank) return setError('Choose which bank you paid into.');
    setBusy(true);
    try {
      const order = await api('/orders', {
        method: 'POST',
        body: {
          shopId,
          items: lines.map((l) => ({ productId: l.productId, color: l.color, size: l.size, qty: l.qty })),
          delivery: { method, ...form },
          paymentMethod: pay,
          bankName: bank,
          screenshotUrl: shots[0] || '',
          messageText: message,
          reference,
        },
      });
      clearShop(shopId);
      router.replace(`/orders?placed=${order.code}`);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  const option = (value, Icon, title, sub) => (
    <label key={value} className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 ${pay === value ? 'border-ink bg-cream-50' : 'border-ink/20'}`}>
      <input type="radio" name="pay" className="mt-1 accent-[#C2500F]" checked={pay === value} onChange={() => setPay(value)} />
      <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
      <span><span className="block font-semibold">{title}</span><span className="text-sm text-ink-600">{sub}</span></span>
    </label>
  );

  return (
    <form onSubmit={place} className="wrap grid gap-10 py-10 lg:grid-cols-[1fr_380px]">
      <div className="space-y-10">
        <header>
          <h1 className="text-4xl font-extrabold md:text-5xl">Checkout</h1>
          <p className="mt-2 flex items-center gap-2 text-sm text-ink-600"><Store className="h-4 w-4" aria-hidden="true" /> Ordering from {shop.name}</p>
        </header>

        <section>
          <h2 className="text-2xl font-bold">How do you want it?</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {shop.delivery.enabled && (
              <label className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 ${method === 'delivery' ? 'border-ink bg-cream-50' : 'border-ink/20'}`}>
                <input type="radio" name="m" className="mt-1 accent-[#C2500F]" checked={method === 'delivery'} onChange={() => setMethod('delivery')} />
                <Truck className="mt-0.5 h-5 w-5" aria-hidden="true" />
                <span><span className="block font-semibold">Delivery</span><span className="text-sm text-ink-600">{shop.delivery.fee > 0 ? etb(shop.delivery.fee) : 'Free'}{shop.delivery.freeOver > 0 && `, free over ${etb(shop.delivery.freeOver)}`}</span></span>
              </label>
            )}
            {shop.delivery.pickupEnabled && (
              <label className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 ${method === 'pickup' ? 'border-ink bg-cream-50' : 'border-ink/20'}`}>
                <input type="radio" name="m" className="mt-1 accent-[#C2500F]" checked={method === 'pickup'} onChange={() => setMethod('pickup')} />
                <Store className="mt-0.5 h-5 w-5" aria-hidden="true" />
                <span><span className="block font-semibold">Pickup</span><span className="text-sm text-ink-600">{shop.delivery.pickupAddress || 'Collect from the shop'}</span></span>
              </label>
            )}
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div><label className="label" htmlFor="n">Full name</label><input id="n" className="input" value={form.name} onChange={set('name')} required /></div>
            <div><label className="label" htmlFor="ph">Phone</label><input id="ph" className="input" inputMode="tel" value={form.phone} onChange={set('phone')} required /></div>
            {method === 'delivery' && (
              <>
                <div><label className="label" htmlFor="c">City</label><input id="c" className="input" value={form.city} onChange={set('city')} required /></div>
                <div><label className="label" htmlFor="a">Address or landmark</label><input id="a" className="input" value={form.address} onChange={set('address')} required /></div>
              </>
            )}
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-bold">How will you pay?</h2>
          <div className="mt-4 grid gap-3">
            {p.telebirr.number && option('telebirr', Smartphone, 'Telebirr', 'Send the money, then attach your screenshot')}
            {p.cbe.number && option('cbe', Landmark, 'CBE', 'Transfer to the shop account, then attach your proof')}
            {p.otherBanks.length > 0 && option('bank', Landmark, 'Other bank', 'Choose a bank the shop accepts')}
            {p.cashOnDelivery && option('cod', Banknote, 'Cash on delivery', 'Pay when you receive the order')}
            {!p.telebirr.number && !p.cbe.number && p.otherBanks.length === 0 && !p.cashOnDelivery && (
              <p className="rounded-md bg-burnt-100 p-3 text-sm text-burnt-600">This shop has not set up a payment method yet. Contact the seller{shop.phone ? ` on ${shop.phone}` : ''}.</p>
            )}
          </div>

          {pay === 'bank' && (
            <div className="mt-4">
              <label className="label" htmlFor="bk">Bank</label>
              <select id="bk" className="input" value={bank} onChange={(e) => setBank(e.target.value)} required>
                <option value="">Choose a bank</option>
                {p.otherBanks.map((b) => <option key={b.bank} value={b.bank}>{b.bank}</option>)}
              </select>
            </div>
          )}

          {needsProof && (
            <div className="card mt-5 space-y-5 p-5">
              {account?.number && (
                <div className="rounded-md bg-ink p-4 text-cream">
                  <p className="text-sm text-cream/70">Send {etb(total)} to</p>
                  <p className="mt-1 font-display text-2xl font-extrabold tracking-wide">{account.number}</p>
                  {account.holder && <p className="text-sm text-cream/70">{account.holder}</p>}
                </div>
              )}
              <div>
                <p className="label">Payment screenshot</p>
                <ImageUpload urls={shots} onChange={setShots} max={1} label="Attach" />
              </div>
              <div>
                <label className="label" htmlFor="msg">Confirmation message (SMS text)</label>
                <textarea id="msg" rows={3} className="input" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Paste the message you received from the bank or Telebirr" />
                <p className="mt-1 text-xs text-ink-600">A screenshot or the message is required. Adding both helps the seller confirm faster.</p>
              </div>
              <div><label className="label" htmlFor="ref">Transaction reference (optional)</label><input id="ref" className="input" value={reference} onChange={(e) => setReference(e.target.value)} /></div>
            </div>
          )}
        </section>
      </div>

      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="card p-5">
          <h2 className="text-xl font-bold">Your order</h2>
          <ul className="mt-4 space-y-3">
            {lines.map((l) => (
              <li key={l.key} className="flex gap-3 text-sm">
                <div className="h-14 w-12 shrink-0 overflow-hidden rounded bg-cream-200">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {l.image && <img src={imgUrl(l.image)} alt="" className="h-full w-full object-cover" />}
                </div>
                <div className="flex-1"><p className="font-semibold">{l.title}</p><p className="text-ink-600">{[l.color, l.size, `x${l.qty}`].filter(Boolean).join(', ')}</p></div>
                <p className="font-semibold">{etb(l.unitPrice * l.qty)}</p>
              </li>
            ))}
          </ul>
          <dl className="mt-5 space-y-2 border-t border-ink/10 pt-4 text-sm">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{etb(subtotal)}</dd></div>
            <div className="flex justify-between"><dt>Delivery</dt><dd>{method === 'pickup' ? 'Pickup' : fee === 0 ? 'Free' : etb(fee)}</dd></div>
            <div className="flex justify-between text-lg font-extrabold"><dt>Total</dt><dd>{etb(total)}</dd></div>
          </dl>
          {pre && <p className="mt-4 rounded-md bg-cream-200 p-3 text-xs text-ink-800">This order includes pre-order items. The seller will confirm when they are ready.</p>}
          {error && <p className="mt-4 text-sm font-medium text-burnt" role="alert">{error}</p>}
          <button disabled={busy} className="btn btn-burnt mt-5 w-full">
            {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            Place order
          </button>
        </div>
      </aside>
    </form>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="wrap py-10"><div className="skeleton h-64" /></div>}>
      <Checkout />
    </Suspense>
  );
}
