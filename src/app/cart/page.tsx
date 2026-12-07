"use client";

import { useState } from "react";
import Link from "next/link";
import {
  IconArrowLeft,
  IconArrowRight,
  IconMinus,
  IconPlus,
  IconShoppingCart,
  IconTrash,
  IconX,
} from "@tabler/icons-react";

import { useCart } from "@/hooks/useCart"; // all cart functions live here
import { naira } from "@/lib/format";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B00] focus-visible:ring-offset-2";

export default function CartPage() {
  const {
    items,
    subtotal,
    loading,
    loadFailed,
    retry,
    updatingId,
    clearing,
    error,
    dismissError,
    increase,
    decrease,
    removeItem,
    clearAll,
  } = useCart();

  // only used to show the "Remove all items?" question
  const [confirmClear, setConfirmClear] = useState(false);

  /* ---------- loading ---------- */

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f6f5f3] px-3 py-5 sm:px-6 lg:py-10">
        <div className="mx-auto max-w-6xl" aria-busy="true" aria-label="Loading your cart">
          <div className="mb-6 h-8 w-44 animate-pulse rounded-lg bg-gray-200" />
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="space-y-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <div key={n} className="h-20 animate-pulse rounded-xl bg-gray-200" />
              ))}
            </div>
            <div className="h-64 animate-pulse rounded-xl bg-gray-200" />
          </div>
        </div>
      </main>
    );
  }

  /* ---------- the cart could not be loaded ---------- */

  if (loadFailed) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#f6f5f3] px-4">
        <div className="max-w-sm text-center">
          <h1 className="text-lg font-semibold text-gray-900">We couldn&apos;t load your cart</h1>
          <p className="mt-2 text-sm text-gray-600">
            Check your connection and try again. If you&apos;re not signed in, log in first.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={retry}
              className={`rounded-xl bg-[#111111] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#FF6B00] ${focusRing}`}
            >
              Try again
            </button>
            <Link
              href="/login"
              className={`inline-flex items-center gap-2 rounded-xl border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-900 transition hover:border-gray-900 ${focusRing}`}
            >
              Log in
              <IconArrowRight size={16} aria-hidden />
            </Link>
          </div>
        </div>
      </main>
    );
  }

  /* ---------- empty cart ---------- */

  if (items.length === 0) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#f6f5f3] px-4">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-gray-500">
            <IconShoppingCart size={26} aria-hidden />
          </div>

          <h1 className="mt-5 text-2xl font-semibold text-gray-900">Your cart is empty</h1>

          <p className="mx-auto mt-2 max-w-sm text-sm text-gray-600">
            Items you add will show up here, so you can review them before checkout.
          </p>

          <Link
            href="/products"
            className={`mt-6 inline-flex items-center gap-2 rounded-xl bg-[#111111] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#FF6B00] ${focusRing}`}
          >
            Explore marketplace
            <IconArrowRight size={16} aria-hidden />
          </Link>
        </div>
      </main>
    );
  }

  /* ---------- cart ---------- */

  return (
    <main className="min-h-screen bg-[#f6f5f3] px-3 py-5 pb-24 sm:px-6 lg:py-10">
      <div className="mx-auto max-w-6xl">
        {/* header */}
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <Link
              href="/products"
              className={`inline-flex items-center gap-1.5 rounded text-sm text-gray-600 transition hover:text-[#C94F00] ${focusRing}`}
            >
              <IconArrowLeft size={16} aria-hidden />
              Continue shopping
            </Link>

            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-gray-900 sm:text-3xl">
              Shopping cart
            </h1>
            <p className="mt-0.5 text-sm text-gray-600">
              {items.length} {items.length === 1 ? "item" : "items"}
            </p>
          </div>

          {/* clear cart, with a confirm step */}
          {confirmClear ? (
            <div
              role="alertdialog"
              aria-label="Confirm clearing your cart"
              className="flex flex-wrap items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2"
            >
              <p className="text-sm text-red-800">Remove all items?</p>
              <button
                type="button"
                onClick={() => {
                  setConfirmClear(false);
                  clearAll();
                }}
                disabled={clearing}
                className={`rounded-lg bg-red-600 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50 ${focusRing}`}
              >
                Yes, clear
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-white ${focusRing}`}
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              disabled={clearing}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-red-700 transition hover:bg-red-50 disabled:opacity-50 ${focusRing}`}
            >
              <IconTrash size={16} aria-hidden />
              Clear cart
            </button>
          )}
        </div>

        {/* error message */}
        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            <p>{error}</p>
            <button
              type="button"
              onClick={dismissError}
              aria-label="Dismiss message"
              className={`shrink-0 rounded p-0.5 hover:bg-red-100 ${focusRing}`}
            >
              <IconX size={16} aria-hidden />
            </button>
          </div>
        )}

        <div className="mt-5 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          {/* ITEMS */}
          <ul className="divide-y divide-gray-100 overflow-hidden rounded-xl border border-gray-200 bg-white">
            {items.map((item) => {
              const isUpdating = updatingId === item.id;

              return (
                <li key={item.id} className="flex gap-3 px-3 py-3 sm:px-4">
                  {/* image */}
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-gray-100 sm:h-[72px] sm:w-[72px]">
                    {item.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.image}
                        alt={item.name}
                        className={`h-full w-full object-cover transition-opacity ${
                          isUpdating ? "opacity-50" : ""
                        }`}
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-gray-300">
                        <IconShoppingCart size={20} aria-hidden />
                      </div>
                    )}
                  </div>

                  {/* details */}
                  <div className="flex min-w-0 flex-1 flex-col justify-between gap-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h2 className="line-clamp-1 text-sm font-medium text-gray-900 sm:text-[15px]">
                          {item.name}
                        </h2>
                        <p className="mt-0.5 text-xs text-gray-600">
                          {naira(item.price)} each
                          {item.colour && <span className="text-gray-500"> · {item.colour}</span>}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(item)}
                        aria-label={`Remove ${item.name}`}
                        className={`shrink-0 rounded-md p-1.5 text-gray-400 transition hover:bg-red-50 hover:text-red-700 ${focusRing}`}
                      >
                        <IconTrash size={16} aria-hidden />
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      {/* quantity */}
                      <div
                        role="group"
                        aria-label={`Quantity for ${item.name}`}
                        className="inline-flex items-center rounded-full border border-gray-200"
                      >
                        <button
                          type="button"
                          onClick={() => decrease(item)}
                          disabled={item.quantity <= 1 || isUpdating}
                          aria-label="Decrease quantity"
                          className={`flex h-7 w-7 items-center justify-center rounded-full text-gray-700 transition hover:bg-gray-100 disabled:opacity-30 ${focusRing}`}
                        >
                          <IconMinus size={14} aria-hidden />
                        </button>

                        <span
                          aria-live="polite"
                          className="w-7 text-center text-sm font-medium tabular-nums text-gray-900"
                        >
                          {item.quantity}
                        </span>

                        <button
                          type="button"
                          onClick={() => increase(item)}
                          disabled={isUpdating}
                          aria-label="Increase quantity"
                          className={`flex h-7 w-7 items-center justify-center rounded-full text-gray-700 transition hover:bg-gray-100 disabled:opacity-30 ${focusRing}`}
                        >
                          <IconPlus size={14} aria-hidden />
                        </button>
                      </div>

                      <p className="text-sm font-semibold tabular-nums text-gray-900 sm:text-base">
                        {naira(item.subtotal)}
                      </p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          {/* SUMMARY */}
          <aside aria-labelledby="summary-heading" className="lg:sticky lg:top-24">
            <div className="rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
              <h2 id="summary-heading" className="text-lg font-semibold text-gray-900">
                Order summary
              </h2>

              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-gray-600">Subtotal</dt>
                  <dd className="font-medium tabular-nums text-gray-900">{naira(subtotal)}</dd>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <dt className="text-gray-600">Delivery</dt>
                  <dd className="text-right text-gray-500">Calculated at checkout</dd>
                </div>

                <div className="flex items-center justify-between gap-4 border-t border-gray-100 pt-3">
                  <dt className="font-medium text-gray-900">Estimated total</dt>
                  <dd className="text-2xl font-semibold tabular-nums text-gray-900">
                    {naira(subtotal)}
                  </dd>
                </div>
              </dl>

              <Link
                href="/checkout"
                className={`group mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#111111] py-3.5 text-sm font-semibold text-white transition hover:bg-[#FF6B00] ${focusRing}`}
              >
                Proceed to checkout
                <IconArrowRight
                  size={16}
                  aria-hidden
                  className="transition-transform group-hover:translate-x-0.5"
                />
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}