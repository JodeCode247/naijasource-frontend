import Link from "next/link";
import { IconArrowLeft, IconLock } from "@tabler/icons-react";

export default function UnauthorizedPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-5">
      <div className="w-full max-w-sm text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-orange-100 text-[#FF6B00]">
          <IconLock size={26} stroke={1.8} />
        </div>

        <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-[#FF6B00]">
          Error 403
        </p>

        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-gray-900">
          Access denied
        </h1>

        <p className="mt-2 text-sm leading-6 text-gray-500">
          You don’t have the clearance needed to view this page. If you think this is a mistake, please reach out to support.
        </p>

        <div className="mt-8 flex flex-col gap-3">
          <Link
            href="/products"
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#FF6B00] px-4 text-sm font-semibold text-white transition hover:bg-[#e85f00]"
          >
            <IconArrowLeft size={16} />
            Back to products
          </Link>

          
        </div>
      </div>
    </main>
  );
}