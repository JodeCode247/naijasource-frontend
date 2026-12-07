
import Link from "next/link";

import { SITE_NAME, SITE_TAGLINE } from "@/constants/site";
import { CATEGORIES } from "@/constants/categories";

const COLUMNS = [
  {
    title: "Shop",
    links: [
      { label: "All products", href: "/products" },
      ...CATEGORIES.slice(0, 4).map((category) => ({
        label: category.label,
        href: `/products/category/${category.slug}`,
      })),
    ],
  },
  {
    title: "Help",
    links: [
      { label: "Track an order", href: "/tracking" },
      { label: "Support", href: "/support" },
      { label: "Wholesale sourcing", href: "/wholesale" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Log in", href: "/login" },
      { label: "Create an account", href: "/register" },
      { label: "Sell with us", href: "/business/register" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="mt-8 bg-[#252B33] pb-20 text-white md:pb-0">

      {/* Main footer */}
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-8 gap-y-10 px-4 py-12 sm:px-6 md:grid-cols-[1.5fr_repeat(3,1fr)] md:gap-10 md:py-16">

        {/* Brand */}
        <div className="col-span-2 md:col-span-1">
          <Link
            href="/"
            aria-label={`${SITE_NAME} home`}
            className="inline-flex items-center text-xl font-bold tracking-tight text-white"
          >
            {SITE_NAME}
            <span className="text-[#F28C28]">.</span>
          </Link>

          <p className="mt-3 max-w-xs text-sm leading-6 text-gray-300">
            {SITE_TAGLINE}.
          </p>

        </div>

        {/* Navigation columns */}
        {COLUMNS.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h2 className="text-sm font-semibold text-white">
              {column.title}
            </h2>

            <div className="mt-2 h-0.5 w-7 rounded-full bg-[#F28C28]" />

            <ul className="mt-5 space-y-3 text-sm text-gray-300">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="transition-colors duration-200 hover:text-[#F28C28]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      {/* Copyright */}
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-gray-400 sm:px-6 md:flex-row md:items-center md:justify-between">
          <p>
            © {new Date().getFullYear()} {SITE_NAME}. All rights reserved.
          </p>

          <p>
            Built for easier shopping from China to Nigeria.
          </p>
        </div>
      </div>

    </footer>
  );
}
