"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  IconChevronDown,
  IconSearch,
  IconShoppingCart,
} from "@tabler/icons-react";

import { logoutUser } from "@/lib/api/auth";
import { SITE_NAME } from "@/constants/site";
import { CATEGORIES } from "@/constants/categories";
import UserProfileDropdown, { type SessionUser } from "./UserProfileDropdown";

const LINKS = [
  { label: "All products", href: "/products" },
  { label: "Orders", href: "/orders" },
  { label: "Wholesale", href: "/wholesale" },
  { label: "Track an order", href: "/tracking" },
  { label: "Support", href: "/support" },
];

function SearchBox({
  className = "",
  onSubmit,
}: {
  className?: string;
  onSubmit: (q: string) => void;
}) {
  const [query, setQuery] = useState("");
  const searchId = useId();

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const q = query.trim();
    if (q) onSubmit(q);
  }

  return (
    <form onSubmit={handleSubmit} role="search" className={className}>
      <label htmlFor={searchId} className="sr-only">
        Search products
      </label>

      <div className="flex h-11 w-full overflow-hidden rounded-md border border-line bg-white focus-within:border-ink">
        <input
          id={searchId}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search products"
          className="min-w-0 flex-1 bg-transparent px-4 text-base text-ink outline-none placeholder:text-muted"
        />

        <button
          type="submit"
          aria-label="Search"
          className="flex w-12 items-center justify-center bg-ink text-white transition hover:bg-accent"
        >
          <IconSearch size={20} stroke={2} aria-hidden />
        </button>
      </div>
    </form>
  );
}

function CategoryDropdown() {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function onClickOutside(event: MouseEvent) {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", onClickOutside);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex items-center gap-1.5 text-base font-semibold text-ink transition hover:text-accent"
      >
        <span>Category</span>

        <IconChevronDown
          size={17}
          stroke={2.25}
          aria-hidden
          className={`transition-transform duration-150 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Categories"
          className="absolute left-0 top-full z-50 mt-2 w-60 rounded-md border border-line bg-white py-2 shadow-lg"
        >
          {CATEGORIES.map((category) => (
            <Link
              key={category.slug}
              role="menuitem"
              href={`/products/category/${category.slug}`}
              onClick={() => setOpen(false)}
              className="block px-4 py-2.5 text-base font-medium text-ink transition hover:bg-sand hover:text-accent"
            >
              {category.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Navbar({
  payload,
}: {
  payload: SessionUser | null;
}) {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  function goSearch(query: string) {
    router.push(`/search?query=${encodeURIComponent(query)}`);
  }

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);

    const loginUrl =
      payload?.account_type === "business"
        ? "/business/login"
        : "/login";

    try {
      await logoutUser();
      router.replace(loginUrl);
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper">
      {/* Main navigation */}
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-5 px-4 sm:px-6">
        <Link
          href="/"
          className="shrink-0 text-2xl font-bold tracking-tight text-ink"
        >
          {SITE_NAME}
          <span className="text-accent">.</span>
        </Link>

        <SearchBox
          onSubmit={goSearch}
          className="mx-auto hidden w-full max-w-xl md:block"
        />

        <nav
          aria-label="Account"
          className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3"
        >
          <Link
            href="/cart"
            aria-label="Cart"
            className="flex h-11 w-11 items-center justify-center rounded-md text-ink transition hover:bg-sand"
          >
            <IconShoppingCart size={24} stroke={1.7} aria-hidden />
          </Link>

          {payload ? (
            <UserProfileDropdown
              user={payload}
              onLogout={handleLogout}
              loggingOut={loggingOut}
            />
          ) : (
            <>
              <Link
                href="/login"
                className="hidden h-11 items-center rounded-md px-4 text-base font-semibold text-ink transition hover:bg-sand sm:flex"
              >
                Log in
              </Link>

              <Link
                href="/register"
                className="flex h-11 items-center rounded-md bg-ink px-5 text-base font-semibold text-white transition hover:bg-accent"
              >
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>

      {/* Desktop navigation */}
      <div className="hidden border-t border-line md:block">
        <nav
          aria-label="Sections"
          className="mx-auto flex h-12 max-w-7xl items-center gap-7 px-6"
        >
          <CategoryDropdown />

          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-base font-semibold text-ink transition hover:text-accent"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>

      {/* Mobile search */}
      <div className="border-t border-line px-4 py-2.5 md:hidden">
        <SearchBox onSubmit={goSearch} />
      </div>
    </header>
  );
}