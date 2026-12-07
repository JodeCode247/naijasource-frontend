import { request } from "./client";
import { ENDPOINTS } from "./endpoints";
import type { BuyNowPayload, BuyNowResponse, CheckoutPayload, CheckoutResponse } from "@/types/cart";

export function checkout(data: CheckoutPayload) {
  return request<CheckoutResponse>(ENDPOINTS.orders.checkout, { method: "POST", body: data });
}

/** Pays for one item straight away, without going through the cart. */
export function buyNow(data: BuyNowPayload) {
  return request<BuyNowResponse>(ENDPOINTS.orders.buyNow, { method: "POST", body: data });
}