"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/", label: "Home" },
  { href: "/trending", label: "Trending" },
  { href: "/watch", label: "4-view" },
  { href: "/search", label: "Search" },
  { href: "/category/editorial", label: "Browse" },
];

export function MobileBottomNav() {
  const pathname = usePathname() || "/";

  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile primary">
      {items.map((item) => {
        const current =
          item.href === "/"
            ? pathname === "/"
            : pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={current ? "page" : undefined}
            className={current ? "is-active" : undefined}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
