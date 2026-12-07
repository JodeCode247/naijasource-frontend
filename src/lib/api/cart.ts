import { request,ApiError } from "./client";
import { ENDPOINTS } from "./endpoints";
import type { Cart, AddCartProps } from "@/types/cart";

export async function getCart(): Promise<Cart | null> {
  try {
    return await request<Cart>(ENDPOINTS.cart.me);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export function addToCart(data: AddCartProps) {
  return request<Cart>(ENDPOINTS.cart.add, { method: "POST", body: data });
}

export function increaseCartItem(cartItemId: string) {
  return request<Cart>(ENDPOINTS.cart.increase(cartItemId), { method: "PUT" });
}

export function decreaseCartItem(cartItemId: string) {
  return request<Cart>(ENDPOINTS.cart.decrease(cartItemId), { method: "PUT" });
}

export function removeFromCart(cartItemId: string) {
  return request<Cart>(ENDPOINTS.cart.remove(cartItemId), { method: "DELETE" });
}

export function clearCart() {
  return request<Cart>(ENDPOINTS.cart.clear, { method: "DELETE", body: {} });
}
