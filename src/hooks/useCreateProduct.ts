"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

import { createProduct } from "@/lib/api/products";
import { ApiError } from "@/lib/api/client";

/* ---------- limits (shown on the page too) ---------- */

export const MAX_IMAGES = 8;
export const MAX_IMAGE_MB = 5;
export const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

/* ---------- types ---------- */

export interface ImageItem {
  id: number;
  file: File;
  preview: string; // temporary browser URL used to show the thumbnail
}

export interface FormValues {
  title: string;
  category: string;
  price: string;
  quantity: string;
  description: string;
}

export type FieldName = keyof FormValues | "images";
export type FormErrors = Partial<Record<FieldName, string>>;

// What the page needs from the API's ProductResponse
export type { CreatedProduct } from "@/lib/api/products";
import type { CreatedProduct } from "@/lib/api/products";

const EMPTY_VALUES: FormValues = {
  title: "",
  category: "",
  price: "",
  quantity: "1",
  description: "",
};

// The order the fields appear on the page (used to focus the first problem)
const FIELD_ORDER: FieldName[] = ["images", "title", "category", "price", "quantity", "description"];

/* ---------- validation ---------- */

function validate(values: FormValues, imageCount: number): FormErrors {
  const errors: FormErrors = {};

  const title = values.title.trim();
  if (!title) errors.title = "Enter a product title.";
  else if (title.length > 255) errors.title = "The title must be 255 characters or fewer.";

  if (!values.category) errors.category = "Choose a category.";

  const price = values.price.trim();
  if (!price) {
    errors.price = "Enter a price.";
  } else if (!/^\d+(\.\d{1,2})?$/.test(price)) {
    errors.price = "Enter a valid price, for example 25000 or 25000.50.";
  } else if (Number(price) <= 0) {
    errors.price = "The price must be more than 0.";
  } else if (Number(price) > 9999999999.99) {
    errors.price = "That price is too large.";
  }

  const quantity = values.quantity.trim();
  if (!/^\d+$/.test(quantity) || Number(quantity) > 2147483647) {
    errors.quantity = "Enter a whole number, 0 or more.";
  }

  if (imageCount === 0) errors.images = "Add at least one photo.";

  return errors;
}

/* ---------- reading API errors ---------- */



/* ---------- the hook ---------- */

export function useCreateProduct() {
  const [values, setValues] = useState<FormValues>(EMPTY_VALUES);
  const [errors, setErrors] = useState<FormErrors>({});
  const [images, setImages] = useState<ImageItem[]>([]);
  const [imageNotice, setImageNotice] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [created, setCreated] = useState<CreatedProduct | null>(null);

  // Tells the page which field to focus after a failed submit
  const [focusRequest, setFocusRequest] = useState<{ field: FieldName; tick: number } | null>(null);

  const nextId = useRef(1);

  // Free the thumbnail URLs when the page closes
  const imagesRef = useRef<ImageItem[]>([]);
  imagesRef.current = images;
  useEffect(() => {
    return () => imagesRef.current.forEach((img) => URL.revokeObjectURL(img.preview));
  }, []);

  /* ----- fields ----- */

  function setField(name: keyof FormValues, value: string) {
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => (prev[name] ? { ...prev, [name]: undefined } : prev));
  }

  /* ----- images ----- */

  function addFiles(list: FileList | File[] | null) {
    if (!list) return;
    const incoming = Array.from(list);
    const problems: string[] = [];
    const accepted: ImageItem[] = [];

    for (const file of incoming) {
      if (!ACCEPTED_TYPES.includes(file.type)) {
        problems.push(`${file.name} isn't a JPG, PNG or WebP image.`);
      } else if (file.size > MAX_IMAGE_MB * 1024 * 1024) {
        problems.push(`${file.name} is larger than ${MAX_IMAGE_MB} MB.`);
      } else if (
        images.some(
          (i) =>
            i.file.name === file.name &&
            i.file.size === file.size &&
            i.file.lastModified === file.lastModified,
        )
      ) {
        // same photo picked twice: skip quietly
      } else {
        accepted.push({ id: nextId.current++, file, preview: URL.createObjectURL(file) });
      }
    }

    const room = MAX_IMAGES - images.length;
    const kept = accepted.slice(0, Math.max(room, 0));
    accepted.slice(kept.length).forEach((i) => URL.revokeObjectURL(i.preview));
    if (accepted.length > kept.length) {
      problems.push(`You can add up to ${MAX_IMAGES} photos.`);
    }

    if (kept.length > 0) {
      setImages((prev) => [...prev, ...kept]);
      setErrors((prev) => (prev.images ? { ...prev, images: undefined } : prev));
    }
    setImageNotice(problems.length ? problems.join(" ") : null);
  }

  function removeImage(id: number) {
    setImages((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target) URL.revokeObjectURL(target.preview);
      return prev.filter((i) => i.id !== id);
    });
    setImageNotice(null);
  }

  // The first photo is the cover, so "make cover" moves one to the front
  function makeCover(id: number) {
    setImages((prev) => {
      const target = prev.find((i) => i.id === id);
      return target ? [target, ...prev.filter((i) => i.id !== id)] : prev;
    });
  }

  /* ----- submit ----- */

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (submitting) return;

    setSubmitError(null);

    const found = validate(values, images.length);
    setErrors(found);

    const firstProblem = FIELD_ORDER.find((field) => found[field]);
    if (firstProblem) {
      setFocusRequest((prev) => ({ field: firstProblem, tick: (prev?.tick ?? 0) + 1 }));
      return;
    }


    setSubmitting(true);
    try {
      const product = await createProduct(
        {
          title: values.title.trim(),
          description: values.description.trim() || null,
          price: values.price.trim(), // sent as text so no decimals get rounded
          category: values.category,
          quantity: Number(values.quantity),
        },
        images.map((img) => img.file), // order = cover first
      );

      setCreated(product);
    } catch (err) {
      console.error("Failed to create product:", err);
      if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
        setSubmitError("Your session has expired or you don't have permission. Please sign in with a business account.");
      } else if (err instanceof ApiError && err.status === 413) {
        setSubmitError("The photos are too large. Remove one or choose smaller images.");
      } else {
        setSubmitError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  /* ----- start over ----- */

  function reset() {
    images.forEach((img) => URL.revokeObjectURL(img.preview));
    setImages([]);
    setValues(EMPTY_VALUES);
    setErrors({});
    setImageNotice(null);
    setSubmitError(null);
    setCreated(null);
  }

  return {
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
  };
}