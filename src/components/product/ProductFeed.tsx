"use client";

import { useState } from "react";

import ProductGrid from "@/components/product/ProductGrid";
import { fetchProductBatch, type FeedFilters } from "@/lib/api/products";
import type { Product } from "@/types/product";

interface Props {
  filters: FeedFilters;
  initial: Product[];
  initialHasMore: boolean;
}

export default function ProductFeed({ filters, initial, initialHasMore }: Props) {
  const [products, setProducts] = useState(initial);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [announcement, setAnnouncement] = useState("");

  async function seeMore() {
    if (loading) return;
    setLoading(true);
    setError("");

    try {
      const next = await fetchProductBatch(filters, page + 1);

      // never show the same product twice
      const seen = new Set(products.map((p) => p.id));
      const fresh = next.products.filter((p) => !seen.has(p.id));

      setProducts([...products, ...fresh]);
      setPage(page + 1);
      setHasMore(next.hasMore && fresh.length > 0);
      setAnnouncement(`${fresh.length} more products loaded`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "We couldn't load more products.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <ProductGrid products={products} />

      <div className="mt-10 flex flex-col items-center gap-3 sm:mt-12">
        {hasMore ? (
          <button
            type="button"
            onClick={seeMore}
            disabled={loading}
            className="h-12 min-w-56 rounded-md border border-ink px-8 text-sm font-semibold transition hover:bg-ink hover:text-white disabled:cursor-wait disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
          >
            {loading ? "Loading…" : "See more products"}
          </button>
        ) : (
          <p className="text-sm text-muted">You&apos;ve reached the end.</p>
        )}

        {error && (
          <p role="alert" className="text-sm text-accent-dark">
            {error} Try again.
          </p>
        )}
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}