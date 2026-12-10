// web/app/dashboard/products/[id]/page.js
'use client';

import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import ProductForm from '@/components/ProductForm';

export default function EditProduct() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/seller/products')
      .then((d) => {
        const found = d.items.find((p) => p.id === id);
        if (found) setProduct(found);
        else setError('Product not found.');
      })
      .catch((e) => setError(e.message));
  }, [id]);

  return (
    <div className="max-w-3xl">
      <h1 className="mb-6 text-4xl font-extrabold">Edit product</h1>
      {error && <p className="text-sm text-burnt" role="alert">{error}</p>}
      {!product && !error && <div className="skeleton h-64" />}
      {product && <ProductForm initial={product} productId={id} />}
    </div>
  );
}
