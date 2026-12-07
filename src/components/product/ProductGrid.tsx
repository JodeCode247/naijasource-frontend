import ProductCard from "@/components/product/ProductCard";
import type { Product } from "@/types/product";

const GRID =
  "grid grid-cols-3 gap-x-2.5 gap-y-7 sm:gap-x-4 sm:gap-y-9 md:grid-cols-5 xl:grid-cols-6";

export default function ProductGrid({
  products,
  className = GRID,
}: {
  products: Product[];
  className?: string;
}) {
  return (
    <div className={className}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

export function ProductGridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div className={GRID} aria-busy="true" aria-label="Loading products">
      {Array.from({ length: count }, (_, i) => (
        <div key={i}>
          <div className="aspect-[4/5] animate-pulse rounded-md bg-sand" />
          <div className="mt-2 h-3 w-4/5 animate-pulse rounded bg-sand" />
          <div className="mt-2 h-3 w-1/2 animate-pulse rounded bg-sand" />
          <div className="mt-3 h-8 animate-pulse rounded-md bg-sand sm:h-10" />
        </div>
      ))}
    </div>
  );
}