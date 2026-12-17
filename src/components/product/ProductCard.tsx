import Link from "next/link";

import type { Product } from "@/types/product";
import { naira, percentOff } from "@/lib/format";
import AddToCartButton from "@/components/cart/AddToCartButton";

export default function ProductCard({ product }: { product: Product }) {
  const off = percentOff(product.price, product.oldPrice);

  return (
    <article className="group flex min-w-0 flex-col">
      <Link
        href={`/products/${product.slug}`}
        className="block rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
      >
        <div className="relative aspect-[4/5] overflow-hidden rounded-md bg-sand">
          {product.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.image}
              alt={product.title}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-muted">No photo</div>
          )}

          {off > 0 && (
            <span className="absolute left-2 top-2 rounded-sm bg-ink px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-white sm:text-xs">
              −{off}%
            </span>
          )}
        </div>

        <h3 className="mt-3 line-clamp-2 text-sm leading-snug text-ink sm:text-[15px]">{product.title}</h3>

        <p className="mt-1.5 flex flex-wrap items-baseline gap-x-2">
          <span className="text-base font-semibold tabular-nums sm:text-lg">{naira(product.price)}</span>
          {product.oldPrice && off > 0 && (
            <s className="text-xs tabular-nums text-muted sm:text-sm">{naira(product.oldPrice)}</s>
          )}
        </p>

        {product.reviews > 0 && (
          <p className="mt-0.5 text-xs text-muted">
            {product.rating.toFixed(1)} from {product.reviews.toLocaleString()} reviews
          </p>
        )}
      </Link>

      <div className="mt-3">
        <AddToCartButton productId={product.id} />
      </div>
    </article>
  );
}