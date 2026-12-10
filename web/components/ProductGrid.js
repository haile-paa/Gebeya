// web/components/ProductGrid.js
import ProductCard from '@/components/ProductCard';

export function GridSkeleton({ n = 8 }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: n }).map((_, i) => (
        <div key={i}>
          <div className="skeleton aspect-[4/5]" />
          <div className="skeleton mt-3 h-4 w-3/4" />
          <div className="skeleton mt-2 h-4 w-1/3" />
        </div>
      ))}
    </div>
  );
}

export default function ProductGrid({ items, loading, empty = 'No products yet.' }) {
  if (loading) return <GridSkeleton />;
  if (!items || items.length === 0) {
    return <p className="rounded-lg border border-dashed border-ink/25 py-14 text-center text-sm text-ink-600">{empty}</p>;
  }
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
      {items.map((p) => (
        <ProductCard key={p.id} p={p} />
      ))}
    </div>
  );
}
