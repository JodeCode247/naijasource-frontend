import type { CategorySlug } from "@/constants/categories";

export interface Brand {
  label: string;
  slug: string; // sent to the API as ?brand=<slug>
  categories: readonly CategorySlug[];
}

export const BRANDS: readonly Brand[] = [
  { label: "Tecno", slug: "tecno", categories: ["phone"] },
  { label: "Infinix", slug: "infinix", categories: ["phone"] },
  { label: "Itel", slug: "itel", categories: ["phone"] },
  { label: "Apple", slug: "apple", categories: ["phone", "gadget"] },
  { label: "Samsung", slug: "samsung", categories: ["phone", "gadget", "electronics"] },
  { label: "Xiaomi", slug: "xiaomi", categories: ["phone", "gadget"] },

  { label: "HP", slug: "hp", categories: ["gadget", "electronics"] },
  { label: "Lenovo", slug: "lenovo", categories: ["gadget", "electronics"] },
  { label: "Anker", slug: "anker", categories: ["gadget"] },
  { label: "JBL", slug: "jbl", categories: ["gadget", "electronics"] },

  { label: "Philips", slug: "philips", categories: ["electronics"] },
  { label: "LG", slug: "lg", categories: ["electronics"] },
  { label: "Hisense", slug: "hisense", categories: ["electronics"] },

  { label: "IKEA", slug: "ikea", categories: ["furniture"] },
  { label: "Ashley", slug: "ashley", categories: ["furniture"] },

  { label: "Nike", slug: "nike", categories: ["fashion", "clothes"] },
  { label: "Adidas", slug: "adidas", categories: ["fashion", "clothes"] },
  { label: "Zara", slug: "zara", categories: ["fashion", "clothes"] },
];

export function getBrand(slug: string) {
  return BRANDS.find((b) => b.slug === slug);
}

/** Brands to show for a category. With no category selected, all brands. */
export function getBrandsForCategory(categorySlug?: string) {
  if (!categorySlug) return BRANDS;
  return BRANDS.filter((b) => b.categories.includes(categorySlug as CategorySlug));
}