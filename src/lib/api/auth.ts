import { request } from "./client";
import { API_URL } from "@/lib/config";
import { ENDPOINTS } from "./endpoints";
import type {
  User,
  CreateUserPayload,
  LoginUserPayload,
  LoginResponse,
  BusinessRegisterPayload,
} from "@/types/user";

/* ---------- customers ---------- */

export function registerUser(data: CreateUserPayload) {
  return request<User>(ENDPOINTS.auth.userRegister, { method: "POST", body: data });
}

export function loginUser(data: LoginUserPayload) {
  return request<LoginResponse>(ENDPOINTS.auth.userLogin, { method: "POST", body: data });
}

export function logoutUser() {
  return request<void>(ENDPOINTS.auth.userLogout, { method: "POST", body: {} });
}

export function getUserProfile() {
  return request<User>(ENDPOINTS.auth.userProfile);
}

/* ---------- business accounts ---------- */

export function registerBusiness(data: BusinessRegisterPayload) {
  return request<User>(ENDPOINTS.auth.businessRegister, { method: "POST", body: data });
}

export function loginBusiness(data: LoginUserPayload) {
  return request<LoginResponse>(ENDPOINTS.auth.businessLogin, { method: "POST", body: data });
}

export function getBusinessProfile() {
  return request<User>(ENDPOINTS.auth.businessProfile);
}

/**
 * Used by middleware, which needs the raw Response (status code) and has to
 * forward the visitor's cookie by hand.
 */
export async function fetchSessionStatus(scope: "users" | "business", cookie: string) {
  return fetch(`${API_URL}/${scope}/auth/profile`, {
    method: "GET",
    headers: { cookie },
    cache: "no-store",
  });
}
