// web/components/Product3D.js
'use client';

import dynamic from 'next/dynamic';

const Scene = dynamic(() => import('@/components/Product3DScene'), {
  ssr: false,
  loading: () => <div className="skeleton h-[480px] w-full rounded-xl" />,
});

export default function Product3D(props) {
  return <Scene {...props} />;
}
