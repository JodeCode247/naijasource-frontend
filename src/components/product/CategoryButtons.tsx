import Link from "next/link";

import { CATEGORIES } from "@/constants/categories";
import { productsHref } from "@/lib/productsHref";

interface Props {
  active?: string;
  query: Record<string, string | undefined>;
}

const chip =
  "inline-flex h-10 shrink-0 items-center rounded-md border px-4 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2";

export default function CategoryButtons({ active, query }: Props) {
  const items = [{ label: "All", slug: null as string | null }, ...CATEGORIES];

  return (
    <nav aria-label="Categories" className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <ul className="flex gap-2 sm:flex-wrap">
        {items.map((item) => {
          const isActive = (item.slug ?? undefined) === active;
          return (
            <li key={item.label}>
              <Link
                href={productsHref("/products", query, { category: item.slug, brand: null })}
                aria-current={isActive ? "page" : undefined}
                className={`${chip} ${
                  isActive ? "border-ink bg-ink text-white" : "border-line bg-white text-ink hover:border-ink"
                }`}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
