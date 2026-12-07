import type { OrderStatus } from "@/types/order";

export interface StatusStyle {
  label: string;
  /** the pill: background and text (all pairs pass AA contrast) */
  badge: string;
  /** the small dot inside the pill and on the filter buttons */
  dot: string;
  /** the coloured edge on the left of an order card */
  bar: string;
}

// Class names are written out in full so Tailwind can find them.
export const ORDER_STATUS_STYLES: Record<OrderStatus, StatusStyle> = {
  confirmed: {
    label: "Confirmed",
    badge: "bg-green-100 text-green-800",
    dot: "bg-green-600",
    bar: "border-l-green-600",
  },
  pending: {
    label: "Pending",
    badge: "bg-amber-100 text-amber-900",
    dot: "bg-amber-500",
    bar: "border-l-amber-500",
  },
  payment_pending: {
    label: "Awaiting payment",
    badge: "bg-yellow-100 text-yellow-900",
    dot: "bg-yellow-500",
    bar: "border-l-yellow-500",
  },
  delivered: {
    label: "Delivered",
    badge: "bg-emerald-100 text-emerald-900",
    dot: "bg-emerald-600",
    bar: "border-l-emerald-600",
  },
  cancelled: {
    label: "Cancelled",
    badge: "bg-red-100 text-red-900",
    dot: "bg-red-500",
    bar: "border-l-red-500",
  },
  partially_confirmed: {
    label: "Partly confirmed",
    badge: "bg-orange-100 text-orange-900",
    dot: "bg-orange-500",
    bar: "border-l-orange-500",
  },
  refund_required: {
    label: "Refund due",
    badge: "bg-rose-100 text-rose-900",
    dot: "bg-rose-500",
    bar: "border-l-rose-500",
  },
};

export const ORDER_STATUS_LABELS = Object.fromEntries(
  Object.entries(ORDER_STATUS_STYLES).map(([status, style]) => [status, style.label]),
) as Record<OrderStatus, string>;

/** Style for any status, including ones the frontend doesn't know yet. */
export function statusStyle(status: string): StatusStyle {
  return (
    ORDER_STATUS_STYLES[status as OrderStatus] ?? {
      label: status.replace(/_/g, " "),
      badge: "bg-stone-200 text-stone-800",
      dot: "bg-stone-500",
      bar: "border-l-stone-400",
    }
  );
}

export function statusLabel(status: string) {
  return statusStyle(status).label;
}