
import { statusStyle } from "@/constants/orders";

export default function OrderStatusBadge({
  status,
  className = "",
}: {
  status: string;
  className?: string;
}) {
  const style = statusStyle(status);

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${style.badge} ${className}`}
    >
      <span
        aria-hidden
        className={`h-1.5 w-1.5 rounded-full ${style.dot}`}
      />
      {style.label}
    </span>
  );
}
