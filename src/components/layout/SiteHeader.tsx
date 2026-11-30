"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BrandLockup } from "@/components/layout/BrandMark";
import { provisionalBrand } from "@/lib/brand";

const links = [
  { href: "/", label: "Home" },
  { href: "/watch", label: "Watch" },
  { href: "/trending", label: "Trending" },
  { href: "/search", label: "Search" },
  { href: "/category/editorial", label: "Editorial" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    firstLinkRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    lastY.current = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - lastY.current;
      if (open) {
        setHidden(false);
      } else if (y < 48) {
        setHidden(false);
      } else if (delta > 8) {
        setHidden(true);
      } else if (delta < -8) {
        setHidden(false);
      }
      lastY.current = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [open]);

  return (
    <header className={`site-header${hidden ? " is-hidden" : ""}`}>
      <div className="site-header-inner">
        <Link href="/" className="site-brand pressable" aria-label={`${provisionalBrand.workingName} home (provisional)`}>
          <span className="site-brand-lockup-desktop">
            <BrandLockup height={26} />
          </span>
          <span className="site-brand-lockup-mobile">
            <BrandLockup height={22} />
          </span>
          <span className="site-brand-tag">Preview</span>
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
          <Link href="/watch" className="btn btn-primary site-header-cta">
            Four view
          </Link>
        </nav>

        <div className="site-header-mobile-actions">
          <Link href="/search" className="btn btn-ghost site-header-menu">
            Search
          </Link>
          <button
            ref={menuBtnRef}
            type="button"
            className="btn btn-ghost site-header-menu"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((v) => !v)}
          >
            Menu
          </button>
        </div>
      </div>

      {open ? (
        <nav
          id="mobile-nav"
          aria-label="Mobile"
          className="site-header-mobile-nav"
        >
          {links.map((link, i) => (
            <Link
              key={link.href}
              ref={i === 0 ? firstLinkRef : undefined}
              href={link.href}
              className="nav-link"
              onClick={() => setOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          <Link href="/watch" className="btn btn-primary" onClick={() => setOpen(false)}>
            Open four view
          </Link>
        </nav>
      ) : null}
    </header>
  );
}
