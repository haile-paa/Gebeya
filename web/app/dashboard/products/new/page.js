// web/app/dashboard/products/new/page.js
'use client';

import ProductForm from '@/components/ProductForm';

export default function NewProduct() {
  return (
    <div className="max-w-3xl">
      <h1 className="mb-6 text-4xl font-extrabold">New product</h1>
      <ProductForm />
    </div>
  );
}
