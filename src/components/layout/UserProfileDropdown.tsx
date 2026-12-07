"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

export interface SessionUser {
  id?: string;
  first_name: string;
  last_name: string;
  email?: string;
  image?: string | null;
  account_type?: "user" | "business";
}

interface Props {
  user: SessionUser | null;
  onLogout: () => void;
  loggingOut?: boolean;
}

export default function UserProfileDropdown({ user, onLogout, loggingOut = false }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onPointer(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  if (!user) return null;

  const isBusiness = user.account_type === "business";
  const initials = [user.first_name?.[0], user.last_name?.[0]].filter(Boolean).join("").toUpperCase();

  const items = isBusiness
    ? [
        { label: "Dashboard", href: "/business/dashboard" },
        { label: "Add a product", href: "/business/products/new" },
      ]
    : [
        { label: "My profile", href: "/profile" },
        { label: "My orders", href: "/orders" },
      ];

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Account menu"
        onClick={() => setOpen((o) => !o)}
        className="flex h-10 items-center gap-2 rounded-md px-1.5 hover:bg-sand"
      >
        {user.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={user.image} alt="" className="h-8 w-8 rounded-full object-cover" />
        ) : (
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ink text-xs font-semibold text-white">
            {initials || "U"}
          </span>
        )}
        <span className="hidden max-w-[110px] truncate text-sm font-semibold lg:block">{user.first_name}</span>
      </button>

      {open && (
        <div role="menu" className="absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-md border border-line bg-white shadow-sm">
          <div className="border-b border-line px-4 py-3">
            <p className="truncate text-sm font-semibold">
              {user.first_name} {user.last_name}
            </p>
            {user.email && <p className="truncate text-xs text-muted">{user.email}</p>}
          </div>

          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              role="menuitem"
              onClick={() => setOpen(false)}
              className="block px-4 py-2.5 text-sm hover:bg-paper"
            >
              {item.label}
            </Link>
          ))}

          <button
            type="button"
            role="menuitem"
            disabled={loggingOut}
            onClick={() => {
              setOpen(false);
              onLogout();
            }}
            className="block w-full border-t border-line px-4 py-2.5 text-left text-sm hover:bg-paper disabled:opacity-60"
          >
            {loggingOut ? "Logging out…" : "Log out"}
          </button>
        </div>
      )}
    </div>
  );
}
