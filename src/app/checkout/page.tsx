import type { Metadata } from "next";
import CheckoutForm from "@/components/checkout/CheckoutForm";

export const metadata: Metadata = { title: "Checkout" };

export default function CheckoutPage() {
  return (
    // Narrower than the rest of the site, with extra side space that grows on bigger screens
    <div className="mx-auto w-full max-w-5xl px-5 py-8 sm:px-10 sm:py-12 lg:px-14">
      <h1 className="mb-8 text-3xl font-semibold tracking-tight sm:text-4xl">Checkout</h1>
      <CheckoutForm />
    </div>
  );
}