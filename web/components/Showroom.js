// web/components/Showroom.js
'use client';

import dynamic from 'next/dynamic';

const ShowroomScene = dynamic(() => import('@/components/ShowroomScene'), {
  ssr: false,
  loading: () => <div className="skeleton h-[460px] w-full rounded-xl" />,
});

export default function Showroom(props) {
  return <ShowroomScene {...props} />;
}
