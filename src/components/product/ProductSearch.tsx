import { Suspense } from "react";
import type { Metadata } from "next";

import CategoryButtons from "@/components/product/CategoryButtons";
import BrandButtons from "@/components/product/BrandButtons";
import ProductFilters from "@/components/product/ProductFilters";
import ProductListing from "@/components/product/ProductListing";
import { ProductGridSkeleton } from "@/components/product/ProductGrid";
import { getCategory } from "@/constants/categories";
import { getBrand } from "@/constants/brands";

export const metadata: Metadata = { title: "Products" };

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;

  const category = getCategory(sp.category ?? "");
  // Only keep a brand filter once a category is chosen, and ensure it matches that category
  let brand = category ? getBrand(sp.brand ?? "") : undefined;
  if (brand && category && !brand.categories.includes(category.slug)) brand = undefined;

  const q = sp.q?.trim() || undefined;
  const cleaned = { ...sp, category: category?.slug, brand: brand?.slug, q };

  const title = [brand?.label, category?.label].filter(Boolean).join(" ") || "Explore interest";

  return (
    <>
      <header>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          {q ? <>Results for &ldquo;{q}&rdquo;</> : title}
        </h1>
      </header>

      <div className="mt-5 space-y-3">
        <CategoryButtons active={category?.slug} query={cleaned} />
        {category && (
          <BrandButtons category={category.slug} active={brand?.slug} query={cleaned} />
        )}
      </div>

      <section aria-label="Product catalogue" className="mt-6">
        <Suspense fallback={<div className="h-11" aria-hidden />}>
          <ProductFilters />
        </Suspense>

        <div className="mt-6">
          <Suspense key={JSON.stringify(cleaned)} fallback={<ProductGridSkeleton count={12} />}>
            <ProductListing basePath="/products" searchParams={cleaned} />
          </Suspense>
        </div>
      </section>
    </>
  );
}