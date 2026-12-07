import Link from "next/link";

import ProductFeed from "@/components/product/ProductFeed";
import { fetchProductBatch, type FeedBatch, type FeedFilters } from "@/lib/api/products";

type SearchParams = Record<string, string | undefined>;

// Ignore junk like ?min_price=abc so the API never gets a bad value
const cleanNumber = (value?: string) =>
  value && !Number.isNaN(Number(value)) && Number(value) >= 0 ? value : undefined;

export default async function ProductListing({
  categorySlug,
  searchParams,
}: {
  /** Set on /products/category/[slug]. On /products the category comes from ?category= */
  categorySlug?: string;
  /** No longer used (there are no page numbers now). Kept so existing pages still compile. */
  basePath?: string;
  searchParams: SearchParams;
}) {
  const filters: FeedFilters = {
    category: categorySlug ?? searchParams.category,
    brand: searchParams.brand,
    minPrice: cleanNumber(searchParams.min_price),
    maxPrice: cleanNumber(searchParams.max_price),
    q: searchParams.q?.trim() || undefined,
  };

  let first: FeedBatch;
  try {
    first = await fetchProductBatch(filters, 1);
  } catch (error) {
    console.error("Failed to load products", error);
    return (
      <div className="border border-line bg-white px-6 py-14 text-center">
        <h2 className="text-base font-semibold">We couldn&apos;t load the products</h2>
        <p className="mx-auto mt-1 max-w-xs text-sm text-muted">Please refresh the page in a moment.</p>
      </div>
    );
  }

  if (first.products.length === 0) {
    return (
      <div className="border border-line bg-white px-6 py-16 text-center">
        <h2 className="text-base font-semibold">No products found</h2>
        <p className="mx-auto mt-1 max-w-xs text-sm text-muted">
          Try a different search, price range or category.
        </p>
        <Link
          href="/products"
          className="mt-6 inline-flex h-11 items-center rounded-md bg-ink px-5 text-sm font-semibold text-white transition hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
        >
          See all products
        </Link>
      </div>
    );
  }

  return (
    <ProductFeed
      // a new filter must start a fresh feed, not keep the old one's state
      key={JSON.stringify(filters)}
      filters={filters}
      initial={first.products}
      initialHasMore={first.hasMore}
      // total={first.total}
    />
  );
}