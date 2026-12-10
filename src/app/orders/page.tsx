
"use client";

import { useState } from "react";
import Link from "next/link";

import {
  IconArrowLeft,
  IconCalendar,
  IconChevronDown,
  IconFilter,
} from "@tabler/icons-react";

import OrderCard from "@/components/orders/OrderCard";
import { useOrders } from "@/hooks/useOrders";
import { ORDER_STATUS_STYLES } from "@/constants/orders";
import type { OrderStatus } from "@/types/order";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2";

const STATUSES = Object.keys(ORDER_STATUS_STYLES) as OrderStatus[];

function isoDate(date: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function daysAgo(days: number) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return isoDate(date);
}

const PRESETS = [
  { label: "7 days", from: () => daysAgo(6) },
  { label: "30 days", from: () => daysAgo(29) },
  { label: "90 days", from: () => daysAgo(89) },
  { label: "This year", from: () => `${new Date().getFullYear()}-01-01` },
];

export default function OrdersPage() {
  const [status, setStatus] = useState<OrderStatus | undefined>();
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [showDates, setShowDates] = useState(false);

  const {
    orders,
    loading,
    loadingMore,
    error,
    moreError,
    needsLogin,
    hasMore,
    seeMore,
    retry,
  } = useOrders({
    status,
    dateFrom: dateFrom || undefined,
    dateTo: dateTo || undefined,
  });

  const today = isoDate(new Date());
  const hasDates = Boolean(dateFrom || dateTo);
  const filtered = Boolean(status) || hasDates;

  function changeFrom(value: string) {
    setDateFrom(value);

    if (value && dateTo && value > dateTo) {
      setDateTo(value);
    }
  }

  function changeTo(value: string) {
    setDateTo(value);

    if (value && dateFrom && value < dateFrom) {
      setDateFrom(value);
    }
  }

  function clearAll() {
    setStatus(undefined);
    setDateFrom("");
    setDateTo("");
  }

  return (
    <main className="min-h-screen bg-[#F8F8F6]">
      <div className="mx-auto w-full max-w-5xl px-5 pb-24 pt-8 sm:px-8 sm:pt-12 lg:px-10">

        {/* Breadcrumb */}
        <Link
          href="/profile"
          className={`inline-flex items-center gap-2 text-sm text-muted transition hover:text-ink ${focusRing}`}
        >
          <IconArrowLeft size={16} stroke={1.8} />
          Account
        </Link>

        {/* Page heading */}
        <header className="mt-8 flex flex-wrap items-end justify-between gap-5 border-b border-line pb-7">
          <div>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
              Orders
            </h1>
            <p className="mt-2 text-sm text-muted">
              View and track your purchases.
            </p>
          </div>

          <Link
            href="/products"
            className={`inline-flex h-10 items-center gap-2 rounded-md bg-ink px-4 text-sm font-semibold text-white transition hover:bg-accent ${focusRing}`}
          >
            Continue shopping
          </Link>
        </header>

        {/* Loading */}
        {loading && (
          <div
            className="mt-7 space-y-4"
            aria-busy="true"
            aria-label="Loading orders"
          >
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-36 animate-pulse rounded-lg border border-line bg-white"
              />
            ))}
          </div>
        )}

        {/* Login prompt */}
        {!loading && needsLogin && (
          <section className="mt-10 border border-line bg-white px-6 py-16 text-center sm:px-10">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-orange-50">
              <span className="text-2xl font-semibold text-accent">!</span>
            </div>

            <h2 className="mt-5 text-xl font-semibold text-ink">
              Login to view your orders
            </h2>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted">
              Please log in to your account to access your order history and
              track your purchases.
            </p>

            <Link
              href="/login?next=/orders"
              className={`mt-6 inline-flex h-11 items-center justify-center rounded-md bg-ink px-6 text-sm font-semibold text-white transition hover:bg-accent ${focusRing}`}
            >
              Log in to your account
            </Link>

            <p className="mt-4 text-xs text-muted">
              Don&apos;t have an account?{" "}
              <Link
                href="/register"
                className="font-semibold text-accent hover:underline"
              >
                Create an account
              </Link>
            </p>
          </section>
        )}

        {/* Other API errors */}
        {!loading && !needsLogin && error && (
          <section className="mt-10 border border-line bg-white px-6 py-16 text-center">
            <h2 className="text-xl font-semibold text-ink">
              We couldn&apos;t load your orders
            </h2>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted">
              {error}
            </p>

            <Link
            href="/login?next=/orders"
            className={`mt-6 inline-flex h-11 items-center justify-center rounded-md bg-ink px-6 text-sm font-semibold text-white transition hover:bg-accent ${focusRing}`}
          >
            Log in to your account
          </Link>
          </section>
        )}

        {/* Authenticated customer content */}
        {!loading && !needsLogin && !error && (
          <>
            {/* Date filters */}
            <section className="mt-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <IconCalendar size={17} className="text-muted" />

                  <h2 className="text-sm font-semibold">
                    Order history
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => setShowDates((value) => !value)}
                  aria-expanded={showDates}
                  className={`inline-flex h-9 items-center gap-2 rounded-md border border-line bg-white px-3 text-xs font-semibold transition hover:border-ink ${focusRing}`}
                >
                  <IconFilter size={15} />
                  Date range

                  <IconChevronDown
                    size={14}
                    className={`transition-transform ${showDates ? "rotate-180" : ""}`}
                  />

                  {hasDates && (
                    <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                  )}
                </button>
              </div>

              {showDates && (
                <div className="mt-4 border border-line bg-white p-4 sm:p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="mr-2 text-xs text-muted">
                      Quick selection
                    </span>

                    {PRESETS.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => {
                          setDateFrom(preset.from());
                          setDateTo(today);
                        }}
                        className={`h-8 rounded-md border px-3 text-xs font-medium transition ${
                          dateFrom === preset.from() && dateTo === today
                            ? "border-ink bg-ink text-white"
                            : "border-line text-ink hover:border-ink"
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="orders-from"
                        className="mb-1.5 block text-xs font-medium text-muted"
                      >
                        From date
                      </label>

                      <input
                        id="orders-from"
                        type="date"
                        value={dateFrom}
                        max={dateTo || today}
                        onChange={(e) => changeFrom(e.target.value)}
                        className="h-10 w-full rounded-md border border-line bg-white px-3 text-sm outline-none transition focus:border-ink focus:ring-2 focus:ring-accent/20"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="orders-to"
                        className="mb-1.5 block text-xs font-medium text-muted"
                      >
                        To date
                      </label>

                      <input
                        id="orders-to"
                        type="date"
                        value={dateTo}
                        min={dateFrom || undefined}
                        max={today}
                        onChange={(e) => changeTo(e.target.value)}
                        className="h-10 w-full rounded-md border border-line bg-white px-3 text-sm outline-none transition focus:border-ink focus:ring-2 focus:ring-accent/20"
                      />
                    </div>
                  </div>

                  <div className="mt-4 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setDateFrom("");
                        setDateTo("");
                      }}
                      disabled={!hasDates}
                      className="text-xs font-semibold text-muted transition hover:text-ink disabled:opacity-40"
                    >
                      Clear dates
                    </button>
                  </div>
                </div>
              )}
            </section>

            {/* Status filters */}
            <section className="mt-6">
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">
                Filter by status
              </h2>

              <div
                role="group"
                aria-label="Filter orders by status"
                className="flex gap-2 overflow-x-auto pb-2"
              >
                {[undefined, ...STATUSES].map((value) => {
                  const active = value === status;

                  return (
                    <button
                      key={value ?? "all"}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setStatus(value)}
                      className={`inline-flex h-9 shrink-0 items-center gap-2 rounded-md px-3.5 text-xs font-semibold transition ${focusRing} ${
                        active
                          ? "bg-ink text-white"
                          : "border border-line bg-white text-muted hover:border-ink hover:text-ink"
                      }`}
                    >
                      {value && (
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            active
                              ? "bg-white"
                              : ORDER_STATUS_STYLES[value].dot
                          }`}
                        />
                      )}

                      {value
                        ? ORDER_STATUS_STYLES[value].label
                        : "All orders"}
                    </button>
                  );
                })}
              </div>

              {filtered && (
                <div className="mt-2 flex items-center justify-between gap-3">
                  <p className="text-xs text-muted">
                    Showing filtered results
                  </p>

                  <button
                    type="button"
                    onClick={clearAll}
                    className="text-xs font-semibold text-accent hover:underline"
                  >
                    Clear all filters
                  </button>
                </div>
              )}
            </section>

            {/* Orders list */}
            {orders.length > 0 && (
              <section className="mt-7">
                <ul className="space-y-4">
                  {orders.map((order) => (
                    <OrderCard key={order.id} order={order} />
                  ))}
                </ul>

                <div className="mt-9 flex flex-col items-center gap-3">
                  {hasMore ? (
                    <button
                      type="button"
                      onClick={seeMore}
                      disabled={loadingMore}
                      className={`h-11 min-w-52 rounded-md border border-ink bg-white px-6 text-sm font-semibold transition hover:bg-ink hover:text-white disabled:cursor-wait disabled:opacity-50 ${focusRing}`}
                    >
                      {loadingMore ? "Loading orders..." : "Load more orders"}
                    </button>
                  ) : (
                    <p className="text-xs text-muted">
                      You have reached the end of your order history.
                    </p>
                  )}

                  {moreError && (
                    <p role="alert" className="text-sm text-red-600">
                      {moreError}
                    </p>
                  )}
                </div>
              </section>
            )}

            {/* Empty state */}
            {orders.length === 0 && (
              <section className="mt-7 border border-line bg-white px-6 py-16 text-center">
                <h2 className="text-lg font-semibold">
                  {filtered
                    ? "No matching orders"
                    : "You haven't placed an order yet"}
                </h2>

                <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted">
                  {filtered
                    ? "We couldn't find any orders matching your selected filters. Try changing your filters."
                    : "Your orders will appear here once you make your first purchase."}
                </p>

                {filtered ? (
                  <button
                    type="button"
                    onClick={clearAll}
                    className={`mt-6 h-10 rounded-md bg-ink px-5 text-sm font-semibold text-white transition hover:bg-accent ${focusRing}`}
                  >
                    Clear filters
                  </button>
                ) : (
                  <Link
                    href="/products"
                    className={`mt-6 inline-flex h-10 items-center rounded-md bg-ink px-5 text-sm font-semibold text-white transition hover:bg-accent ${focusRing}`}
                  >
                    Explore products
                  </Link>
                )}
              </section>
            )}
          </>
        )}
      </div>
    </main>
  );
}
