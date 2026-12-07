import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

import ProductFilters from "@/components/product/ProductFilters";
import ProductListing from "@/components/product/ProductListing";
import { ProductGridSkeleton } from "@/components/product/ProductGrid";
import { getCategory } from "@/constants/categories";

type Props = {
  params: Promise<{ categorySlug: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { categorySlug } = await params;
  const category = getCategory(categorySlug);
  return { title: category ? category.label : "Products" };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { categorySlug } = await params;
  const category = getCategory(categorySlug);

  // Unknown slugs like /products/category/banana show the 404 page
  if (!category) notFound();

  const sp = await searchParams;

  return (
    <>
      <header>
        <nav aria-label="Breadcrumb" className="text-sm text-muted">
          <ol className="flex items-center gap-2">
            <li>
              <Link
                href="/products"
                className="rounded hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                Products
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li aria-current="page" className="text-ink">
              {category.label}
            </li>
          </ol>
        </nav>

        <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
          {category.label}
        </h1>
      </header>

      <section aria-label={`${category.label} products`} className="mt-6">
        {/* useSearchParams inside ProductFilters needs a Suspense boundary, or `next build` fails */}
        <Suspense fallback={<div className="h-11" aria-hidden />}>
          <ProductFilters />
        </Suspense>

        <div className="mt-6">
          {/* The key makes the skeleton show again whenever a filter or page changes */}
          <Suspense key={JSON.stringify(sp)} fallback={<ProductGridSkeleton />}>
            <ProductListing
              categorySlug={category.slug}
              basePath={`/products/category/${category.slug}`}
              searchParams={sp}
            />
          </Suspense>
        </div>
      </section>
    </>
  );
}