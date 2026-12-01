"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandLockup } from "@/components/layout/BrandMark";
import { provisionalBrand } from "@/lib/brand";

const railLinks = [
  { href: "/", label: "Home", match: (p: string) => p === "/" },
  { href: "/search", label: "Search", match: (p: string) => p.startsWith("/search") },
  {
    href: "/category/editorial",
    label: "Categories",
    match: (p: string) => p.startsWith("/category"),
  },
  { href: "/trending", label: "Trending", match: (p: string) => p.startsWith("/trending") },
  { href: "/watch", label: "Watch 4", match: (p: string) => p.startsWith("/watch") },
];

export function DiscoveryRail() {
  const pathname = usePathname() || "/";

  return (
    <aside className="discovery-rail" aria-label="Browse">
      <Link href="/" className="discovery-rail-brand pressable" aria-label={`${provisionalBrand.workingName} home`}>
        <BrandLockup height={24} />
        <span className="site-brand-tag">Preview</span>
      </Link>
      <nav className="discovery-rail-nav">
        {railLinks.map((link) => {
          const current = link.match(pathname);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`discovery-rail-link${current ? " is-current" : ""}`}
              aria-current={current ? "page" : undefined}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
      <p className="discovery-rail-note type-meta">
        18+ demo · provisional name
      </p>
    </aside>
  );
}
