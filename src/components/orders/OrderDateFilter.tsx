
"use client";

import { IconCalendar, IconX } from "@tabler/icons-react";

export type DatePreset = "all" | "7d" | "30d" | "year" | "custom";

export interface OrderDateFilterValue {
  preset: DatePreset;
  from: string;
  to: string;
}

interface Props {
  value: OrderDateFilterValue;
  onChange: (next: OrderDateFilterValue) => void;
  totalCount?: number;
  filteredCount?: number;
}

const PRESETS: { id: Exclude<DatePreset, "custom">; label: string }[] = [
  { id: "all", label: "All time" },
  { id: "7d", label: "7 days" },
  { id: "30d", label: "30 days" },
  { id: "year", label: "This year" },
];

export function matchesOrderDateFilter(
  orderDate: string | undefined,
  filter: OrderDateFilterValue,
): boolean {
  if (filter.preset === "all" && !filter.from && !filter.to) return true;
  if (!orderDate) return false;

  const target = new Date(orderDate);
  if (Number.isNaN(target.getTime())) return false;

  const now = new Date();

  if (filter.preset === "7d" || filter.preset === "30d") {
    const cutoff = new Date(now);
    cutoff.setDate(now.getDate() - (filter.preset === "7d" ? 7 : 30));

    return target >= cutoff && target <= now;
  }

  if (filter.preset === "year") {
    return (
      target.getFullYear() === now.getFullYear() &&
      target <= now
    );
  }

  if (filter.from) {
    const start = new Date(`${filter.from}T00:00:00`);
    if (!Number.isNaN(start.getTime()) && target < start) return false;
  }

  if (filter.to) {
    const end = new Date(`${filter.to}T23:59:59.999`);
    if (!Number.isNaN(end.getTime()) && target > end) return false;
  }

  return true;
}

export default function OrderDateFilter({
  value,
  onChange,
  totalCount,
  filteredCount,
}: Props) {
  const hasActiveFilter =
    value.preset !== "all" || Boolean(value.from) || Boolean(value.to);

  function selectPreset(preset: Exclude<DatePreset, "custom">) {
    onChange({ preset, from: "", to: "" });
  }

  function handleDateChange(field: "from" | "to", nextDate: string) {
    const next = {
      ...value,
      preset: "custom" as const,
      [field]: nextDate,
    };

    if (next.from && next.to && next.from > next.to) {
      if (field === "from") next.to = nextDate;
      else next.from = nextDate;
    }

    onChange(next);
  }

  function clearFilter() {
    onChange({ preset: "all", from: "", to: "" });
  }

  return (
    <section
      aria-label="Filter orders by date"
      className="border-b border-line pb-5"
    >
      <div className="flex flex-col gap-4">
        {/* Heading and presets */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <IconCalendar
              size={17}
              stroke={1.7}
              className="text-muted"
            />

            <span className="text-sm font-semibold">
              Order date
            </span>
          </div>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={clearFilter}
              className="inline-flex items-center gap-1 text-xs font-medium text-muted transition hover:text-ink"
            >
              <IconX size={14} />
              Clear filter
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {PRESETS.map((preset) => {
            const active =
              value.preset === preset.id &&
              !value.from &&
              !value.to;

            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={active}
                onClick={() => selectPreset(preset.id)}
                className={`h-9 rounded-md px-4 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 ${
                  active
                    ? "bg-ink text-white"
                    : "border border-line bg-white text-muted hover:border-ink hover:text-ink"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        {/* Custom date range */}
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-medium text-muted">
            Custom range
          </span>

          <label className="flex items-center gap-2">
            <span className="text-xs text-muted">From</span>
            <input
              type="date"
              value={value.from}
              max={value.to || undefined}
              onChange={(e) => handleDateChange("from", e.target.value)}
              aria-label="Filter orders from date"
              className="h-9 w-[145px] rounded-md border border-line bg-white px-2 text-xs text-ink outline-none transition focus:border-ink focus:ring-2 focus:ring-accent/20"
            />
          </label>

          <label className="flex items-center gap-2">
            <span className="text-xs text-muted">To</span>
            <input
              type="date"
              value={value.to}
              min={value.from || undefined}
              max={new Date().toISOString().slice(0, 10)}
              onChange={(e) => handleDateChange("to", e.target.value)}
              aria-label="Filter orders to date"
              className="h-9 w-[145px] rounded-md border border-line bg-white px-2 text-xs text-ink outline-none transition focus:border-ink focus:ring-2 focus:ring-accent/20"
            />
          </label>
        </div>

        {/* Results count */}
        {typeof totalCount === "number" &&
          typeof filteredCount === "number" && (
            <p className="text-xs text-muted" aria-live="polite">
              Showing{" "}
              <span className="font-semibold text-ink tabular-nums">
                {filteredCount}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-ink tabular-nums">
                {totalCount}
              </span>{" "}
              orders
            </p>
          )}
      </div>
    </section>
  );
}
