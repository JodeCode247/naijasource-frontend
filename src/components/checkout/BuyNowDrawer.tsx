"use client";

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import { IconX } from "@tabler/icons-react";

import { buyNow } from "@/lib/api/checkout";
import { ApiError } from "@/lib/api/client";
import { naira } from "@/lib/format";
import { BUY_NOW_PAYMENT_METHODS, DEFAULT_COUNTRY } from "@/constants/checkout";
import type { PaymentMethod } from "@/types/cart";

const MIN_QTY = 1;
const MAX_QTY = 99;
const clamp = (n: number) => Math.min(MAX_QTY, Math.max(MIN_QTY, n));

interface Props {
  /** The drawer is open while it is mounted. Render it only when you want it shown. */
  onClose: () => void;
  itemId: string;
  title?: string;
  price: number;
  initialQuantity?: number;
  /** Called with the backend's reply. Send the customer to the payment link or the orders page here. */
  onSuccess: (data: Record<string, unknown>) => void;
}

type Errors = Partial<Record<"address_line" | "location" | "country", string>>;

const input =
  "h-12 w-full rounded-md border border-line bg-white px-3 text-base outline-none transition placeholder:text-muted focus:border-ink focus:ring-2 focus:ring-accent/30 aria-[invalid=true]:border-accent-dark";

const choice =
  "flex cursor-pointer items-start gap-3 rounded-md border border-line bg-white p-3.5 transition hover:border-ink has-[:checked]:border-ink has-[:checked]:ring-1 has-[:checked]:ring-ink has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent";

const stepBtn =
  "flex h-11 w-11 items-center justify-center text-xl transition hover:bg-sand disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent";

