/** What the UI uses. Built from ApiProduct by toProduct() in lib/api/products.ts */
export interface Product {
  id: string;
  slug: string;
  title: string;
  /** Cover photo, or null when the product has none */
  image: string | null;
  images: string[];
  price: number;
  oldPrice?: number;
  rating: number;
  reviews: number;
  description?: string;
  category?: string;
  /** Used to load related products and to build category links */
  categorySlug?: string;
  inStock: boolean;
  related: Product[];
}

/** What FastAPI returns. Rename fields here if the backend changes. */
export interface ApiProduct {
  id: string;
  slug?: string;
  title: string;
  images?: string[];
  price: string | number; // Decimal fields arrive as strings
  old_price?: string | number | null;
  rating?: string | number | null;
  reviews_count?: number | null;
  description?: string | null;
  category?: string | { name: string; slug?: string } | null;
  stock?: number | null;
  in_stock?: boolean | null;
  related_products?: ApiProduct[] | null;
}

/** @deprecated use Product */
export type ProductType = Product;