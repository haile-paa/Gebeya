// web/components/StoreRoom.js
'use client';

import dynamic from 'next/dynamic';

const Scene = dynamic(() => import('@/components/StoreRoomScene'), {
  ssr: false,
  loading: () => <div className="absolute inset-0 bg-cream-200" />,
});

export default function StoreRoom(props) {
  return <Scene {...props} />;
}
