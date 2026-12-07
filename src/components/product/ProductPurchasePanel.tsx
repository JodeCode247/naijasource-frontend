"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import BuyNowDrawer from "@/components/checkout/BuyNowDrawer";
import { addToCart } from "@/lib/api/cart";
import { ApiError } from "@/lib/api/client";
import { naira } from "@/lib/format";
import { readPaymentUrl } from "@/lib/payment";

const MIN_QTY = 1;
const MAX_QTY = 99;

interface Props {
  productId: string;
  title?: string;
  price: number;
  inStock: boolean;
}

const stepBtn =
  "flex h-12 w-12 items-center justify-center text-xl transition hover:bg-sand disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent";

const focus =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2";

export default function ProductPurchasePanel({ productId, title, price, inStock }: Props) {
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState("");
  const [buyNowOpen, setBuyNowOpen] = useState(false);

  // The sticky phone bar only shows once the main buttons have scrolled out of view
  const buttonsRef = useRef<HTMLDivElement>(null);
  const [showBar, setShowBar] = useState(false);

  useEffect(() => {
    const el = buttonsRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setShowBar(!entry.isIntersecting), {
      threshold: 0,
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const clamp = (n: number) => Math.min(MAX_QTY, Math.max(MIN_QTY, n));

  function onTyped(value: string) {
    const n = parseInt(value.replace(/\D/g, ""), 10);
    setQuantity(Number.isNaN(n) ? MIN_QTY : clamp(n));
  }

  async function handleAddToCart() {
    if (adding) return;
    setAdding(true);
    setError("");
    setAdded(false);

    try {
      await addToCart({ product_id: productId, quantity });
      setAdded(true);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        router.push("/login");
        return;
      }
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setAdding(false);
    }
  }

  /** After the order is created: go to the payment page if there is one, otherwise to the orders list. */
  function handleBuyNowSuccess(data: Record<string, unknown>) {
    const paymentUrl = readPaymentUrl(data);
    if (paymentUrl) window.location.href = paymentUrl;
    else router.push("/orders");
  }

  const disabled = !inStock || adding;

  return (
    <>
      <div className="space-y-4">
        {/* quantity + running total */}
        <div className="flex items-center justify-between gap-4">
          <div>
            <p id="qty-label" className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted">
              Quantity
            </p>
            <div
              role="group"
              aria-labelledby="qty-label"
              className="inline-flex items-center rounded-md border border-ink bg-white"
            >
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => clamp(q - 1))}
                disabled={quantity <= MIN_QTY || !inStock}
                className={stepBtn}
              >
                −
              </button>
              <input
                inputMode="numeric"
                aria-label="Quantity"
                value={quantity}
                onChange={(e) => onTyped(e.target.value)}
                disabled={!inStock}
                className="h-12 w-14 border-x border-line bg-transparent text-center text-base font-semibold tabular-nums outline-none"
              />
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity((q) => clamp(q + 1))}
                disabled={quantity >= MAX_QTY || !inStock}
                className={stepBtn}
              >
                +
              </button>
            </div>
          </div>

          <div className="text-right">
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted">Total</p>
            <p className="text-2xl font-semibold tabular-nums">{naira(price * quantity)}</p>
          </div>
        </div>

        {/* main buttons */}
        <div ref={buttonsRef} className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={disabled}
            className={`h-12 rounded-md border border-ink text-[15px] font-semibold transition hover:bg-ink hover:text-white disabled:cursor-not-allowed disabled:opacity-50 ${focus}`}
          >
            {adding ? "Adding…" : "Add to cart"}
          </button>
          <button
            type="button"
            onClick={() => setBuyNowOpen(true)}
            disabled={!inStock}
            className={`h-12 rounded-md bg-accent text-[15px] font-semibold text-white transition hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-50 ${focus}`}
          >
            Buy now
          </button>
        </div>

        <div role="status" aria-live="polite" className="min-h-5 text-sm">
          {error && <p className="text-accent-dark">{error}</p>}
          {added && !error && (
            <p>
              Added to your cart.{" "}
              <Link href="/cart" className="font-semibold text-accent underline underline-offset-4">
                View cart
              </Link>
            </p>
          )}
        </div>
      </div>

      {/* Sticky bar for phones and tablets, shown after the main buttons scroll away */}
      {showBar && inStock && (
        <div className="fixed inset-x-0 bottom-16 z-30 border-t border-line bg-paper px-3 py-2.5 md:bottom-0 lg:hidden">
          <div className="mx-auto flex max-w-xl items-center gap-3">
            <div className="min-w-0 shrink-0">
              <p className="text-[11px] leading-none text-muted">
                {quantity > 1 ? `Total, ${quantity} items` : "Total"}
              </p>
              <p className="mt-1 text-base font-semibold leading-none tabular-nums">
                {naira(price * quantity)}
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={disabled}
              className={`h-11 flex-1 rounded-md border border-ink text-sm font-semibold disabled:opacity-50 ${focus}`}
            >
              {adding ? "Adding…" : "Add to cart"}
            </button>
            <button
              type="button"
              onClick={() => setBuyNowOpen(true)}
              className={`h-11 flex-1 rounded-md bg-accent text-sm font-semibold text-white ${focus}`}
            >
              Buy now
            </button>
          </div>
        </div>
      )}

      {buyNowOpen && (
        <BuyNowDrawer
          itemId={productId}
          title={title}
          price={price}
          initialQuantity={quantity}
          onClose={() => setBuyNowOpen(false)}
          onSuccess={handleBuyNowSuccess}
        />
      )}
    </>
  );
}