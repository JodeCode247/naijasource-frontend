"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { IconCheck, IconChevronDown, IconX } from "@tabler/icons-react";

import { CATEGORIES } from "@/constants/categories";

/* ---------- options (edit these) ---------- */

type PricePreset = { label: string; min?: number; max?: number };

const PRICE_PRESETS: PricePreset[] = [
  { label: "Under ₦10,000", max: 10000 },
  { label: "₦10,000 – ₦50,000", min: 10000, max: 50000 },
  { label: "₦50,000 – ₦200,000", min: 50000, max: 200000 },
  { label: "Over ₦200,000", min: 200000 },
];

const CATEGORY_PREFIX = "/products/category/";

/* ---------- helpers ---------- */

const naira = (n: string | number) => `₦${Number(n).toLocaleString("en-NG")}`;

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B00] focus-visible:ring-offset-2";

/* ---------- reusable dropdown ---------- */

function Dropdown({
  label,
  value,
  children,
}: {
  label: string;
  /** When set, the dropdown looks "active" and shows this value */
  value?: string;
  children: (close: () => void) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  // Close on outside click / tap, and on Escape
  useEffect(() => {
    if (!open) return;

    function onPointer(event: MouseEvent | TouchEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }

    document.addEventListener("mousedown", onPointer);
    document.addEventListener("touchstart", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("touchstart", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const active = Boolean(value);

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => setOpen((o) => !o)}
        className={`inline-flex h-11 items-center gap-2 rounded-full border px-4 text-sm font-medium transition ${focusRing} ${
          active
            ? "border-[#111111] bg-white text-gray-900"
            : "border-gray-200 bg-white text-gray-700 hover:border-gray-300"
        }`}
      >
        <span>
          {label}
          {active && <span className="text-[#C94F00]">: {value}</span>}
        </span>
        <IconChevronDown
          size={16}
          aria-hidden
          className={`text-gray-500 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div
          id={panelId}
          // Mobile: full-width sheet under the button. From sm up: a normal popover.
          className="fixed inset-x-3 z-30 mt-2 max-h-[70vh] overflow-y-auto rounded-2xl border border-gray-200 bg-white p-2 shadow-lg sm:absolute sm:inset-x-auto sm:left-0 sm:w-72"
        >
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  );
}

function OptionRow({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm transition hover:bg-gray-100 ${focusRing} ${
        selected ? "font-semibold text-gray-900" : "text-gray-700"
      }`}
    >
      {children}
      {selected && <IconCheck size={16} aria-hidden className="text-[#FF6B00]" />}
    </button>
  );
}

function PriceForm({
  initialMin,
  initialMax,
  onApply,
}: {
  initialMin: string;
  initialMax: string;
  onApply: (min: string, max: string) => void;
}) {
  const [min, setMin] = useState(initialMin);
  const [max, setMax] = useState(initialMax);
  const minId = useId();
  const maxId = useId();

  const invalid = min !== "" && max !== "" && Number(min) > Number(max);
  const empty = min === "" && max === "";

  const inputClass =
    "h-10 w-full rounded-lg border border-gray-200 px-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-[#FF6B00] focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/20";

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (!invalid && !empty) onApply(min, max);
      }}
      className="mt-1 border-t border-gray-100 p-3"
    >
      <p className="text-xs font-medium text-gray-500">Custom range (₦)</p>

      <div className="mt-2 flex items-center gap-2">
        <label htmlFor={minId} className="sr-only">
          Minimum price
        </label>
        <input
          id={minId}
          type="number"
          inputMode="numeric"
          min={0}
          placeholder="Min"
          value={min}
          onChange={(e) => setMin(e.target.value)}
          className={inputClass}
        />
        <span aria-hidden className="text-gray-400">
          –
        </span>
        <label htmlFor={maxId} className="sr-only">
          Maximum price
        </label>
        <input
          id={maxId}
          type="number"
          inputMode="numeric"
          min={0}
          placeholder="Max"
          value={max}
          onChange={(e) => setMax(e.target.value)}
          className={inputClass}
        />
      </div>

      {invalid && (
        <p role="alert" className="mt-2 text-xs text-red-600">
          The minimum can&apos;t be more than the maximum.
        </p>
      )}

      <button
        type="submit"
        disabled={invalid || empty}
        className={`mt-3 h-10 w-full rounded-lg bg-[#111111] text-sm font-semibold text-white transition hover:bg-[#FF6B00] disabled:cursor-not-allowed disabled:opacity-40 ${focusRing}`}
      >
        Apply price
      </button>
    </form>
  );
}

