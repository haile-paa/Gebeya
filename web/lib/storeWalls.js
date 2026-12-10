// web/lib/storeWalls.js
// The sections of the front-page store room. `yaw` is the camera heading that faces the wall.
export const WALLS = [
  { key: 'clothing', label: 'Clothing', shopType: 'clothing', yaw: Math.PI / 4, shift: 1.9, kind: 'rail', preset: 'tshirt', slots: 9, cta: 'Start with clothing' },
  { key: 'shoes', label: 'Shoes', shopType: 'shoes', yaw: -Math.PI / 4, shift: -1.9, kind: 'wire', preset: 'sneaker', slots: 9, cta: 'Start with shoes' },
  { key: 'bags', label: 'Bags', shopType: 'bags', yaw: (-3 * Math.PI) / 4, kind: 'cubby', preset: 'handbag', slots: 9, cta: 'Start with bags' },
  { key: 'art', label: 'Art', shopType: 'art', yaw: -Math.PI / 4, shift: 2.8, noWall: true, kind: 'gallery', preset: 'box', slots: 6, cta: 'Visit the gallery' },
];

export const MORE_LINKS = [
  { label: 'Electronics', href: '/browse?shopType=electronics' },
  { label: 'Human hair', href: '/browse?shopType=hair' },
  { label: 'Beauty and perfume', href: '/browse?shopType=beauty' },
  { label: 'Home and kitchen', href: '/browse?shopType=home' },
  { label: 'Deals', href: '/browse?deals=1' },
  { label: 'All products', href: '/browse' },
];
