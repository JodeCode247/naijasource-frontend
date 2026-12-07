
import Link from "next/link";
import { CATEGORIES } from "@/constants/categories";

export default function CategoryIndex() {
  return (
    <section
      aria-labelledby="category-heading"
      className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 sm:pt-12"
    >
      <h2
        id="category-heading"
        className="text-xl font-semibold tracking-tight sm:text-2xl"
      >
        Shop by category
      </h2>

      <ul className="mt-4 grid grid-cols-2 border-l border-t border-line sm:grid-cols-3 lg:grid-cols-6">
        {CATEGORIES.map((category) => (
          <li key={category.slug} className="border-b border-r border-line">
            <Link
              href={`/products/category/${category.slug}`}
              className="flex h-16 items-center justify-between bg-white px-3 py-2 text-sm font-medium text-ink transition hover:bg-ink hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent sm:h-[72px] sm:px-4"
            >
              {category.label}
              <span aria-hidden className="text-sm">→</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
