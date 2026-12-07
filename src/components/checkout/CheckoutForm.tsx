
"use client";

import Link from "next/link";

import { useCart } from "@/hooks/useCart";
import {
  earliestDeliveryDate,
  useCheckout,
  type CheckoutField,
} from "@/hooks/useCheckout";
import { PAYMENT_METHODS, SHIPPING_METHODS } from "@/constants/checkout";
import { naira } from "@/lib/format";

const input =
  "h-11 w-full rounded-lg border border-line bg-white px-3.5 text-sm text-ink outline-none transition placeholder:text-muted focus:border-ink focus-visible:ring-2 focus-visible:ring-accent aria-[invalid=true]:border-accent";

const choice =
  "flex cursor-pointer items-start gap-3 rounded-lg border border-line bg-white p-3.5 transition-colors hover:border-line has-[:checked]:border-accent has-[:checked]:bg-sand has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent";

function Section({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-line bg-white p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-3.5">
        <h2 className="text-lg font-bold tracking-tight text-ink">
          {title}
        </h2>

        {hint && <p className="text-xs text-muted">{hint}</p>}
      </div>

      {children}
    </section>
  );
}

function Field({
  name,
  label,
  error,
  children,
}: {
  name: CheckoutField;
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label
        htmlFor={`checkout-${name}`}
        className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted"
      >
        {label}
      </label>

      {children}

      {error && (
        <p
          id={`checkout-${name}-error`}
          className="mt-1.5 text-xs font-medium text-accent"
        >
          {error}
        </p>
      )}
    </div>
  );
}

