"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";

export type HomeFilterCategory = {
  slug: string;
  name: string;
  count: number;
};

/**
 * DB-driven category chips + search. Counts come from live catalog queries.
 */
export function HomeFilters({ categories }: { categories: HomeFilterCategory[] }) {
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
    <section className="home-filters motion-fade-up" aria-labelledby="home-filters-heading">
      <div className="section-heading">
        <div>
          <p className="type-meta">Filters</p>
          <h2 id="home-filters-heading" className="type-section" style={{ margin: "8px 0 0" }}>
            Categories
          </h2>
        </div>
        <Link href="/trending" className="nav-link">
          Trending →
        </Link>
      </div>

      <form onSubmit={onSubmit} className="home-search-form" role="search">
        <label className="sr-only" htmlFor="home-filter-q">
          Search titles
        </label>
        <input
          id="home-filter-q"
          className="input home-search-input"
          name="q"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search titles"
          autoComplete="off"
        />
        <Button type="submit">Search</Button>
      </form>

      {categories.length > 0 ? (
        <div className="filter-chip-row" role="group" aria-label="Catalog categories">
          {categories.map((c) =>
            c.count > 0 ? (
              <Link key={c.slug} href={`/category/${c.slug}`} className="filter-chip">
                {c.name}
                <span className="type-meta" style={{ textTransform: "none", letterSpacing: 0 }}>
                  {c.count}
                </span>
              </Link>
            ) : (
              <span key={c.slug} className="filter-chip is-disabled" aria-disabled="true">
                {c.name}
                <span className="type-meta" style={{ textTransform: "none", letterSpacing: 0 }}>
                  0
                </span>
              </span>
            ),
          )}
        </div>
      ) : (
        <p className="type-body" style={{ margin: 0, color: "var(--text-muted)" }}>
          Categories load when the catalog database is available.
        </p>
      )}
    </section>
  );
}
