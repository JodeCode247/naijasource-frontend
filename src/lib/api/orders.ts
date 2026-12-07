import { request } from "./client";
import { ENDPOINTS } from "./endpoints";
import type {
  GetOrdersParams,
  PaginatedOrders,
  CreateOrderPayload,
  UpdateOrderStatusPayload,
  Order,
} from "@/types/order";

/** The backend works out the user from the session cookie. Never send a user_id. */
export function getOrders(params: GetOrdersParams = {}) {
  return request<PaginatedOrders>(ENDPOINTS.orders.list, { query: { ...params } });
}

export function getOrderById(id: string) {
  return request<Order>(ENDPOINTS.orders.byId(id));
}

export function createOrder(data: CreateOrderPayload) {
  return request<Order>(ENDPOINTS.orders.checkout, { method: "POST", body: data });
}

/** Only keep if customers are allowed to cancel/delete their own orders. */
export function deleteOrder(id: string) {
  return request<Order>(ENDPOINTS.orders.byId(id), { method: "DELETE", body: {} });
}

/** Admin only. */
export function updateOrderStatus(id: string, data: UpdateOrderStatusPayload) {
  return request<Order>(ENDPOINTS.orders.adminStatus(id), { method: "PATCH", body: data });
}
