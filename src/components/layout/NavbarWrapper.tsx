import Navbar from "./Navbar";
import { getAuthPayload } from "@/lib/auth/session";

export default async function NavbarWrapper() {
  const authPayload = await getAuthPayload();
  return <Navbar payload={authPayload} />;
}
