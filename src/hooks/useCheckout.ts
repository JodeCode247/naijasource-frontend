
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { readPaymentUrl } from "@/lib/payment";
import { createOrder } from "@/lib/api/orders";
import { ApiError } from "@/lib/api/client";
import {
  DEFAULT_COUNTRY,
  PAYMENT_METHODS,
  SHIPPING_METHODS,
} from "@/constants/checkout";

export interface CheckoutValues {
  address_line: string;
  location: string;
  country: string;
  delivery_date: string;
  shipping_method: string;
  payment_type: string;
}

export type CheckoutField = keyof CheckoutValues;
export type CheckoutErrors = Partial<Record<CheckoutField, string>>;

const INITIAL: CheckoutValues = {
  address_line: "",
  location: "",
  country: DEFAULT_COUNTRY,
  delivery_date: "",
  shipping_method: SHIPPING_METHODS[0].value,
  payment_type: PAYMENT_METHODS[0].value,
};

const FIELD_ORDER: CheckoutField[] = [
  "address_line",
  "location",
  "country",
  "delivery_date",
  "shipping_method",
  "payment_type",
];

export function earliestDeliveryDate() {
  const d = new Date();
  d.setDate(d.getDate() + 1);

  const pad = (n: number) => String(n).padStart(2, "0");

  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function validate(v: CheckoutValues): CheckoutErrors {
  const errors: CheckoutErrors = {};

  if (v.address_line.trim().length < 5) {
    errors.address_line = "Enter your full delivery address.";
  }

  if (!v.location.trim()) {
    errors.location = "Enter your city and state.";
  }

  if (!v.country.trim()) {
    errors.country = "Enter the country.";
  }

  if (!v.delivery_date) {
    errors.delivery_date = "Choose a delivery date.";
  } else if (v.delivery_date < earliestDeliveryDate()) {
    errors.delivery_date = "Choose a date from tomorrow onward.";
  }

  if (!SHIPPING_METHODS.some((m) => m.value === v.shipping_method)) {
    errors.shipping_method = "Choose a shipping method.";
  }

  if (!PAYMENT_METHODS.some((m) => m.value === v.payment_type)) {
    errors.payment_type = "Choose how you want to pay.";
  }

  return errors;
}


export function useCheckout(amount: number) {
  const router = useRouter();

  const [values, setValues] = useState<CheckoutValues>(INITIAL);
  const [errors, setErrors] = useState<CheckoutErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  function setField(name: CheckoutField, value: string) {
    setValues((prev) => ({ ...prev, [name]: value }));

    setErrors((prev) =>
      prev[name] ? { ...prev, [name]: undefined } : prev
    );
  }

  async function submit(event: FormEvent) {
    event.preventDefault();

    if (submitting) return;

    const found = validate(values);

    setErrors(found);
    setSubmitError("");

    const firstBad = FIELD_ORDER.find((field) => found[field]);

    if (firstBad) {
      document.getElementById(`checkout-${firstBad}`)?.focus();
      return;
    }

    // Open a blank tab immediately to avoid popup blockers.
    const paymentWindow = window.open("about:blank", "_blank");

    setSubmitting(true);

    try {
      const order = await createOrder({
        address: {
          address_line: values.address_line.trim(),
          location: values.location.trim(),
          country: values.country.trim(),
        },
        payment_type: values.payment_type,
        amount,
        delivery_date: new Date(
          `${values.delivery_date}T12:00:00`
        ).toISOString(),
        shipping_method: values.shipping_method,
      });

      const paymentUrl = readPaymentUrl(order);

      if (paymentUrl) {
        // Open Paystack in the new tab.
        if (paymentWindow && !paymentWindow.closed) {
          paymentWindow.location.replace(paymentUrl);
        } else {
          // The popup was blocked or closed.
          setSubmitError(
            "Your order was created, but the payment window could not open. Please allow pop-ups for this website."
          );
        }
      } else {
        // No payment URL returned, so close the unused tab.
        if (paymentWindow && !paymentWindow.closed) {
          paymentWindow.close();
        }
      }

      // Always redirect the original tab to the order page.
      router.replace("/orders");
    } catch (err) {
      if (paymentWindow && !paymentWindow.closed) {
        paymentWindow.close();
      }

      if (err instanceof ApiError && err.status === 401) {
        router.push("/login");
        return;
      }

      setSubmitError(
        err instanceof Error
          ? err.message
          : "We couldn't place your order. Please try again."
      );

      setSubmitting(false);
    }
  }

  return {
    values,
    errors,
    setField,
    submit,
    submitting,
    submitError,
  };
}
