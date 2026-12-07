import Link from "next/link";

import type { Product } from "@/types/product";
import { CATEGORIES } from "@/constants/categories";
import { naira } from "@/lib/format";

function Tile({ product, large = false }: { product: Product; large?: boolean }) {
  return (
    <Link
      href={`/products/${product.slug}`}
      className={`group block focus-visible:outline-none ${large ? "row-span-2" : ""}`}
    >
      <div
        className={`overflow-hidden rounded-md bg-sand ${
          large ? "aspect-[4/5] sm:aspect-auto sm:h-[calc(100%-3.25rem)]" : "aspect-[4/3]"
        }`}
      >
        {product.image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.image}
            alt={product.title}
            decoding="async"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
          />
        )}
      </div>
      <p className="mt-2 line-clamp-1 text-sm text-ink group-hover:underline">{product.title}</p>
      <p className="text-sm font-semibold tabular-nums">{naira(product.price)}</p>
    </Link>
  );
}

export default function HomeHero({ featured }: { featured: Product[] }) {
  const [lead, second, third] = featured;

  return (
    <section aria-labelledby="home-heading" className="border-b border-line">
      <div className="container-x grid gap-10 py-10 sm:py-14 lg:grid-cols-12 lg:gap-14 lg:py-16">
        <div className="lg:col-span-5">
          <p className="text-sm font-medium text-muted">Import from China without the middlemen</p>

          <h1
            id="home-heading"
            className="mt-3 text-[2.5rem] font-semibold leading-[1.04] tracking-tight sm:text-6xl"
          >
            <span className="text-ink">Buy from China.</span>
            <br />
            <span className="text-accent">Pay in Naira.</span>
          </h1>

          <p className="mt-5 max-w-md text-lg leading-relaxed text-muted">
            Pick what you want from our catalogue, pay in Naira, and we ship it to you in Nigeria.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/products"
              className="inline-flex h-12 items-center rounded-md bg-ink px-6 text-sm font-semibold text-white transition hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
            >
              Browse catalogue
            </Link>
            <Link
              href="/wholesale"
              className="inline-flex h-12 items-center rounded-md border border-line px-6 text-sm font-semibold text-ink transition hover:border-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
            >
              Wholesale sourcing
            </Link>
          </div>

          <p className="mt-6 text-sm text-muted">
            Popular:{" "}
            {CATEGORIES.slice(0, 4).map((c, i) => (
              <span key={c.slug}>
                {i > 0 && ", "}
                <Link
                  href={`/products?category=${c.slug}`}
                  className="text-ink underline underline-offset-4 hover:text-accent"
                >
                  {c.label}
                </Link>
              </span>
            ))}
          </p>
        </div>

        {lead ? (
          <div className="lg:col-span-7">

            <div className="grid grid-cols-2 gap-x-4 gap-y-4 sm:grid-rows-[auto_auto]">
              <Tile product={lead} large />
              {second && <Tile product={second} />}
              {third && <Tile product={third} />}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}