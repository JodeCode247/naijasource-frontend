import { API_URL } from "@/lib/config";

/* ------------------------------------------------------------------ *
 * The one place that talks to fetch().
 * Nothing else in the app should call fetch() on the backend directly;
 * add a named function in lib/api/<area>.ts instead.
 * ------------------------------------------------------------------ */

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export interface RequestOptions {
  method?: HttpMethod;
  /** Plain objects are sent as JSON. FormData is sent as multipart. */
  body?: object;
  /** Query string values. undefined / null / "" are skipped. */
  query?: Record<string, string | number | boolean | null | undefined>;
  /** Forward a cookie header (server code and middleware only). */
  cookie?: string;
  cache?: RequestCache;
  signal?: AbortSignal;
}

function buildUrl(path: string, query?: RequestOptions["query"]) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, String(value));
    }
  }
  const qs = params.toString();
  if (!qs) return `${API_URL}${path}`;
  return `${API_URL}${path}${path.includes("?") ? "&" : "?"}${qs}`;
}

/** Turns FastAPI's error body (string or validation array) into one readable line. */
function readErrorMessage(body: unknown, fallback: string): string {
  const detail =
    (body as { detail?: unknown; message?: unknown } | null)?.detail ??
    (body as { message?: unknown } | null)?.message;

  if (typeof detail === "string") return detail;

  if (Array.isArray(detail)) {
    const text = detail
      .map((d: { loc?: unknown[]; msg?: string }) => {
        const field = Array.isArray(d.loc) ? String(d.loc.at(-1) ?? "") : "";
        return field && d.msg ? `${field}: ${d.msg}` : (d.msg ?? "");
      })
      .filter(Boolean)
      .join(". ");
    if (text) return text;
  }
  return fallback;
}

/** Same as request(), but also returns the response headers (e.g. X-Total-Count). */
export async function requestWithHeaders<T>(
  path: string,
  options: RequestOptions = {},
): Promise<{ data: T; headers: Headers }> {
  if (!API_URL) {
    throw new ApiError("The API address is not configured (NEXT_PUBLIC_API_URL).", 0);
  }

  const { method = "GET", body, query, cookie, cache, signal } = options;
  const isForm = typeof FormData !== "undefined" && body instanceof FormData;

  const headers: Record<string, string> = {};
  if (body && !isForm) headers["Content-Type"] = "application/json";
  if (cookie) headers.cookie = cookie;

  let response: Response;
  try {
    response = await fetch(buildUrl(path, query), {
      method,
      headers,
      credentials: "include",
      cache,
      signal,
      body: body ? (isForm ? (body as FormData) : JSON.stringify(body)) : undefined,
    });
  } catch (error) {
    if ((error as Error)?.name === "AbortError") throw error;
    throw new ApiError("We couldn't reach the server. Check your connection and try again.", 0);
  }

  if (!response.ok) {
    const errorBody = await response.json().catch(() => null);
    throw new ApiError(
      readErrorMessage(errorBody, "Request failed. Please try again."),
      response.status,
    );
  }

  if (response.status === 204) return { data: undefined as T, headers: response.headers };
  return { data: (await response.json()) as T, headers: response.headers };
}

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { data } = await requestWithHeaders<T>(path, options);
  return data;
}
