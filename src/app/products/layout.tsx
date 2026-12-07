import type { ReactNode } from "react";

export default function ProductsLayout({ children }: { children: ReactNode }) {
  return <div className="mx-auto max-w-7xl px-4 pb-28 pt-6 sm:px-6 sm:pb-12 sm:pt-8">{children}</div>;
}