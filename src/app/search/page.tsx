import { Suspense } from "react";
import type { Metadata } from "next";

import ProductListing from "@/components/product/ProductListing";
import { ProductGridSkeleton } from "@/components/product/ProductGrid";

export const metadata: Metadata = { title: "Search" };

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const q = sp.q?.trim() ?? "";

  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 pt-8 sm:px-6">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
        {q ? <>Results for &ldquo;{q}&rdquo;</> : "Search"}
      </h1>

      <div className="mt-8">
        {q ? (
          <Suspense key={JSON.stringify(sp)} fallback={<ProductGridSkeleton />}>
            <ProductListing basePath="/search" searchParams={sp} />
          </Suspense>
        ) : (
          <p className="text-muted">Type a product name in the search box above.</p>
        )}
      </div>
    </div>
  );
}
