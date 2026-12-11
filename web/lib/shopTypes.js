// web/lib/shopTypes.js
import { glbIdsFor } from '@/lib/glbModels';

const BASE_TYPES = [
  {
    id: 'jewelry', label: 'Jewelry shop', icon: 'Gem',
    categories: ['Rings', 'Necklaces', 'Bracelets', 'Earrings', 'Watches'],
    presets: ['ring', 'necklace', 'bangle', 'watch'], sizes: ['rings'],
  },
  {
    id: 'art', label: 'Art gallery', icon: 'Palette',
    categories: ['Paintings', 'Prints and posters', 'Photography', 'Drawings', 'Sculptures', 'Handmade crafts'],
    presets: ['box'], sizes: [],
  },
  {
    id: 'hair', label: 'Human hair shop', icon: 'Waves',
    categories: ['Bundles', 'Wigs', 'Closures and frontals', 'Hair care'],
    presets: ['hair'], sizes: [],
  },
  {
    id: 'shoes', label: 'Shoe shop', icon: 'Footprints',
    categories: ['Sneakers', 'Boots', 'Sandals', 'Formal shoes', 'Kids shoes'],
    presets: ['sneaker'], sizes: ['shoes'],
  },
  {
    id: 'clothing', label: 'Clothing shop', icon: 'Shirt',
    categories: ['Shirts', 'Hoodies & jackets', 'Trousers & jeans', 'Dresses', 'Kids'],
    presets: ['tshirt'], sizes: ['clothes', 'jeans'],
  },
  {
    id: 'electronics', label: 'Electronics shop', icon: 'Smartphone',
    categories: ['Phones', 'Laptops', 'Headphones', 'Watches', 'Accessories'],
    presets: ['phone', 'headphones', 'watch'], sizes: [],
  },
  {
    id: 'bags', label: 'Bags and accessories', icon: 'Backpack',
    categories: ['Handbags', 'Backpacks', 'Wallets', 'Belts', 'Sunglasses'],
    presets: ['handbag', 'box'], sizes: [],
  },
  {
    id: 'beauty', label: 'Beauty and perfume', icon: 'Sparkles',
    categories: ['Perfume', 'Makeup', 'Skincare', 'Hair care'],
    presets: ['box'], sizes: [],
  },
  {
    id: 'home', label: 'Home and kitchen', icon: 'Sofa',
    categories: ['Furniture', 'Kitchen', 'Decor', 'Bedding'],
    presets: ['box'], sizes: [],
  },
  {
    id: 'general', label: 'General store', icon: 'Store',
    categories: ['Shirts', 'Hoodies & jackets', 'Trousers & jeans', 'Shoes', 'Bags', 'Accessories', 'Electronics', 'Home', 'Other'],
    presets: ['box', 'phone', 'sneaker', 'tshirt', 'handbag', 'watch', 'ring'], sizes: ['clothes', 'jeans', 'shoes'],
  },
];

export const SHOP_TYPES = BASE_TYPES.map((t) => ({ ...t, presets: [...new Set([...glbIdsFor(t.id), ...t.presets])] }));

export const CATEGORIES = [...new Set(SHOP_TYPES.flatMap((t) => t.categories))];

export function shopType(id) {
  return SHOP_TYPES.find((t) => t.id === id) || SHOP_TYPES[SHOP_TYPES.length - 1];
}
