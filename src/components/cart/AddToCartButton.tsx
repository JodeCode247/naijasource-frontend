"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { addToCart } from "@/lib/api/cart";
import { ApiError } from "@/lib/api/client";

type Status = "idle" | "loading" | "added" | "error";

interface Props {
  productId: string;
  quantity?: number;
  colour?: string;
  /** "outline" for cards, "solid" for the product page */
  variant?: "outline" | "solid";
  className?: string;
}

const STYLES = {
  outline:
    "border border-ink bg-transparent text-ink hover:bg-ink hover:text-white disabled:opacity-60",
  solid: "border border-accent bg-accent text-white hover:bg-accent-dark disabled:opacity-70",
};

export default function AddToCartButton({
  productId,
  quantity = 1,
  colour,
  variant = "outline",
  className = "",
}: Props) {
  const router = useRouter();
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  async function handleClick() {
    if (status === "loading") return;
    setStatus("loading");
    setMessage("");

    try {
      await addToCart({ product_id: productId, quantity, colour });
      setStatus("added");
      timer.current = setTimeout(() => setStatus("idle"), 2000);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        router.push("/login");
        return;
      }
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Couldn't add to cart.");
    }
  }

  const label =
    status === "loading" ? "Adding…" : status === "added" ? "Added to cart" : "Add to cart";

  return (
    <div>
      <button
        type="button"
        onClick={handleClick}
        disabled={status === "loading"}
        className={`h-8 w-full rounded-md px-1.5 text-xs font-semibold sm:h-10 sm:px-3 sm:text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 ${STYLES[variant]} ${className}`}
      >
        {label}
      </button>
      <p role="status" aria-live="polite" className="min-h-0 text-xs text-accent-dark">
        {status === "error" ? message : ""}
      </p>
    </div>
  );
}
