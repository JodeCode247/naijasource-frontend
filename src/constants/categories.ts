// "slug" must match the `slug` column of the product_categories table on the backend.
// It is sent to the API as ?category=<slug> and used in /products/category/<slug>.
export const CATEGORIES = [
  { label: "Phones", slug: "phone" },
  { label: "Gadgets", slug: "gadget" },
  { label: "Furniture", slug: "furniture" },
  { label: "Electronics", slug: "electronics" },
  { label: "Fashion", slug: "fashion" },
  { label: "Clothes", slug: "clothes" },
] as const;

export type CategorySlug = (typeof CATEGORIES)[number]["slug"];

export function getCategory(slug: string) {
  return CATEGORIES.find((c) => c.slug === slug);
}
