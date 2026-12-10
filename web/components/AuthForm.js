// web/components/AuthForm.js
'use client';

import Link from 'next/link';
import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/components/Providers';
import { SHOP_TYPES } from '@/lib/shopTypes';
import { TypeIcon } from '@/components/CategoryIcon';

function Form({ mode }) {
  const router = useRouter();
  const params = useSearchParams();
  const { signIn } = useAuth();
  const next = params.get('next') || '';
  const [role, setRole] = useState(params.get('role') === 'seller' ? 'seller' : 'buyer');
  const [f, setF] = useState({ name: '', phone: '', password: '', shopName: '', shopType: 'clothing' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const register = mode === 'register';
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const data = register
        ? await api('/auth/register', { method: 'POST', body: { ...f, role } })
        : await api('/auth/login', { method: 'POST', body: { phone: f.phone, password: f.password } });
      signIn(data);
      router.replace(next || (data.user.role === 'seller' ? '/dashboard' : '/'));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const other = (register ? '/login' : '/register') + (next ? `?next=${encodeURIComponent(next)}` : '');

  return (
    <div className="wrap grid min-h-[70vh] place-items-center py-12">
      <form onSubmit={submit} className="card w-full max-w-md p-7">
        <h1 className="text-3xl font-extrabold">{register ? (role === 'seller' ? 'Open your shop' : 'Create your account') : 'Welcome back'}</h1>
        <p className="mt-1 text-sm text-ink-600">
          {register ? (next ? 'Create an account to place your order. It takes a minute.' : 'Browse freely. You only need an account to order or sell.') : 'Sign in with your phone number.'}
        </p>

        {register && (
          <div className="mt-6 grid grid-cols-2 gap-1 rounded-md bg-cream-200 p-1" role="tablist" aria-label="Account type">
            {[['buyer', 'I want to buy'], ['seller', 'I want to sell']].map(([v, l]) => (
              <button type="button" key={v} role="tab" aria-selected={role === v} onClick={() => setRole(v)} className={`rounded px-3 py-2 text-sm font-semibold ${role === v ? 'bg-ink text-cream' : ''}`}>{l}</button>
            ))}
          </div>
        )}

        <div className="mt-5 space-y-4">
          {register && (
            <div><label className="label" htmlFor="name">Full name</label><input id="name" className="input" value={f.name} onChange={set('name')} required autoComplete="name" /></div>
          )}
          <div><label className="label" htmlFor="phone">Phone number</label><input id="phone" className="input" inputMode="tel" placeholder="09 12 34 56 78" value={f.phone} onChange={set('phone')} required autoComplete="tel" /></div>
          <div><label className="label" htmlFor="pw">Password</label><input id="pw" type="password" className="input" value={f.password} onChange={set('password')} required minLength={6} autoComplete={register ? 'new-password' : 'current-password'} /></div>
          {register && role === 'seller' && (
            <>
              <div><label className="label" htmlFor="shop">Shop name</label><input id="shop" className="input" value={f.shopName} onChange={set('shopName')} required placeholder="Habesha Kicks" /></div>
              <fieldset>
                <legend className="label">What do you sell?</legend>
                <div className="grid grid-cols-2 gap-2">
                  {SHOP_TYPES.map((t) => (
                    <label key={t.id} className={`flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2.5 text-sm font-medium ${f.shopType === t.id ? 'border-ink bg-ink text-cream' : 'border-ink/25'}`}>
                      <input type="radio" name="shopType" className="sr-only" checked={f.shopType === t.id} onChange={() => setF((s) => ({ ...s, shopType: t.id }))} />
                      <TypeIcon id={t.id} className="h-4 w-4 shrink-0" /> {t.label}
                    </label>
                  ))}
                </div>
              </fieldset>
            </>
          )}
        </div>

        {error && <p className="mt-4 text-sm font-medium text-burnt" role="alert">{error}</p>}

        <button disabled={busy} className="btn btn-ink mt-6 w-full">
          {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {register ? (role === 'seller' ? 'Create account and shop' : 'Create account') : 'Sign in'}
        </button>
        <p className="mt-5 text-center text-sm text-ink-600">
          {register ? 'Already have an account?' : 'New here?'}{' '}
          <Link href={other} className="font-semibold text-burnt hover:underline">{register ? 'Sign in' : 'Create an account'}</Link>
        </p>
      </form>
    </div>
  );
}

export default function AuthForm({ mode }) {
  return (
    <Suspense fallback={<div className="wrap py-12"><div className="skeleton mx-auto h-96 max-w-md" /></div>}>
      <Form mode={mode} />
    </Suspense>
  );
}
