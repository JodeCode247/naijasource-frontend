"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { IconAdjustmentsHorizontal } from "@tabler/icons-react";

import { getBrandsForCategory } from "@/constants/brands";
import { productsHref } from "@/lib/productsHref";

interface Props {
  /** Selected category slug. Decides which brands are listed. */
  category?: string;
  active?: string;
  query: Record<string, string | undefined>;
  basePath?: string;
}

const chip =
  "inline-flex h-9 shrink-0 items-center rounded-full border px-3.5 text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2";

export default function BrandButtons({ category, active, query, basePath = "/products" }: Props) {
  const brands = getBrandsForCategory(category);
  const [showBrands, setShowBrands] = useState(Boolean(active));

  useEffect(() => {
    if (!category) {
      setShowBrands(false);
    } else if (active) {
      setShowBrands(true);
    }
  }, [category, active]);

  if (!category || brands.length === 0) return null;

  const items = [{ label: "All brands", slug: null as string | null }, ...brands];

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <button
        type="button"
        onClick={() => setShowBrands((prev) => !prev)}
        aria-expanded={showBrands}
        className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 ${
          showBrands || active
            ? "border-ink bg-ink text-white"
            : "border-line bg-white text-ink hover:border-ink"
        }`}
      >
        <IconAdjustmentsHorizontal size={15} stroke={2} aria-hidden />
        <span>Filter by brand</span>
      </button>

      {showBrands && (
        <nav aria-label="Brands" className="-mx-4 flex min-w-0 flex-1 items-center gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <ul className="flex gap-2 sm:flex-wrap">
            {items.map((item) => {
              const isActive = (item.slug ?? undefined) === active;
              return (
                <li key={item.label}>
                  <Link
                    href={productsHref(basePath, query, { brand: item.slug })}
                    aria-current={isActive ? "page" : undefined}
                    className={`${chip} ${
                      isActive
                        ? "border-accent bg-accent font-semibold text-white"
                        : "border-line bg-white text-ink hover:border-ink"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </div>
  );
}