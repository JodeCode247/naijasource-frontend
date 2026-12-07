import Link from "next/link";

import { CATEGORIES } from "@/constants/categories";

export default function NotFound() {
  return (
    <section className="container-x flex min-h-[70vh] flex-col items-center justify-center py-16 text-center">
      <p className="text-sm font-semibold tabular-nums text-accent">404</p>

      <h1 className="mt-3 max-w-2xl text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
        This page doesn&apos;t exist.
      </h1>

      <p className="mt-5 max-w-md text-lg leading-relaxed text-muted">
        The link may be old, or the product may have been removed. Try one of these instead.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex h-12 items-center rounded-md bg-ink px-6 text-sm font-semibold text-white transition hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
        >
          Back to home
        </Link>
        <Link
          href="/products"
          className="inline-flex h-12 items-center rounded-md border border-ink px-6 text-sm font-semibold transition hover:bg-ink hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
        >
          Browse all products
        </Link>
      </div>

      <nav aria-label="Categories" className="mt-12 w-full max-w-2xl border-t border-line pt-6">
        <p className="text-sm font-semibold">Or shop by category</p>
        <ul className="mt-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm">
          {CATEGORIES.map((category) => (
            <li key={category.slug}>
              <Link
                href={`/products?category=${category.slug}`}
                className="text-muted underline underline-offset-4 hover:text-accent"
              >
                {category.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </section>
  );
}