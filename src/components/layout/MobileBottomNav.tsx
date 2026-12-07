"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { IconHome, IconLayoutGrid, IconShoppingCart, IconUser } from "@tabler/icons-react";

import { getUserProfile } from "@/lib/api/auth";

export default function MobileBottomNav() {
  const pathname = usePathname();
  const [signedIn, setSignedIn] = useState<boolean | null>(null);

  useEffect(() => {
    getUserProfile()
      .then(() => setSignedIn(true))
      .catch(() => setSignedIn(false));
  }, []);

  const items = [
    { label: "Home", href: "/", Icon: IconHome },
    { label: "Shop", href: "/products", Icon: IconLayoutGrid },
    { label: "Cart", href: "/cart", Icon: IconShoppingCart },
    signedIn
      ? { label: "Account", href: "/profile", Icon: IconUser }
      : { label: "Log in", href: "/login", Icon: IconUser },
  ];

  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper md:hidden">
      <ul className="mx-auto grid max-w-md grid-cols-4">
        {items.map(({ label, href, Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <li key={label}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium ${
                  active ? "text-accent" : "text-muted"
                }`}
              >
                <Icon size={22} stroke={1.7} aria-hidden />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
