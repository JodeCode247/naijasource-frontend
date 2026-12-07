"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  IconArrowLeft,
  IconCheck,
  IconLoader2,
  IconPhotoPlus,
  IconX,
} from "@tabler/icons-react";

import {
  ACCEPTED_TYPES,
  MAX_IMAGES,
  MAX_IMAGE_MB,
  useCreateProduct,
} from "@/hooks/useCreateProduct"; // all the form logic lives here
import { CATEGORIES } from "@/constants/categories";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B00] focus-visible:ring-offset-2";

const inputBase =
  "w-full rounded-xl border bg-white px-3 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/25";

const inputClass = (hasError: boolean) =>
  `${inputBase} ${
    hasError ? "border-red-400 focus:border-red-500" : "border-gray-200 focus:border-[#FF6B00]"
  }`;

export default function NewProductPage() {
  const {
    values,
    errors,
    images,
    imageNotice,
    submitting,
    submitError,
    created,
    focusRequest,
    setField,
    addFiles,
    removeImage,
    makeCover,
    submit,
    reset,
  } = useCreateProduct();

  // only used to highlight the drop area while a file is dragged over it
  const [dragging, setDragging] = useState(false);

  // move the cursor to the first field with a problem after a failed submit
  useEffect(() => {
    if (focusRequest) document.getElementById(focusRequest.field)?.focus();
  }, [focusRequest]);

  const atLimit = images.length >= MAX_IMAGES;

  /* ---------- success ---------- */

  if (created) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#f6f5f3] px-4">
        <div className="max-w-md text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <IconCheck size={28} aria-hidden />
          </div>

          <h1 className="mt-5 text-2xl font-semibold text-gray-900">Product created</h1>
          <p className="mt-2 text-sm text-gray-600">
            <span className="font-medium text-gray-900">{created.title}</span> is now in your
            store.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {created.slug && (
              <Link
                href={`/products/${created.slug}`}
                className={`rounded-xl bg-[#111111] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#FF6B00] ${focusRing}`}
              >
                View product
              </Link>
            )}
            <button
              type="button"
              onClick={reset}
              className={`rounded-xl border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-800 transition hover:border-gray-400 ${focusRing}`}
            >
              Add another product
            </button>
          </div>
        </div>
      </main>
    );
  }

  /* ---------- form ---------- */

  return (
    <main className="min-h-screen bg-[#f6f5f3] px-4 py-8 pb-24 sm:px-6 lg:py-12">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/business/dashboard"
          className={`inline-flex items-center gap-1.5 rounded text-sm text-gray-600 transition hover:text-[#C94F00] ${focusRing}`}
        >
          <IconArrowLeft size={16} aria-hidden />
          Back to dashboard
        </Link>

        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-gray-900">
          Add a product
        </h1>
        <p className="mt-1 text-sm text-gray-600">
          Add photos and details. Customers will see this in the marketplace.
        </p>

        <form onSubmit={submit} noValidate className="mt-8 space-y-6">
          {/* ===== PHOTOS ===== */}
          <section
            aria-labelledby="photos-heading"
            className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6"
          >
            <div className="flex items-baseline justify-between gap-3">
              <h2 id="photos-heading" className="text-lg font-semibold text-gray-900">
                Photos
              </h2>
              <p className="text-sm tabular-nums text-gray-500">
                {images.length} of {MAX_IMAGES}
              </p>
            </div>
            <p className="mt-1 text-sm text-gray-600">
              The first photo is the cover. JPG, PNG or WebP, up to {MAX_IMAGE_MB} MB each.
            </p>

            <label
              htmlFor="images"
              onDragOver={(e) => {
                e.preventDefault();
                if (!atLimit) setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                if (!atLimit) addFiles(e.dataTransfer.files);
              }}
              className={`mt-4 flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-6 py-10 text-center transition focus-within:ring-2 focus-within:ring-[#FF6B00] focus-within:ring-offset-2 ${
                atLimit
                  ? "cursor-not-allowed border-gray-200 bg-gray-50 text-gray-400"
                  : dragging
                    ? "cursor-pointer border-[#FF6B00] bg-orange-50"
                    : errors.images
                      ? "cursor-pointer border-red-400 bg-white hover:border-red-500"
                      : "cursor-pointer border-gray-300 bg-white hover:border-gray-400"
              }`}
            >
              <IconPhotoPlus size={28} aria-hidden className="text-gray-500" />
              <span className="text-sm font-medium text-gray-900">
                {atLimit ? "You've added the maximum number of photos" : "Choose photos or drag them here"}
              </span>
              <input
                id="images"
                type="file"
                multiple
                accept={ACCEPTED_TYPES.join(",")}
                disabled={atLimit}
                aria-invalid={Boolean(errors.images)}
                aria-describedby={errors.images ? "images-error" : undefined}
                onChange={(e) => {
                  addFiles(e.target.files);
                  e.target.value = ""; // lets the same photo be chosen again later
                }}
                className="sr-only"
              />
            </label>

            {errors.images && (
              <p id="images-error" role="alert" className="mt-2 text-sm text-red-600">
                {errors.images}
              </p>
            )}
            {imageNotice && (
              <p role="status" className="mt-2 text-sm text-amber-700">
                {imageNotice}
              </p>
            )}

            {images.length > 0 && (
              <ul className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4">
                {images.map((img, index) => (
                  <li
                    key={img.id}
                    className="relative aspect-square overflow-hidden rounded-xl border border-gray-200 bg-gray-100"
                  >
                    <img
                      src={img.preview}
                      alt={`Photo ${index + 1}: ${img.file.name}`}
                      className="h-full w-full object-cover"
                    />

                    {index === 0 && (
                      <span className="absolute left-2 top-2 rounded-full bg-[#111111] px-2 py-0.5 text-xs font-medium text-white">
                        Cover
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => removeImage(img.id)}
                      aria-label={`Remove photo ${index + 1}`}
                      className={`absolute right-1.5 top-1.5 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white transition hover:bg-red-600 ${focusRing}`}
                    >
                      <IconX size={16} aria-hidden />
                    </button>

                    {index > 0 && (
                      <button
                        type="button"
                        onClick={() => makeCover(img.id)}
                        className="absolute inset-x-0 bottom-0 bg-black/60 py-1.5 text-xs font-medium text-white transition hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white"
                      >
                        Make cover
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* ===== DETAILS ===== */}
          <section
            aria-labelledby="details-heading"
            className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6"
          >
            <h2 id="details-heading" className="text-lg font-semibold text-gray-900">
              Details
            </h2>

            <div className="mt-5 space-y-5">
              {/* title */}
              <div>
                <label htmlFor="title" className="mb-1.5 block text-sm font-medium text-gray-800">
                  Title
                </label>
                <input
                  id="title"
                  type="text"
                  value={values.title}
                  maxLength={255}
                  onChange={(e) => setField("title", e.target.value)}
                  placeholder="e.g. Wireless earbuds with charging case"
                  aria-invalid={Boolean(errors.title)}
                  aria-describedby={errors.title ? "title-error" : undefined}
                  className={`${inputClass(Boolean(errors.title))} h-11`}
                />
                {errors.title && (
                  <p id="title-error" role="alert" className="mt-1.5 text-sm text-red-600">
                    {errors.title}
                  </p>
                )}
              </div>

              {/* category */}
              <div>
                <label
                  htmlFor="category"
                  className="mb-1.5 block text-sm font-medium text-gray-800"
                >
                  Category
                </label>
                <select
                  id="category"
                  value={values.category}
                  onChange={(e) => setField("category", e.target.value)}
                  aria-invalid={Boolean(errors.category)}
                  aria-describedby={errors.category ? "category-error" : undefined}
                  className={`${inputClass(Boolean(errors.category))} h-11`}
                >
                  <option value="">Choose a category</option>
                  {CATEGORIES.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.label}
                    </option>
                  ))}
                </select>
                {errors.category && (
                  <p id="category-error" role="alert" className="mt-1.5 text-sm text-red-600">
                    {errors.category}
                  </p>
                )}
              </div>

              {/* price + quantity */}
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="price"
                    className="mb-1.5 block text-sm font-medium text-gray-800"
                  >
                    Price
                  </label>
                  <div className="relative">
                    <span
                      aria-hidden
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-500"
                    >
                      ₦
                    </span>
                    <input
                      id="price"
                      type="text"
                      inputMode="decimal"
                      value={values.price}
                      onChange={(e) => setField("price", e.target.value)}
                      placeholder="25000"
                      aria-invalid={Boolean(errors.price)}
                      aria-describedby={errors.price ? "price-error" : undefined}
                      className={`${inputClass(Boolean(errors.price))} h-11 pl-8`}
                    />
                  </div>
                  {errors.price && (
                    <p id="price-error" role="alert" className="mt-1.5 text-sm text-red-600">
                      {errors.price}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="quantity"
                    className="mb-1.5 block text-sm font-medium text-gray-800"
                  >
                    Quantity in stock
                  </label>
                  <input
                    id="quantity"
                    type="text"
                    inputMode="numeric"
                    value={values.quantity}
                    onChange={(e) => setField("quantity", e.target.value)}
                    aria-invalid={Boolean(errors.quantity)}
                    aria-describedby={errors.quantity ? "quantity-error" : undefined}
                    className={`${inputClass(Boolean(errors.quantity))} h-11`}
                  />
                  {errors.quantity && (
                    <p id="quantity-error" role="alert" className="mt-1.5 text-sm text-red-600">
                      {errors.quantity}
                    </p>
                  )}
                </div>
              </div>

              {/* description */}
              <div>
                <label
                  htmlFor="description"
                  className="mb-1.5 block text-sm font-medium text-gray-800"
                >
                  Description <span className="font-normal text-gray-500">(optional)</span>
                </label>
                <textarea
                  id="description"
                  rows={5}
                  value={values.description}
                  onChange={(e) => setField("description", e.target.value)}
                  placeholder="What is it, what is it made of, what is included in the box?"
                  className={`${inputClass(false)} py-3`}
                />
              </div>
            </div>
          </section>

          {/* ===== ERROR + ACTIONS ===== */}
          {submitError && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              {submitError}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={submitting}
              className={`inline-flex min-w-40 items-center justify-center gap-2 rounded-xl bg-[#111111] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#FF6B00] disabled:cursor-not-allowed disabled:opacity-60 ${focusRing}`}
            >
              {submitting ? (
                <>
                  <IconLoader2 size={16} aria-hidden className="animate-spin" />
                  Uploading…
                </>
              ) : (
                "Publish product"
              )}
            </button>

            <Link
              href="/business/dashboard"
              className={`rounded-xl px-5 py-3.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-200 ${focusRing}`}
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </main>
  );
}