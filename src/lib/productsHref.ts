type Query = Record<string, string | undefined>;

/**
 * Builds a link that keeps the current filters, applies `changes`,
 * and drops "page" (a new filter always starts at page 1).
 * A change value of null removes that filter.
 */
export function productsHref(basePath: string, query: Query, changes: Record<string, string | null>) {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(query)) {
    if (value && key !== "page" && !(key in changes)) params.set(key, value);
  }
  for (const [key, value] of Object.entries(changes)) {
    if (value) params.set(key, value);
  }

  const qs = params.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}