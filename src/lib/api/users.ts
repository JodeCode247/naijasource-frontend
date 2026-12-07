import { request } from "./client";
import { ENDPOINTS } from "./endpoints";
import type { User, UpdateUserPayload } from "@/types/user";

export function getUsers() {
  return request<User[]>(ENDPOINTS.users.list);
}

export function getUserById(id: string) {
  return request<User>(ENDPOINTS.users.byId(id));
}

export function updateUser(id: string, data: UpdateUserPayload) {
  return request<User>(ENDPOINTS.users.byId(id), { method: "PUT", body: data });
}

export function deleteUser(id: string) {
  return request<void>(ENDPOINTS.users.byId(id), { method: "DELETE", body: {} });
}