function Chip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-gray-900 py-1 pl-3 pr-1.5 text-xs font-medium text-white">
      {label}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${label} filter`}
        className="flex h-5 w-5 items-center justify-center rounded-full hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
      >
        <IconX size={12} aria-hidden />
      </button>
    </span>
  );
}

/* ---------- main component ---------- */

export default function ProductFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();

  // On /products/category/phone the category comes from the URL path.
  // On /products it comes from ?category=phone.
  const onCategoryPage = pathname.startsWith(CATEGORY_PREFIX);
  const category = onCategoryPage
    ? decodeURIComponent(pathname.slice(CATEGORY_PREFIX.length).split("/")[0])
    : (searchParams.get("category") ?? "");

  const minPrice = searchParams.get("min_price") ?? "";
  const maxPrice = searchParams.get("max_price") ?? "";

  function go(url: string) {
    startTransition(() => {
      router.push(url, { scroll: false });
    });
  }

  // Changes query params on the current page. Always goes back to page 1.
  function update(changes: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, val] of Object.entries(changes)) {
      if (val === null || val === "") params.delete(key);
      else params.set(key, val);
    }
    params.delete("page");

    const qs = params.toString();
    go(qs ? `${pathname}?${qs}` : pathname);
  }

  function selectCategory(slug: string | null) {
    if (!onCategoryPage) {
      update({ category: slug });
      return;
    }

    // On a category page, picking another category opens that category's page
    // and keeps the price filter. "All categories" goes back to /products.
    const params = new URLSearchParams(searchParams.toString());
    params.delete("page");
    params.delete("category");
    const qs = params.toString();
    const base = slug ? `${CATEGORY_PREFIX}${slug}` : "/products";
    go(qs ? `${base}?${qs}` : base);
  }

  function clearAll() {
    if (onCategoryPage) go("/products");
    else update({ category: null, min_price: null, max_price: null });
  }

  const categoryLabel = CATEGORIES.find((c) => c.slug === category)?.label ?? category;

  let priceLabel: string | undefined;
  if (minPrice && maxPrice) priceLabel = `${naira(minPrice)} – ${naira(maxPrice)}`;
  else if (minPrice) priceLabel = `${naira(minPrice)}+`;
  else if (maxPrice) priceLabel = `Under ${naira(maxPrice)}`;

  const hasFilters = Boolean(category || priceLabel);

  return (
    <div
      role="group"
      aria-label="Filter products"
      aria-busy={pending}
      className={`transition-opacity ${pending ? "opacity-70" : ""}`}
    >
      <div className="flex flex-wrap items-center gap-2">
        {/* CATEGORY */}
        <Dropdown label="Category" value={category ? categoryLabel : undefined}>
          {(close) => (
            <div>
              <OptionRow
                selected={!category}
                onClick={() => {
                  selectCategory(null);
                  close();
                }}
              >
                All categories
              </OptionRow>
              {CATEGORIES.map((c) => (
                <OptionRow
                  key={c.slug}
                  selected={category === c.slug}
                  onClick={() => {
                    selectCategory(c.slug);
                    close();
                  }}
                >
                  {c.label}
                </OptionRow>
              ))}
            </div>
          )}
        </Dropdown>

        {/* PRICE */}
        <Dropdown label="Price" value={priceLabel}>
          {(close) => (
            <div>
              <OptionRow
                selected={!minPrice && !maxPrice}
                onClick={() => {
                  update({ min_price: null, max_price: null });
                  close();
                }}
              >
                Any price
              </OptionRow>
              {PRICE_PRESETS.map((p) => (
                <OptionRow
                  key={p.label}
                  selected={
                    String(p.min ?? "") === minPrice && String(p.max ?? "") === maxPrice
                  }
                  onClick={() => {
                    update({
                      min_price: p.min !== undefined ? String(p.min) : null,
                      max_price: p.max !== undefined ? String(p.max) : null,
                    });
                    close();
                  }}
                >
                  {p.label}
                </OptionRow>
              ))}

              <PriceForm
                initialMin={minPrice}
                initialMax={maxPrice}
                onApply={(min, max) => {
                  update({ min_price: min || null, max_price: max || null });
                  close();
                }}
              />
            </div>
          )}
        </Dropdown>
      </div>

      {/* ACTIVE FILTERS */}
      {hasFilters && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {category && (
            <Chip label={categoryLabel} onRemove={() => selectCategory(null)} />
          )}
          {priceLabel && (
            <Chip
              label={priceLabel}
              onRemove={() => update({ min_price: null, max_price: null })}
            />
          )}
          <button
            type="button"
            onClick={clearAll}
            className={`rounded px-1 text-xs font-medium text-[#C94F00] hover:underline ${focusRing}`}
          >
            Clear all
          </button>
        </div>
      )}
    </div>
  );
}