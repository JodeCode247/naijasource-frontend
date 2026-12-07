import ProductGrid from "@/components/product/ProductGrid";
import type { Product } from "@/types/product";

export default function RelatedProducts({ products }: { products: Product[] }) {
  if (!products.length) return null;
  return (
    <ProductGrid
      products={products.slice(0, 4)}
      className="grid grid-cols-2 gap-x-4 gap-y-9 lg:grid-cols-4"
    />
  );
}
