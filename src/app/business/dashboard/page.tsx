import Link from "next/link";
import type { Metadata } from "next";

import { getAuthPayload } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Business dashboard" };

export default async function BusinessDashboardPage() {
  const user = await getAuthPayload();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-semibold tracking-tight">
        {user?.first_name ? `Welcome, ${user.first_name}` : "Dashboard"}
      </h1>
      <p className="mt-2 text-muted">Manage the products you sell on the store.</p>

      <div className="mt-8 border-t border-line pt-6">
        <Link
          href="/business/products/new"
          className="inline-flex h-12 items-center rounded-md bg-ink px-6 text-sm font-semibold text-white transition hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
        >
          Add a product
        </Link>
      </div>
    </div>
  );
}
