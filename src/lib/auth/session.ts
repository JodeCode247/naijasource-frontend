import { cookies } from "next/headers";
import type { SessionUser } from "@/components/layout/UserProfileDropdown";

/**
 * Reads the visitor's name from the access_token cookie so the navbar can
 * render on the server. This only DECODES the token for display; it does not
 * prove who the visitor is. Real checks happen on the API and in middleware.
 */
export async function getAuthPayload(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;
  if (!token) return null;

  try {
    const payload = token.split(".")[1];
    if (!payload) return null;

    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(Buffer.from(base64, "base64").toString("utf-8")) as SessionUser;
  } catch {
    return null;
  }
}
