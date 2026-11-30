"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const links = [
  { href: "/", label: "Home" },
  { href: "/trending", label: "Trending" },
  { href: "/search", label: "Search" },
  { href: "/category/editorial", label: "Editorial" },
  { href: "/category/studio", label: "Studio" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 40,
        background: "var(--bg)",
        borderBottom: "1px solid var(--border)",
      }}
    >
      <div
        className="site-header-inner"
        style={{
          maxWidth: "var(--content-max)",
          margin: "0 auto",
          padding: "0 20px",
          height: "var(--header-h)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 24,
        }}
      >
        <Link
          href="/"
          className="pressable"
          style={{
            fontSize: "1.25rem",
            letterSpacing: "-0.04em",
            fontWeight: 600,
          }}
        >
          Callum
        </Link>

        <nav aria-label="Primary" className="site-header-desktop">
          {links.map((link) => {
            const current =
              link.href === "/"
                ? pathname === "/"
                : pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                className="nav-link"
                aria-current={current ? "page" : undefined}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          className="btn btn-ghost site-header-menu"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((v) => !v)}
        >
          Menu
        </button>
      </div>

      {open ? (
        <nav
          id="mobile-nav"
          aria-label="Mobile"
          style={{
            borderTop: "1px solid var(--border)",
            padding: "12px 20px 16px",
            display: "grid",
            gap: 8,
            background: "var(--surface)",
          }}
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="nav-link"
              onClick={() => setOpen(false)}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      ) : null}
    </header>
  );
}
