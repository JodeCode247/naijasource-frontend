import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

import ProductGallery from "@/components/product/ProductGallery";
import ProductPurchasePanel from "@/components/product/ProductPurchasePanel";
import { getProduct } from "@/lib/api/products";
import { ApiError } from "@/lib/api/client";
import { naira, percentOff } from "@/lib/format";
import type { Product } from "@/types/product";

type Props = { params: Promise<{ slug: string }> };

async function loadProduct(slug: string): Promise<Product> {
  try {
    return await getProduct(slug);
  } catch (error) {
    if (error instanceof ApiError && (error.status === 404 || error.status === 422)) notFound();
    throw error;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  try {
    const product = await getProduct(slug);
    return { title: product.title, description: product.description?.slice(0, 155) };
  } catch {
    return { title: "Product" };
  }
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await loadProduct(slug);

  const images = Array.isArray(product.images) ? product.images.filter(Boolean) : [];
  const off = percentOff(product.price, product.oldPrice);
  const savings =
    off > 0 && product.oldPrice && product.oldPrice > product.price
      ? product.oldPrice - product.price
      : 0;

  return (
    <div className="bg-white text-ink">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6 text-xs font-medium text-muted sm:text-sm">
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <li>
            <Link href="/products" className="transition hover:text-ink">
              Products
            </Link>
          </li>
          {product.category && product.categorySlug && (
            <>
              <li aria-hidden className="text-muted/50">/</li>
              <li>
                <Link
                  href={`/products?category=${product.categorySlug}`}
                  className="transition hover:text-ink"
                >
                  {product.category}
                </Link>
              </li>
            </>
          )}
          <li aria-hidden className="text-muted/50">/</li>
          <li aria-current="page" className="line-clamp-1 max-w-[240px] text-ink sm:max-w-md">
            {product.title}
          </li>
        </ol>
      </nav>

      {/* Above-the-Fold Split */}
      <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-start lg:gap-12">
        <ProductGallery
          images={images}
          title={product.title}
          discountBadge={off > 0 ? `−${off}% OFF` : null}
        />

        {/* Buy Box */}
        <div className="lg:sticky lg:top-24">
          {/* Category & Rating Row */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            {product.categorySlug && product.category ? (
              <Link
                href={`/products?category=${product.categorySlug}`}
                className="text-xs font-semibold uppercase tracking-wider text-accent hover:underline"
              >
                {product.category}
              </Link>
            ) : (
              product.category && (
                <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                  {product.category}
                </span>
              )
            )}

            {product.reviews > 0 && (
              <div className="flex items-center gap-1.5 text-sm">
                <span className="flex items-center gap-1 font-semibold text-ink">
                  <svg className="h-4 w-4 text-accent" viewBox="0 0 20 20" fill="currentColor">
                    <path
                      fillRule="evenodd"
                      d="M10.868 2.884c-.321-.772-1.415-.772-1.736 0l-1.83 4.401-4.753.381c-.833.067-1.171 1.107-.536 1.651l3.62 3.102-1.106 4.637c-.194.813.691 1.456 1.405 1.02L10 15.591l4.069 2.485c.713.436 1.598-.207 1.404-1.02l-1.106-4.637 3.62-3.102c.635-.544.297-1.584-.536-1.65l-4.752-.382-1.831-4.401Z"
                      clipRule="evenodd"
                    />
                  </svg>
                  {product.rating.toFixed(1)}
                </span>
                <span className="text-muted">({product.reviews.toLocaleString()} reviews)</span>
              </div>
            )}
          </div>

          {/* Product Title */}
          <h1 className="mt-2 text-2xl font-bold leading-snug tracking-tight text-ink sm:text-3xl">
            {product.title}
          </h1>

          {/* Price Block */}
          <div className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1.5">
            <span className="text-3xl font-bold tracking-tight tabular-nums text-ink sm:text-4xl">
              {naira(product.price)}
            </span>

            {off > 0 && product.oldPrice && (
              <>
                <s className="text-lg tabular-nums text-muted">{naira(product.oldPrice)}</s>
                {savings > 0 && (
                  <span className="rounded-md bg-accent/15 px-2 py-0.5 text-xs font-semibold tabular-nums text-ink">
                    Save {naira(savings)}
                  </span>
                )}
              </>
            )}
          </div>

          {/* Live Stock Status Pill */}
          <div className="mt-3.5 flex items-center gap-2 text-sm font-medium">
            <span
              className={`h-2 w-2 rounded-full ${
                product.inStock ? "bg-emerald-600" : "bg-accent"
              }`}
            />
            <span className={product.inStock ? "text-ink" : "text-accent"}>
              {product.inStock ? "In stock & ready to ship" : "Currently out of stock"}
            </span>
          </div>

          {/* Bordered Purchase / Increment Panel */}
          <div className="mt-6 rounded-xl border border-line bg-white p-4">
            <ProductPurchasePanel
              productId={product.id}
              price={product.price}
              inStock={product.inStock}
            />
          </div>

          {/* Cross-Border Trust & Logistics Card */}
          <ul className="mt-6 space-y-3 rounded-xl border border-line bg-white p-4 text-sm">
            <li className="flex items-start gap-3">
              <svg className="mt-0.5 h-5 w-5 shrink-0 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 12 3.269 3.125A59.769 59.769 0 0 1 21.485 12 59.768 59.768 0 0 1 3.27 20.875L5.999 12Zm0 0h7.5" />
              </svg>
              <div>
                <p className="font-semibold text-ink">Direct China → Nigeria Air/Sea Freight</p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted">
                  Sourced directly from verified suppliers and delivered to your doorstep or pickup hub.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <svg className="mt-0.5 h-5 w-5 shrink-0 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z" />
              </svg>
              <div>
                <p className="font-semibold text-ink">100% Naira Checkout & Buyer Protection</p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted">
                  Pay securely in NGN with no FX card limits. Full refund if item arrives damaged or not as described.
                </p>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}