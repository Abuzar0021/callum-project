"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";

const tabs = [
  { href: "/search", label: "Search" },
  { href: "/category/editorial", label: "Categories" },
  { href: "/trending", label: "Trending" },
  { href: "/trending", label: "New", id: "new" },
  { href: "/watch", label: "Watch 4" },
];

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
      <nav className="top-browse-tabs" aria-label="Browse tabs">
        {tabs.map((tab) => {
          const key = tab.id ?? tab.href;
          const current =
            tab.label === "New"
              ? pathname.startsWith("/trending")
              : tab.href === "/search"
                ? pathname.startsWith("/search")
                : tab.href === "/watch"
                  ? pathname.startsWith("/watch")
                  : pathname.startsWith("/category");
          return (
            <Link
              key={key}
              href={tab.href}
              className={`top-browse-tab${current ? " is-current" : ""}`}
              aria-current={current ? "page" : undefined}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
