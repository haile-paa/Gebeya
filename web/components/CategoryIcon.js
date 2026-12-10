// web/components/CategoryIcon.js
import { Backpack, Footprints, Gem, Palette, Shirt, Smartphone, Sofa, Sparkles, Store, Tag, Waves } from 'lucide-react';
import { SHOP_TYPES } from '@/lib/shopTypes';

export const TYPE_ICONS = { Palette, Gem, Waves, Footprints, Shirt, Smartphone, Backpack, Sparkles, Sofa, Store };

export function TypeIcon({ id, className = 'h-6 w-6', strokeWidth = 1.6 }) {
  const type = SHOP_TYPES.find((t) => t.id === id);
  const Icon = (type && TYPE_ICONS[type.icon]) || Store;
  return <Icon className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
}

export default function CategoryIcon({ name, className = 'h-6 w-6', strokeWidth = 1.6 }) {
  const type = SHOP_TYPES.find((t) => t.id !== 'general' && t.categories.includes(name)) || SHOP_TYPES.find((t) => t.categories.includes(name));
  const Icon = (type && TYPE_ICONS[type.icon]) || Tag;
  return <Icon className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
}
