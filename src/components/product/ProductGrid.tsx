import ProductCard from "@/components/product/ProductCard";
import type { Product } from "@/types/product";

const GRID =
  "grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-4 sm:gap-y-10 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5";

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

export function ProductGridSkeleton({ count = 10 }: { count?: number }) {
  return (
    <div className={GRID} aria-busy="true" aria-label="Loading products">
      {Array.from({ length: count }, (_, i) => (
        <div key={i}>
          <div className="aspect-[4/5] animate-pulse rounded-md bg-sand" />
          <div className="mt-3 h-4 w-4/5 animate-pulse rounded bg-sand" />
          <div className="mt-2 h-5 w-1/2 animate-pulse rounded bg-sand" />
          <div className="mt-3 h-10 animate-pulse rounded-md bg-sand" />
        </div>
      ))}
    </div>
  );
}