export default function BuyNowDrawer({
  onClose,
  itemId,
  title,
  price,
  initialQuantity = 1,
  onSuccess,
}: Props) {
  const router = useRouter();
  const dialogRef = useRef<HTMLElement>(null);

  const [quantity, setQuantity] = useState(clamp(initialQuantity));
  const [addressLine, setAddressLine] = useState("");
  const [location, setLocation] = useState("");
  const [country, setCountry] = useState(DEFAULT_COUNTRY);
  const [isDefault, setIsDefault] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("card");

  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false); // stays true while the browser moves on, so nobody pays twice
  const [error, setError] = useState("");

  const busy = submitting || done;

  // lock the page behind the panel, focus the panel, and give focus back when it closes
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.focus();

    return () => {
      document.body.style.overflow = originalOverflow;
      previous?.focus();
    };
  }, []);

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "Escape" && !busy) {
      onClose();
      return;
    }
    if (event.key !== "Tab") return;

    // keep Tab inside the panel
    const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
      'button:not([disabled]), input:not([disabled]), a[href]',
    );
    if (!focusable || focusable.length === 0) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;

    if (event.shiftKey && (active === first || active === dialogRef.current)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;

    const found: Errors = {};
    if (addressLine.trim().length < 5) found.address_line = "Enter your full street address.";
    if (!location.trim()) found.location = "Enter your city.";
    if (!country.trim()) found.country = "Enter the country.";
    setErrors(found);
    setError("");

    const firstBad = (["address_line", "location", "country"] as const).find((f) => found[f]);
    if (firstBad) {
      document.getElementById(`buynow-${firstBad}`)?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const data = await buyNow({
        item_type: "product",
        item_id: itemId,
        quantity,
        address: {
          address_line: addressLine.trim(),
          location: location.trim(),
          country: country.trim(),
          is_default: isDefault,
        },
        payment_method: paymentMethod,
      });

      setDone(true);
      onSuccess(data);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        router.push("/login");
        return;
      }
      setError(err instanceof Error ? err.message : "We couldn't complete your order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const total = price * quantity;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fade-in absolute inset-0 bg-ink/50"
        aria-hidden
        onClick={busy ? undefined : onClose}
      />

      <aside
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="buynow-heading"
        tabIndex={-1}
        onKeyDown={onKeyDown}
        className="drawer-in relative z-10 flex h-dvh w-full flex-col bg-paper text-ink outline-none sm:max-w-md sm:border-l sm:border-line"
      >
        {/* header */}
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
          <div className="min-w-0">
            <h2 id="buynow-heading" className="text-xl font-semibold tracking-tight">
              Buy now
            </h2>
            {title && <p className="mt-0.5 line-clamp-1 text-sm text-muted">{title}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Close"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md transition hover:bg-sand disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <IconX size={20} stroke={1.8} aria-hidden />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-7 overflow-y-auto px-5 py-6">
            {/* quantity */}
            <section aria-labelledby="buynow-qty-label">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <h3 id="buynow-qty-label" className="mb-1.5 text-sm font-semibold">
                    Quantity
                  </h3>
                  <div
                    role="group"
                    aria-labelledby="buynow-qty-label"
                    className="inline-flex items-center rounded-md border border-ink bg-white"
                  >
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() => setQuantity((q) => clamp(q - 1))}
                      disabled={quantity <= MIN_QTY || busy}
                      className={stepBtn}
                    >
                      −
                    </button>
                    <input
                      inputMode="numeric"
                      aria-label="Quantity"
                      value={quantity}
                      onChange={(e) => {
                        const n = parseInt(e.target.value.replace(/\D/g, ""), 10);
                        setQuantity(Number.isNaN(n) ? MIN_QTY : clamp(n));
                      }}
                      disabled={busy}
                      className="h-11 w-14 border-x border-line bg-transparent text-center text-base font-semibold tabular-nums outline-none"
                    />
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      onClick={() => setQuantity((q) => clamp(q + 1))}
                      disabled={quantity >= MAX_QTY || busy}
                      className={stepBtn}
                    >
                      +
                    </button>
                  </div>
                </div>

                <p className="pb-2 text-sm text-muted">
                  <span className="tabular-nums">{naira(price)}</span> each
                </p>
              </div>
            </section>

            {/* address */}
            <section aria-labelledby="buynow-address-heading" className="space-y-4">
              <h3 id="buynow-address-heading" className="text-sm font-semibold">
                Delivery address
              </h3>

              <div>
                <label htmlFor="buynow-address_line" className="mb-1.5 block text-sm">
                  Street address
                </label>
                <input
                  id="buynow-address_line"
                  value={addressLine}
                  onChange={(e) => {
                    setAddressLine(e.target.value);
                    setErrors((p) => ({ ...p, address_line: undefined }));
                  }}
                  maxLength={255}
                  autoComplete="street-address"
                  placeholder="House number, street, landmark"
                  aria-invalid={!!errors.address_line}
                  aria-describedby={errors.address_line ? "buynow-address_line-error" : undefined}
                  className={input}
                />
                {errors.address_line && (
                  <p id="buynow-address_line-error" className="mt-1.5 text-sm text-accent-dark">
                    {errors.address_line}
                  </p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="buynow-location" className="mb-1.5 block text-sm">
                    City
                  </label>
                  <input
                    id="buynow-location"
                    value={location}
                    onChange={(e) => {
                      setLocation(e.target.value);
                      setErrors((p) => ({ ...p, location: undefined }));
                    }}
                    maxLength={255}
                    autoComplete="address-level2"
                    placeholder="e.g. Enugu"
                    aria-invalid={!!errors.location}
                    aria-describedby={errors.location ? "buynow-location-error" : undefined}
                    className={input}
                  />
                  {errors.location && (
                    <p id="buynow-location-error" className="mt-1.5 text-sm text-accent-dark">
                      {errors.location}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="buynow-country" className="mb-1.5 block text-sm">
                    Country
                  </label>
                  <input
                    id="buynow-country"
                    value={country}
                    onChange={(e) => {
                      setCountry(e.target.value);
                      setErrors((p) => ({ ...p, country: undefined }));
                    }}
                    maxLength={255}
                    autoComplete="country-name"
                    aria-invalid={!!errors.country}
                    aria-describedby={errors.country ? "buynow-country-error" : undefined}
                    className={input}
                  />
                  {errors.country && (
                    <p id="buynow-country-error" className="mt-1.5 text-sm text-accent-dark">
                      {errors.country}
                    </p>
                  )}
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 text-sm">
                <input
                  type="checkbox"
                  checked={isDefault}
                  onChange={(e) => setIsDefault(e.target.checked)}
                  className="h-4 w-4 accent-[var(--color-ink)]"
                />
                Save as my default address
              </label>
            </section>

            {/* payment */}
            <fieldset className="space-y-3">
              <legend className="mb-3 text-sm font-semibold">Payment method</legend>
              {BUY_NOW_PAYMENT_METHODS.map((option) => (
                <label key={option.value} className={choice}>
                  <input
                    type="radio"
                    name="payment_method"
                    value={option.value}
                    checked={paymentMethod === option.value}
                    onChange={() => setPaymentMethod(option.value)}
                    disabled={busy}
                    className="mt-1 accent-[var(--color-ink)]"
                  />
                  <span>
                    <span className="block text-[15px] font-semibold">{option.label}</span>
                    <span className="block text-sm text-muted">{option.hint}</span>
                  </span>
                </label>
              ))}
            </fieldset>

            {error && (
              <p
                role="alert"
                className="rounded-md border border-accent-dark/30 bg-accent/5 p-3 text-sm text-accent-dark"
              >
                {error}
              </p>
            )}
          </div>

          {/* footer */}
          <div className="border-t border-line bg-white px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4">
            <div className="mb-3 flex items-baseline justify-between">
              <span className="text-sm text-muted">Total ({quantity})</span>
              <span className="text-2xl font-semibold tabular-nums">{naira(total)}</span>
            </div>
            <button
              type="submit"
              disabled={busy}
              className="h-12 w-full rounded-md bg-accent text-[15px] font-semibold text-white transition hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
            >
              {done ? "Taking you to payment…" : submitting ? "Processing…" : `Pay ${naira(total)}`}
            </button>
          </div>
        </form>
      </aside>
    </div>
  );
}