import { requestWithHeaders, request } from "./client";
import { ENDPOINTS } from "./endpoints";
import type { Product, ApiProduct } from "@/types/product";
import { CATEGORIES } from "@/constants/categories";
import { mixColumns } from "@/lib/shuffle";

export const PAGE_SIZE = 30;

/* ---------- shape conversion ---------- */

/** Converts the API's ProductResponse into the Product the UI uses. */
export function toProduct(p: ApiProduct): Product {
  const images = p.images?.length ? p.images : [];
  return {
    id: p.id,
    slug: p.slug ?? p.id,
    title: p.title,
    image: images[0] ?? null,
    images,
    price: Number(p.price),
    oldPrice: p.old_price != null ? Number(p.old_price) : undefined,
    rating: Number(p.rating ?? 0),
    reviews: p.reviews_count ?? 0,
    description: p.description ?? undefined,
    category: typeof p.category === "string" ? p.category : p.category?.name,
    categorySlug:
      typeof p.category === "string"
        ? p.category.toLowerCase()
        : (p.category?.slug ?? p.category?.name?.toLowerCase()),
    inStock: p.in_stock ?? (p.stock == null ? true : p.stock > 0),
    related: (p.related_products ?? []).map(toProduct),
  };
}

/* ---------- reading ---------- */

export interface ProductQuery {
  category?: string;
  brand?: string;
  minPrice?: string;
  maxPrice?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface ProductsResult {
  products: Product[];
  total: number;
}

/** Filtered, paginated list. Used by /products, the category pages and search. */
export async function getProducts(query: ProductQuery = {}): Promise<ProductsResult> {
  const limit = query.limit ?? PAGE_SIZE;

  const { data, headers } = await requestWithHeaders<ApiProduct[]>(ENDPOINTS.products.list, {
    cache: "no-store",
    query: {
      category: query.category,
      brand: query.brand,
      min_price: query.minPrice,
      max_price: query.maxPrice,
      query: query.search,
      page: query.page ?? 1,
      limit,
    },
  });

  // The backend sends the full count in X-Total-Count; without it pagination can't work.
  const header = headers.get("X-Total-Count");
  const total = header !== null && Number.isFinite(Number(header)) ? Number(header) : data.length;

  return { products: data.map(toProduct), total };
}

/** Newest products, for the home page. */
export async function getLatestProducts(limit = 8): Promise<Product[]> {
  const { products } = await getProducts({ page: 1, limit });
  return products;
}

/** A few products from one category, for the home page shelves. */
export async function getCategoryPreview(categorySlug: string, limit = 4): Promise<Product[]> {
  const { products } = await getProducts({ category: categorySlug, page: 1, limit });
  return products;
}

/** Other products from the same category, not including the product being viewed. */
export async function getRelatedProducts(
  categorySlug: string,
  excludeId: string,
  limit = 8,
): Promise<Product[]> {
  const { products } = await getProducts({ category: categorySlug, page: 1, limit: limit + 1 });
  return products.filter((p) => p.id !== excludeId).slice(0, limit);
}

/** One product. The route passes the slug; the backend accepts the slug or the id. */
export async function getProduct(idOrSlug: string): Promise<Product> {
  const data = await request<ApiProduct>(ENDPOINTS.products.byIdOrSlug(idOrSlug), {
    cache: "no-store",
  });
  return toProduct(data);
}

/* ---------- business: create / edit ---------- */

export interface CreateProductInput {
  title: string;
  description: string | null;
  price: string; // text, so no decimals get rounded
  category: string;
  quantity: number;
}

export interface CreatedProduct {
  id: string;
  title: string;
  slug?: string;
}

/** Multipart: a "data" field holding the JSON, plus one "files" entry per photo (cover first). */
export function createProduct(data: CreateProductInput, photos: File[]) {
  const form = new FormData();
  form.append("data", JSON.stringify({ ...data, images: [] }));
  photos.forEach((photo) => form.append("files", photo));
  return request<CreatedProduct>(ENDPOINTS.products.list, { method: "POST", body: form });
}

export function updateProduct(id: string, data: Partial<CreateProductInput>) {
  return request<CreatedProduct>(ENDPOINTS.products.byIdOrSlug(id), { method: "PUT", body: data });
}

export function deleteProduct(id: string) {
  return request<void>(ENDPOINTS.products.byIdOrSlug(id), { method: "DELETE", body: {} });
}

/* ---------- the "mixed" product feed ---------- */

/** How many products each category adds to one batch of the mixed feed. */
export const MIX_PER_CATEGORY = 6;

export interface FeedFilters {
  category?: string;
  brand?: string;
  minPrice?: string;
  maxPrice?: string;
  query?: string;
}

export interface FeedBatch {
  products: Product[];
  /** true when another batch is probably available */
  hasMore: boolean;
  /** all matching products (only reliable on the server, see note in ProductFeed) */
  total: number;
}

/**
 * One batch of products taken evenly from every category, in a shuffled order.
 * Batch 2 continues where batch 1 stopped, so nothing repeats.
 */
async function getMixedBatch(filters: FeedFilters, page: number): Promise<FeedBatch> {
  const settled = await Promise.allSettled(
    CATEGORIES.map((category) =>
      getProducts({
        category: category.slug,
        brand: filters.brand,
        minPrice: filters.minPrice,
        maxPrice: filters.maxPrice,
        page,
        limit: MIX_PER_CATEGORY,
      }),
    ),
  );

  const columns: Product[][] = [];
  let total = 0;
  let hasMore = false;

  for (const result of settled) {
    if (result.status !== "fulfilled") continue;
    columns.push(result.value.products);
    total += result.value.total;
    if (result.value.products.length === MIX_PER_CATEGORY) hasMore = true; // a full column means there may be more
  }

  // every category failed: surface the real error instead of showing "no products"
  if (columns.length === 0) {
    const failure = settled.find((r): r is PromiseRejectedResult => r.status === "rejected");
    throw failure?.reason ?? new Error("Could not load products.");
  }

  return { products: mixColumns(columns, page), hasMore, total };
}

/** A normal batch for one category or a search, in the order the API returns. */
async function getPlainBatch(filters: FeedFilters, page: number): Promise<FeedBatch> {
  const { products, total } = await getProducts({
    category: filters.category,
    brand: filters.brand,
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice,
    search: filters.query,
    page,
    limit: PAGE_SIZE,
  });
  return { products, total, hasMore: products.length === PAGE_SIZE };
}

/**
 * The one function the product page and the "See more" button both use.
 * No category and no search: a mix of every category.
 * Otherwise: a plain list.
 */
export async function fetchProductBatch(
  filters: FeedFilters,
  page: number,
): Promise<FeedBatch> {
  if (!filters.category && !filters.query && !filters.brand &&
      !filters.minPrice && !filters.maxPrice) {
    return getMixedBatch(filters, page);
  }

  return getPlainBatch(filters, page);
}