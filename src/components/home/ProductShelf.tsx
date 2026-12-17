import Link from "next/link";

import ProductGrid from "@/components/product/ProductGrid";
import type { Product } from "@/types/product";

interface Props {
  id: string;
  title: string;
  href: string;
  products: Product[];
  linkLabel?: string;
}

/** A titled row of products with a "view all" link. Renders nothing when empty. */
export default function ProductShelf({ id, title, href, products, linkLabel = "View all" }: Props) {
  if (products.length === 0) return null;

  return (
    <section aria-labelledby={id} className="container-x pt-10 sm:pt-20">
      <div className="mb-4 flex items-baseline justify-between gap-4 border-b border-line pb-3 sm:mb-6">
        <h2 id={id} className="text-xl font-semibold tracking-tight sm:text-3xl">
          {title}
        </h2>
        <Link
          href={href}
          className="shrink-0 text-sm font-semibold text-accent underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          {linkLabel}
        </Link>
      </div>

      <ProductGrid
        products={products}
        className="grid grid-cols-2 gap-x-2 gap-y-6 sm:gap-x-4 sm:gap-y-9 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-5"
      />
    </section>
  );
}