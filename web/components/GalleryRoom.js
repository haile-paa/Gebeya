// web/components/GalleryRoom.js
'use client';

import dynamic from 'next/dynamic';

const Scene = dynamic(() => import('@/components/GalleryRoomScene'), {
  ssr: false,
  loading: () => <div className="skeleton h-full w-full" />,
});

export default function GalleryRoom(props) {
  return <Scene {...props} />;
}
