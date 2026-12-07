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
        <div className="relative aspect-square overflow-hidden rounded-md bg-sand">
          {product.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.image}
              alt={product.title}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-[11px] text-muted">No photo</div>
          )}

          {off > 0 && (
            <span className="absolute left-1.5 top-1.5 rounded-xs bg-accent px-1.5 py-0.5 text-[10px] font-semibold leading-none tabular-nums text-white">
              −{off}%
            </span>
          )}
        </div>

        <h3 className="mt-1.5 line-clamp-2 text-xs leading-snug text-ink sm:text-[13px]">
          {product.title}
        </h3>

        <p className="mt-0.5 flex flex-wrap items-baseline gap-x-1.5">
          <span className="text-[13px] font-bold tabular-nums text-ink sm:text-sm">
            {naira(product.price)}
          </span>
          {product.oldPrice && off > 0 && (
            <s className="text-[11px] tabular-nums text-muted">{naira(product.oldPrice)}</s>
          )}
        </p>

        {product.reviews > 0 && (
          <p className="mt-0.5 text-[11px] leading-tight tabular-nums text-muted">
            {product.rating.toFixed(1)} ({product.reviews.toLocaleString()})
          </p>
        )}
      </Link>

      <div className="mt-1.5">
        <AddToCartButton productId={product.id} />
      </div>
    </article>
  );
}