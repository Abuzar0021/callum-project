"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";

/** Sticky search-first bar. Desktop nav lives in the rail — avoid duplicating it here. */
export function TopBrowseBar() {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const [q, setQ] = useState("");

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const next = new URLSearchParams();
    if (q.trim()) next.set("q", q.trim());
    const qs = next.toString();
    router.push(qs ? `/search?${qs}` : "/search");
  }

  return (
    <div className="top-browse-bar">
      <form onSubmit={onSubmit} className="top-browse-search" role="search">
        <label className="sr-only" htmlFor="top-browse-q">
          Search titles
        </label>
        <input
          id="top-browse-q"
          className="input"
          name="q"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search videos"
          autoComplete="off"
        />
        <Button type="submit" className="top-browse-search-btn">
          Search
        </Button>
      </form>
      <nav className="top-browse-tabs top-browse-tabs--mobile" aria-label="Quick links">
        <Link
          href="/categories"
          className={`top-browse-tab${
            pathname === "/categories" || pathname.startsWith("/category/") ? " is-current" : ""
          }`}
        >
          Categories
        </Link>
        <Link
          href="/trending"
          className={`top-browse-tab${pathname.startsWith("/trending") ? " is-current" : ""}`}
        >
          Trending
        </Link>
        <Link
          href="/watch"
          className={`top-browse-tab${pathname.startsWith("/watch") ? " is-current" : ""}`}
        >
          Watch 4
        </Link>
      </nav>
    </div>
  );
}
