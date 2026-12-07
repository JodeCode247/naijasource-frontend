import Link from "next/link";

export default function WholesaleBand() {
  return (
    <section className="mx-auto mt-16 max-w-7xl px-4 sm:mt-24 sm:px-6">
      <div className="flex flex-col gap-6 rounded-md bg-ink px-6 py-10 text-white sm:flex-row sm:items-end sm:justify-between sm:px-10 sm:py-12">
        <div className="max-w-xl">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Buying in bulk?</h2>
          <p className="mt-2 text-white/70">
            Tell us what you need and in what quantity. We&apos;ll source it from suppliers in China.
          </p>
        </div>
        <Link
          href="/wholesale"
          className="inline-flex h-12 shrink-0 items-center justify-center rounded-md bg-white px-6 text-sm font-semibold text-ink transition hover:bg-sand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
        >
          Wholesale sourcing
        </Link>
      </div>
    </section>
  );
}
