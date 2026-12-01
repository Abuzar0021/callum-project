"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandLockup } from "@/components/layout/BrandMark";
import { provisionalBrand } from "@/lib/brand";

type RailItem = {
  href: string;
  label: string;
  match: (p: string) => boolean;
  icon: "home" | "search" | "grid" | "trend" | "watch";
};

const discoverLinks: RailItem[] = [
  { href: "/", label: "Home", match: (p) => p === "/", icon: "home" },
  { href: "/search", label: "Search", match: (p) => p.startsWith("/search"), icon: "search" },
];

const browseLinks: RailItem[] = [
  {
    href: "/category/editorial",
    label: "Categories",
    match: (p) => p.startsWith("/category"),
    icon: "grid",
  },
  { href: "/trending", label: "Trending", match: (p) => p.startsWith("/trending"), icon: "trend" },
];

const watchLinks: RailItem[] = [
  { href: "/watch", label: "Watch 4", match: (p) => p.startsWith("/watch"), icon: "watch" },
];

function RailIcon({ name }: { name: RailItem["icon"] }) {
  const common = {
    width: 16,
    height: 16,
    viewBox: "0 0 16 16",
    fill: "none",
    "aria-hidden": true as const,
    focusable: false as const,
  };
  switch (name) {
    case "home":
      return (
        <svg {...common}>
          <path d="M2.5 7.2 8 2.5l5.5 4.7V13a1 1 0 0 1-1 1H3.5a1 1 0 0 1-1-1V7.2Z" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      );
    case "search":
      return (
        <svg {...common}>
          <circle cx="7" cy="7" r="4.2" stroke="currentColor" strokeWidth="1.4" />
          <path d="m10.2 10.2 3 3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case "grid":
      return (
        <svg {...common}>
          <rect x="2.5" y="2.5" width="4.5" height="4.5" stroke="currentColor" strokeWidth="1.4" />
          <rect x="9" y="2.5" width="4.5" height="4.5" stroke="currentColor" strokeWidth="1.4" />
          <rect x="2.5" y="9" width="4.5" height="4.5" stroke="currentColor" strokeWidth="1.4" />
          <rect x="9" y="9" width="4.5" height="4.5" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      );
    case "trend":
      return (
        <svg {...common}>
          <path d="M2.5 11.5 6 7l2.5 2.5L13.5 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M10 4h3.5V7.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case "watch":
      return (
        <svg {...common}>
          <rect x="2.5" y="3.5" width="5" height="4" stroke="currentColor" strokeWidth="1.4" />
          <rect x="8.5" y="3.5" width="5" height="4" stroke="currentColor" strokeWidth="1.4" />
          <rect x="2.5" y="8.5" width="5" height="4" stroke="currentColor" strokeWidth="1.4" />
          <rect x="8.5" y="8.5" width="5" height="4" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      );
  }
}

function RailGroup({ title, links, pathname }: { title: string; links: RailItem[]; pathname: string }) {
  return (
    <div className="discovery-rail-group">
      <p className="discovery-rail-group-title type-meta">{title}</p>
      <nav className="discovery-rail-nav" aria-label={title}>
        {links.map((link) => {
          const current = link.match(pathname);
          return (
            <Link
              key={link.href + link.label}
              href={link.href}
              className={`discovery-rail-link${current ? " is-current" : ""}`}
              aria-current={current ? "page" : undefined}
            >
              <RailIcon name={link.icon} />
              <span>{link.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

export function DiscoveryRail() {
  const pathname = usePathname() || "/";

  return (
    <aside className="discovery-rail" aria-label="Primary">
      <Link
        href="/"
        className="discovery-rail-brand pressable"
        aria-label={`${provisionalBrand.workingName} home`}
      >
        <BrandLockup height={24} />
        <span className="preview-chip">Preview</span>
      </Link>

      <form className="discovery-rail-search" action="/search" method="get" role="search">
        <label className="sr-only" htmlFor="rail-q">
          Search videos
        </label>
        <input
          id="rail-q"
          className="input"
          name="q"
          placeholder="Search"
          autoComplete="off"
        />
      </form>

      <RailGroup title="Discover" links={discoverLinks} pathname={pathname} />
      <RailGroup title="Browse" links={browseLinks} pathname={pathname} />
      <RailGroup title="Watch" links={watchLinks} pathname={pathname} />
    </aside>
  );
}
