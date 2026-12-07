import Link from "next/link";

type Props = {
  page: number;
  totalPages: number;
  /** e.g. "/products" or "/products/category/phone" */
  basePath: string;
  /** Current filters, kept in every page link (the "page" key is ignored) */
  query: Record<string, string | undefined>;
};

// 1 … 4 5 6 … 20  (first, last, and the pages around the current one)
function pageItems(current: number, total: number): (number | "gap")[] {
  const wanted = new Set([1, total, current - 1, current, current + 1]);
  const sorted = [...wanted].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);

  const items: (number | "gap")[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) items.push("gap");
    items.push(p);
  });
  return items;
}

const base =
  "flex h-9 min-w-9 items-center justify-center rounded-md border px-3 text-sm font-medium transition sm:h-10 sm:min-w-10";
const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2";

export default function Pagination({ page, totalPages, basePath, query }: Props) {
  if (totalPages <= 1) return null;

  function hrefFor(target: number) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
      if (value && key !== "page") params.set(key, value);
    }
    if (target > 1) params.set("page", String(target));
    const qs = params.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  }

  const items = pageItems(page, totalPages);

  return (
    <nav
      aria-label="Pagination"
      className="mt-10 flex flex-wrap items-center justify-center gap-1.5"
    >
      {page > 1 ? (
        <Link
          href={hrefFor(page - 1)}
          aria-label="Previous page"
          className={`${base} border-line bg-white text-ink hover:border-ink ${focusRing}`}
        >
          Previous
        </Link>
      ) : (
        <span
          aria-hidden
          className={`${base} cursor-not-allowed border-line bg-white text-muted/50`}
        >
          Previous
        </span>
      )}

      {items.map((item, i) =>
        item === "gap" ? (
          <span key={`gap-${i}`} aria-hidden className="px-1 text-muted">
            …
          </span>
        ) : item === page ? (
          <span
            key={item}
            aria-current="page"
            className={`${base} border-ink bg-ink text-white`}
          >
            {item}
          </span>
        ) : (
          <Link
            key={item}
            href={hrefFor(item)}
            aria-label={`Page ${item}`}
            className={`${base} border-line bg-white text-ink hover:border-ink ${focusRing}`}
          >
            {item}
          </Link>
        ),
      )}

      {page < totalPages ? (
        <Link
          href={hrefFor(page + 1)}
          aria-label="Next page"
          className={`${base} border-line bg-white text-ink hover:border-ink ${focusRing}`}
        >
          Next
        </Link>
      ) : (
        <span
          aria-hidden
          className={`${base} cursor-not-allowed border-line bg-white text-muted/50`}
        >
          Next
        </span>
      )}
    </nav>
  );
}