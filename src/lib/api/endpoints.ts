/**
 * Every backend URL lives here. If the backend renames a route,
 * this is the only file you change.
 *
 * FastAPI is strict about trailing slashes: "/products/" and "/products"
 * are different routes (the wrong one answers with a 307 redirect).
 */
export const ENDPOINTS = {
  auth: {
    userRegister: "/users/register",
    userLogin: "/users/login/",
    userLogout: "/users/logout/",
    userProfile: "/users/auth/profile",
    businessRegister: "/business/auth/register",
    businessLogin: "/business/auth/login",
    businessProfile: "/business/auth/profile",
  },
  users: {
    list: "/users/",
    byId: (id: string) => `/users/${id}/`,
  },
  products: {
    list: "/products/",
    byIdOrSlug: (idOrSlug: string) => `/products/${encodeURIComponent(idOrSlug)}/`,
  },
  cart: {
    me: "/cart/me",
    add: "/cart/item/add/",
    increase: (itemId: string) => `/cart/item/increase/${itemId}`,
    decrease: (itemId: string) => `/cart/item/decrease/${itemId}`,
    remove: (itemId: string) => `/cart/item/delete/${itemId}`,
    clear: "/cart/item/clear/",
  },
  // checkout: {
  //   create: "/checkout/",
  // },
  orders: {
    list: "/orders/",
    checkout: "/orders/checkout/",
    buyNow: "/orders/buy-now/",
    byId: (id: string) => `/orders/${id}/`,
    adminStatus: (id: string) => `/admin/orders/${id}/status/`,
  },
} as const;
