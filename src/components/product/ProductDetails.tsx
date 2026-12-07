import AddToCartButton from "@/components/cart/AddToCartButton";
import { naira, percentOff } from "@/lib/format";
import type { Product } from "@/types/product";

export default function ProductDetails({ product }: { product: Product }) {
  const off = percentOff(product.price, product.oldPrice);

  return (
    <div>
      {product.category && <p className="text-sm text-muted">{product.category}</p>}

      <h1 className="mt-1 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">{product.title}</h1>

      {product.reviews > 0 && (
        <p className="mt-2 text-sm text-muted">
          {product.rating.toFixed(1)} from {product.reviews.toLocaleString()} reviews
        </p>
      )}

      <p className="mt-6 flex flex-wrap items-baseline gap-x-3">
        <span className="text-3xl font-semibold tabular-nums">{naira(product.price)}</span>
        {off > 0 && product.oldPrice && (
          <>
            <s className="text-lg tabular-nums text-muted">{naira(product.oldPrice)}</s>
            <span className="text-sm font-semibold text-accent-dark">Save {off}%</span>
          </>
        )}
      </p>

      <p className="mt-2 text-sm text-muted">{product.inStock ? "In stock" : "Currently unavailable"}</p>

      <div className="mt-6 max-w-sm">
        {product.inStock ? (
          <AddToCartButton productId={product.id} variant="solid" className="!h-12 text-base" />
        ) : (
          <button disabled className="h-12 w-full rounded-md bg-sand text-base font-semibold text-muted">
            Out of stock
          </button>
        )}
      </div>

      <dl className="mt-8 max-w-sm divide-y divide-line border-y border-line text-sm">
        <div className="flex justify-between py-3">
          <dt className="text-muted">Ships from</dt>
          <dd>China</dd>
        </div>
        <div className="flex justify-between py-3">
          <dt className="text-muted">Pay in</dt>
          <dd>Naira</dd>
        </div>
      </dl>
    </div>
  );
}
