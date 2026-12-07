
"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  IconX,
  IconPackage,
  IconCalendar,
  IconChevronRight,
  IconTrash,
} from "@tabler/icons-react";

import OrderStatusBadge from "@/components/orders/OrderStatusBadge";
import { naira } from "@/lib/format";
import type { Order } from "@/types/order";

const NO_DELIVERY_LINE = ["delivered", "cancelled", "refund_required"];

function formatDate(value?: string) {
  if (!value) return "";
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function OrderCard({ order }: { order: Order }) {
  const [open, setOpen] = useState(false);

  const items = order.order_items ?? [];
  const reference = (order.order_id ?? order.id.slice(0, 8)).toUpperCase();

  const placedAt = order.order_date;
  const placed = formatDate(placedAt);

  const delivery = NO_DELIVERY_LINE.includes(order.status)
    ? ""
    : formatDate(order.delivery_date);

  const refund = Number(order.refund_amount ?? 0);

  useEffect(() => {
    if (!open) return;

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <li>
        <article className="overflow-hidden rounded-lg border border-line bg-white transition-colors hover:border-ink/20">
          {/* Order heading */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-[#FAFAF8] px-4 py-4 sm:px-5">
            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-wider text-muted">
                Order reference
              </p>

              <p className="mt-1 text-sm font-semibold tracking-wide">
                #{reference}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <OrderStatusBadge status={order.status} />

              <button
                type="button"
                aria-label="Delete order"
                title="Delete order"
                className="flex h-9 w-9 items-center justify-center rounded-md text-muted transition hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                onClick={() => {
                  // Connect your delete-order handler here.
                }}
              >
                <IconTrash size={17} stroke={1.7} />
              </button>
            </div>
          </div>

          {/* Order information */}
          <div className="p-4 sm:p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs text-muted">
                  <IconCalendar size={15} stroke={1.7} />
                  <span>Placed on {placed || "Date unavailable"}</span>
                </div>

                <div className="mt-3 flex items-center gap-2">
                  <IconPackage
                    size={17}
                    stroke={1.7}
                    className="shrink-0 text-muted"
                  />

                  <p className="text-sm font-medium">
                    {items.length} {items.length === 1 ? "item" : "items"}
                  </p>

                  {items.length > 0 && (
                    <span className="text-xs text-muted">
                      · {items.slice(0, 2).map((item) => item.item_name).join(", ")}
                      {items.length > 2 ? ` +${items.length - 2} more` : ""}
                    </span>
                  )}
                </div>

                {delivery && (
                  <p className="mt-2 text-xs text-muted">
                    Estimated delivery: {delivery}
                  </p>
                )}

                {refund > 0 && (
                  <p className="mt-2 text-xs font-medium text-emerald-700">
                    Refund due: {naira(refund)}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between gap-4 border-t border-line pt-4 sm:min-w-36 sm:flex-col sm:items-end sm:border-0 sm:pt-0">
                <div className="sm:text-right">
                  <p className="text-xs text-muted">Order total</p>
                  <p className="mt-1 text-xl font-semibold tracking-tight tabular-nums">
                    {naira(order.amount)}
                  </p>
                </div>

                {items.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setOpen(true)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-md border border-line px-3 text-xs font-semibold transition hover:border-ink hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    View items
                    <IconChevronRight size={15} />
                  </button>
                )}
              </div>
            </div>
          </div>
        </article>
      </li>

      {/* Items modal */}
      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setOpen(false);
            }}
          >
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="order-items-title"
              className="max-h-[85vh] w-full max-w-lg overflow-hidden rounded-lg bg-white shadow-xl"
            >
              <header className="flex items-center justify-between border-b border-line px-5 py-4">
                <div>
                  <h2
                    id="order-items-title"
                    className="text-base font-semibold"
                  >
                    Order items
                  </h2>
                  <p className="mt-1 text-xs text-muted">#{reference}</p>
                </div>

                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close"
                  className="flex h-9 w-9 items-center justify-center rounded-md text-muted transition hover:bg-paper hover:text-ink"
                >
                  <IconX size={19} />
                </button>
              </header>

              <div className="max-h-[55vh] overflow-y-auto">
                <ul className="divide-y divide-line">
                  {items.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-start justify-between gap-4 px-5 py-4"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium leading-snug">
                          {item.item_name}
                        </p>

                        <p className="mt-1 text-xs text-muted">
                          {item.quantity} × {naira(item.unit_price)}
                          {item.colour && ` · ${item.colour}`}
                        </p>

                        {item.status === "unavailable" && (
                          <p className="mt-2 text-xs font-medium text-red-600">
                            Unavailable — this item will be refunded.
                          </p>
                        )}
                      </div>

                      <p className="shrink-0 text-sm font-semibold tabular-nums">
                        {naira(item.subtotal)}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>

              <footer className="border-t border-line bg-[#FAFAF8] px-5 py-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted">Total paid / payable</span>
                  <span className="text-lg font-semibold tabular-nums">
                    {naira(order.amount)}
                  </span>
                </div>
              </footer>
            </section>
          </div>,
          document.body
        )}
    </>
  );
}