export default function CheckoutForm() {
  const { items, subtotal, loading, loadFailed, retry } = useCart();

  const {
    values,
    errors,
    setField,
    submit,
    submitting,
    submitError,
  } = useCheckout(subtotal);

  if (loading) {
    return (
      <div
        className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]"
        aria-busy="true"
      >
        <div className="space-y-4">
          <div className="h-44 rounded-xl border border-line bg-sand" />
          <div className="h-44 rounded-xl border border-line bg-sand" />
          <div className="h-36 rounded-xl border border-line bg-sand" />
        </div>

        <div className="h-80 rounded-xl border border-line bg-sand" />
      </div>
    );
  }

  if (loadFailed) {
    return (
      <div className="rounded-xl border border-line bg-white p-8 sm:p-10">
        <h2 className="text-xl font-bold tracking-tight text-ink">
          We couldn&apos;t load your cart
        </h2>

        <p className="mt-2 max-w-md text-sm text-muted">
          Check your connection, or log in to your account to retrieve your
          saved items.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={retry}
            className="inline-flex h-11 items-center justify-center rounded-lg bg-accent px-5 text-sm font-semibold text-white transition hover:bg-accent-dark"
          >
            Try again
          </button>

          <Link
            href="/login"
            className="inline-flex h-11 items-center justify-center rounded-lg border border-line bg-white px-5 text-sm font-semibold text-ink transition hover:border-ink"
          >
            Log in
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-line bg-white p-8 sm:p-10">
        <h2 className="text-xl font-bold tracking-tight text-ink">Your cart is empty</h2>
        <p className="mt-2 max-w-md text-sm text-muted">
          Add items to your cart before proceeding to checkout.
        </p>
        <Link
          href="/products"
          className="mt-6 inline-flex h-11 items-center justify-center rounded-lg bg-black px-5 text-sm font-semibold text-white transition hover:bg-neutral-800"
        >
          Explore interest
        </Link>
      </div>
    );
  }

  const describe = (name: CheckoutField) =>
    errors[name] ? `checkout-${name}-error` : undefined;

  const itemCount = items.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_390px]">
      <form
        id="checkout-form"
        onSubmit={submit}
        noValidate
        className="space-y-5"
      >
        {/* Delivery Address */}
        <Section
          title="Delivery address"
          hint="Doorstep or pickup hub"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Field
                name="address_line"
                label="Street address"
                error={errors.address_line}
              >
                <input
                  id="checkout-address_line"
                  value={values.address_line}
                  onChange={(e) =>
                    setField("address_line", e.target.value)
                  }
                  autoComplete="street-address"
                  placeholder="House number, street, landmark"
                  aria-invalid={!!errors.address_line}
                  aria-describedby={describe("address_line")}
                  className={input}
                />
              </Field>
            </div>

            <Field
              name="location"
              label="City and state"
              error={errors.location}
            >
              <input
                id="checkout-location"
                value={values.location}
                onChange={(e) =>
                  setField("location", e.target.value)
                }
                autoComplete="address-level2"
                placeholder="e.g. Ikeja, Lagos State"
                aria-invalid={!!errors.location}
                aria-describedby={describe("location")}
                className={input}
              />
            </Field>

            <Field
              name="country"
              label="Country"
              error={errors.country}
            >
              <input
                id="checkout-country"
                value={values.country}
                onChange={(e) =>
                  setField("country", e.target.value)
                }
                autoComplete="country-name"
                aria-invalid={!!errors.country}
                aria-describedby={describe("country")}
                className={input}
              />
            </Field>
          </div>
        </Section>

        {/* Shipping and Schedule */}
        <Section title="Shipping & schedule">
          <fieldset>
            <legend className="sr-only">Shipping method</legend>

            <div className="grid gap-3 sm:grid-cols-2">
              {SHIPPING_METHODS.map((method, i) => (
                <label key={method.value} className={choice}>
                  <input
                    id={
                      i === 0
                        ? "checkout-shipping_method"
                        : undefined
                    }
                    type="radio"
                    name="shipping_method"
                    value={method.value}
                    checked={
                      values.shipping_method === method.value
                    }
                    onChange={() =>
                      setField("shipping_method", method.value)
                    }
                    className="mt-1 accent-accent"
                  />

                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-ink">
                      {method.label}
                    </span>

                    <span className="mt-0.5 block text-xs text-muted">
                      {method.hint}
                    </span>
                  </span>
                </label>
              ))}
            </div>

            {errors.shipping_method && (
              <p className="mt-1.5 text-xs font-medium text-accent">
                {errors.shipping_method}
              </p>
            )}
          </fieldset>

          <div className="mt-4 max-w-xs">
            <Field
              name="delivery_date"
              label="Preferred delivery date"
              error={errors.delivery_date}
            >
              <input
                id="checkout-delivery_date"
                type="date"
                min={earliestDeliveryDate()}
                value={values.delivery_date}
                onChange={(e) =>
                  setField("delivery_date", e.target.value)
                }
                aria-invalid={!!errors.delivery_date}
                aria-describedby={describe("delivery_date")}
                className={input}
              />
            </Field>
          </div>
        </Section>

        {/* Payment Method */}
        <Section
          title="Payment method"
          hint="100% Naira checkout"
        >
          <fieldset>
            <legend className="sr-only">Payment method</legend>

            <div className="grid gap-3 sm:grid-cols-2">
              {PAYMENT_METHODS.map((method, i) => (
                <label key={method.value} className={choice}>
                  <input
                    id={
                      i === 0
                        ? "checkout-payment_type"
                        : undefined
                    }
                    type="radio"
                    name="payment_type"
                    value={method.value}
                    checked={
                      values.payment_type === method.value
                    }
                    onChange={() =>
                      setField("payment_type", method.value)
                    }
                    className="mt-1 accent-accent"
                  />

                  <span className="text-sm font-semibold text-ink">
                    {method.label}
                  </span>
                </label>
              ))}
            </div>

            {errors.payment_type && (
              <p className="mt-1.5 text-xs font-medium text-accent">
                {errors.payment_type}
              </p>
            )}
          </fieldset>

          <p className="mt-3 text-xs text-muted">
            Charged in NGN. No payment is taken until you place the
            order.
          </p>
        </Section>
      </form>

      {/* Order Summary */}
      <aside
        aria-labelledby="summary-heading"
        className="lg:sticky lg:top-28"
      >
        <div className="overflow-hidden rounded-xl border border-line bg-white">
          <div className="flex items-center justify-between border-b border-line bg-sand px-5 py-4">
            <h2
              id="summary-heading"
              className="text-base font-bold tracking-tight text-ink"
            >
              Order summary
            </h2>

            <span className="text-xs font-semibold tabular-nums text-muted">
              {itemCount} {itemCount === 1 ? "item" : "items"}
            </span>
          </div>

          <div className="p-5">
            <ul className="max-h-72 divide-y divide-line overflow-y-auto">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="flex gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-line bg-sand">
                    {item.image && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.image}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-sm font-medium leading-snug text-ink">
                      {item.name}
                    </p>

                    <p className="mt-0.5 text-xs text-muted">
                      Qty {item.quantity}
                    </p>
                  </div>

                  <p className="shrink-0 text-sm font-semibold tabular-nums text-ink">
                    {naira(item.subtotal)}
                  </p>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-2.5 border-t border-line pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted">Subtotal</dt>
                <dd className="font-semibold tabular-nums text-ink">
                  {naira(subtotal)}
                </dd>
              </div>

              <div className="flex justify-between">
                <dt className="text-muted">Shipping</dt>
                <dd className="text-xs font-medium text-muted">
                  Confirmed on order
                </dd>
              </div>

              <div className="flex items-baseline justify-between border-t border-line pt-3">
                <dt className="text-sm font-bold text-ink">
                  Total
                </dt>

                <dd className="text-2xl font-bold tabular-nums text-ink">
                  {naira(subtotal)}
                </dd>
              </div>
            </dl>

            {submitError && (
              <p
                role="alert"
                className="mt-4 rounded-lg border border-accent bg-white p-3 text-xs font-medium text-accent"
              >
                {submitError}
              </p>
            )}

            <button
              type="submit"
              form="checkout-form"
              disabled={submitting}
              className="mt-5 flex h-12 w-full items-center justify-center rounded-lg bg-accent px-4 text-sm font-semibold text-white transition hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
            >
              {submitting
                ? "Placing order…"
                : `Place order · ${naira(subtotal)}`}
            </button>

            <Link
              href="/cart"
              className="mt-3 block text-center text-xs font-medium text-muted transition hover:text-accent"
            >
              Back to cart
            </Link>
          </div>
        </div>
      </aside>
    </div>
  );
}
