import { Suspense } from "react";
import type { Metadata } from "next";

import ProductFilters from "@/components/product/ProductFilters";
import ProductListing from "@/components/product/ProductListing";
import { ProductGridSkeleton } from "@/components/product/ProductGrid";

export const metadata: Metadata = { title: "Search" };

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const query = sp.query?.trim() || "";

  const cleaned = {
    ...sp,
    query,
    category: undefined,
    brand: undefined,
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 pt-8 sm:px-6">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          {query ? (
            <>Results for &ldquo;{query}&rdquo;</>
          ) : (
            "Search"
          )}
        </h1>
      </header>

      {query ? (
        <section aria-label="Search results" className="mt-6">
          <Suspense fallback={<div className="h-11" aria-hidden />}>
            <ProductFilters />
          </Suspense>

          <div className="mt-6">
            <Suspense
              key={JSON.stringify(cleaned)}
              fallback={<ProductGridSkeleton count={12} />}
            >
              <ProductListing
                basePath="/search"
                searchParams={cleaned}
              />
            </Suspense>
          </div>
        </section>
      ) : (
        <p className="mt-8 text-muted">
          Type a product name in the search box above.
        </p>
      )}
    </div>
  );
}