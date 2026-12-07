# NaijaSource

Next.js storefront for importing goods from China. Backend: FastAPI (`NEXT_PUBLIC_API_URL` in `.env.local`).

## Structure

```
src/
  app/              routes only (pages stay thin)
  components/
    layout/         Navbar, Footer, MobileBottomNav
    home/           HomeHero, CategoryIndex, ProductShelf, ProcessSteps, WholesaleBand
    product/        ProductCard, ProductGrid, ProductFilters, ProductListing, Pagination, ...
    cart/ checkout/ orders/ tracking/ support/
  lib/
    api/            ALL backend calls (see below)
    auth/session.ts reads the login cookie for the navbar
    format.ts       naira(), percentOff()
  hooks/            useCart, useCreateProduct
  constants/        site.ts, categories.ts
  types/
  mocks/            placeholder data for pages not yet on the API (orders, checkout, tracking)
_archive/           removed code (old vehicle pages, unused components). Safe to delete.
```

## API rules

- `lib/api/client.ts` is the only place that calls `fetch`. It throws `ApiError` (with `.status`).
- `lib/api/endpoints.ts` holds every URL.
- One exported function per request, grouped by area: `auth`, `users`, `products`, `cart`, `checkout`, `orders`.
- Components and pages call those functions. They never call `fetch` themselves.
- Adding an endpoint: add the URL to `endpoints.ts`, add a function in the matching file.
