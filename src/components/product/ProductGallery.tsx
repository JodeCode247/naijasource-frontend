"use client";

import { useRef, useState } from "react";

interface ProductGalleryProps {
  images: string[];
  title: string;
  discountBadge?: string | null;
}

export default function ProductGallery({
  images,
  title,
  discountBadge,
}: ProductGalleryProps) {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  if (images.length === 0) {
    return (
      <div className="mx-auto flex aspect-[4/3] max-h-[340px] w-full max-w-[440px] flex-col items-center justify-center gap-2 rounded-xl bg-white text-sm text-muted">
        <svg
          className="h-8 w-8 opacity-40"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z"
          />
        </svg>
        <span>No product photo available</span>
      </div>
    );
  }

  function onScroll() {
    const el = track.current;
    if (!el || el.clientWidth === 0) return;
    setActive(Math.round(el.scrollLeft / el.clientWidth));
  }

  function goTo(index: number) {
    setActive(index);
    const el = track.current;
    if (!el) return;
    el.scrollTo({ left: index * el.clientWidth, behavior: "smooth" });
  }

  return (
    <div className="mx-auto w-full max-w-[460px] lg:sticky lg:top-24">
      {/* Main Image Track */}
      <div className="group relative">
        <div
          ref={track}
          onScroll={onScroll}
          className="flex snap-x snap-mandatory overflow-x-auto rounded-xl bg-white shadow-xs [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {images.map((src, i) => (
            <div
              key={src + i}
              className="flex aspect-[4/3] max-h-[340px] w-full shrink-0 snap-center items-center justify-center p-2.5 sm:max-h-[380px] sm:p-4"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt={i === 0 ? title : `${title}, photo ${i + 1}`}
                loading={i === 0 ? "eager" : "lazy"}
                decoding="async"
                draggable={false}
                className="h-full w-full object-contain"
              />
            </div>
          ))}
        </div>

        {/* Discount Pill */}
        {discountBadge && (
          <span className="pointer-events-none absolute left-2.5 top-2.5 rounded-md bg-ink px-2 py-0.5 text-xs font-semibold tracking-wide text-white shadow-xs">
            {discountBadge}
          </span>
        )}

        {/* Desktop Prev / Next Arrows */}
        {images.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous photo"
              onClick={() =>
                goTo((active - 1 + images.length) % images.length)
              }
              className="absolute left-2.5 top-1/2 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-ink opacity-0 shadow-sm transition hover:bg-sand group-hover:opacity-100 lg:flex"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15.75 19.5 8.25 12l7.5-7.5"
                />
              </svg>
            </button>
            <button
              type="button"
              aria-label="Next photo"
              onClick={() => goTo((active + 1) % images.length)}
              className="absolute right-2.5 top-1/2 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-ink opacity-0 shadow-sm transition hover:bg-sand group-hover:opacity-100 lg:flex"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m8.25 4.5 7.5 7.5-7.5 7.5"
                />
              </svg>
            </button>
          </>
        )}

        {/* Counter Pill */}
        {images.length > 1 && (
          <p className="pointer-events-none absolute bottom-2.5 right-2.5 rounded-full bg-ink/80 px-2 py-0.5 text-[11px] font-medium tabular-nums text-white backdrop-blur-xs">
            {active + 1} / {images.length}
          </p>
        )}
      </div>

      {/* Compact Horizontal Thumbnails */}
      {images.length > 1 && (
        <ul className="mt-2.5 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {images.map((src, i) => (
            <li key={src + i} className="w-12 shrink-0">
              <button
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Show photo ${i + 1}`}
                aria-current={i === active}
                className={`block aspect-square w-full overflow-hidden rounded-lg bg-white p-1 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  i === active
                    ? "ring-2 ring-ink opacity-100"
                    : "opacity-60 hover:opacity-100"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-contain"
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
