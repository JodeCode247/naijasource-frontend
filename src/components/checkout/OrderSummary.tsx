import { naira } from "@/lib/format";

interface Props {
  subtotal: number;
}

export default function OrderSummary({
  subtotal,
}: Props) {
  const shipping = 5000;
  const total = subtotal + shipping;

  return (
    <div
      className="
      sticky
      top-20
      rounded-md
      border
      border-line
      bg-white
      p-6
      "
    >
      <h2 className="text-xl font-bold">
        Payment Summary
      </h2>

      <div className="mt-5 space-y-4">
        <div className="flex justify-between">
          <span>Products</span>
          <span>{naira(subtotal)}</span>
        </div>

        <div className="flex justify-between">
          <span>Shipping</span>
          <span>{naira(shipping)}</span>
        </div>

        <div className="border-t pt-4">
          <div className="flex justify-between text-lg font-bold">
            <span>Total</span>
            <span>{naira(total)}</span>
          </div>
        </div>

        <button
          type="button"
          disabled
          className="h-12 w-full rounded-md bg-sand font-semibold text-muted"
        >
          Payment not connected yet
        </button>
      </div>
    </div>
  );
}