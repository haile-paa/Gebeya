// web/components/Providers.js
'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '@/lib/api';

const AuthCtx = createContext(null);
const CartCtx = createContext(null);

export const useAuth = () => useContext(AuthCtx);
export const useCart = () => useContext(CartCtx);

function AuthProvider({ children }) {
  const [token, setToken] = useState('');
  const [user, setUser] = useState(null);
  const [shop, setShop] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let stored = '';
    try {
      stored = window.localStorage.getItem('gebeya_token') || '';
    } catch {}
    if (!stored) {
      setReady(true);
      return;
    }
    setToken(stored);
    api('/me', { token: stored })
      .then((d) => {
        setUser(d.user);
        setShop(d.shop);
      })
      .catch(() => {
        try {
          window.localStorage.removeItem('gebeya_token');
        } catch {}
        setToken('');
      })
      .finally(() => setReady(true));
  }, []);

  const signIn = useCallback((data) => {
    try {
      window.localStorage.setItem('gebeya_token', data.token);
    } catch {}
    setToken(data.token);
    setUser(data.user);
    setShop(data.shop || null);
  }, []);

  const signOut = useCallback(() => {
    try {
      window.localStorage.removeItem('gebeya_token');
    } catch {}
    setToken('');
    setUser(null);
    setShop(null);
  }, []);

  const value = useMemo(
    () => ({ token, user, shop, ready, signIn, signOut, setShop }),
    [token, user, shop, ready, signIn, signOut]
  );
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem('gebeya_cart');
      if (raw) setItems(JSON.parse(raw));
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      window.localStorage.setItem('gebeya_cart', JSON.stringify(items));
    } catch {}
  }, [items, loaded]);

  const add = useCallback((line) => {
    const key = `${line.productId}|${line.color}|${line.size}`;
    setItems((prev) => {
      const found = prev.find((i) => i.key === key);
      if (!found) return [...prev, { ...line, key }];
      return prev.map((i) => (i.key === key ? { ...i, qty: Math.min(20, i.qty + line.qty) } : i));
    });
  }, []);

  const setQty = useCallback((key, qty) => {
    setItems((prev) =>
      qty < 1 ? prev.filter((i) => i.key !== key) : prev.map((i) => (i.key === key ? { ...i, qty: Math.min(20, qty) } : i))
    );
  }, []);

  const remove = useCallback((key) => setItems((prev) => prev.filter((i) => i.key !== key)), []);
  const clearShop = useCallback((shopId) => setItems((prev) => prev.filter((i) => i.shopId !== shopId)), []);

  const count = items.reduce((n, i) => n + i.qty, 0);
  const value = useMemo(
    () => ({ items, count, loaded, add, setQty, remove, clearShop }),
    [items, count, loaded, add, setQty, remove, clearShop]
  );
  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}

export default function Providers({ children }) {
  return (
    <AuthProvider>
      <CartProvider>{children}</CartProvider>
    </AuthProvider>
  );
}
