"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/Button";

export function SearchForm({
  categories,
}: {
  categories: { slug: string; name: string }[];
}) {
  const router = useRouter();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [category, setCategory] = useState(params.get("category") ?? "");

  function push(nextQ: string, nextCategory: string) {
    const next = new URLSearchParams();
    if (nextQ.trim()) next.set("q", nextQ.trim());
    if (nextCategory) next.set("category", nextCategory);
    const qs = next.toString();
    router.push(qs ? `/search?${qs}` : "/search");
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    push(q, category);
  }

  function selectCategory(slug: string) {
    const next = slug === category ? "" : slug;
    setCategory(next);
    push(q, next);
  }

  return (
    <div className="search-panel">
      <form onSubmit={onSubmit} className="search-form">
        <div className="field">
          <label htmlFor="q">Search</label>
          <input
            id="q"
            className="input"
            name="q"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Title or description"
            autoComplete="off"
          />
        </div>
        <div className="field">
          <label htmlFor="category">Category</label>
          <select
            id="category"
            className="select"
            name="category"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              push(q, e.target.value);
            }}
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div style={{ alignSelf: "end" }}>
          <Button type="submit">Search</Button>
        </div>
      </form>

      <div className="filter-chip-row" role="group" aria-label="Category filters">
        <button
          type="button"
          className={`filter-chip${category === "" ? " is-active" : ""}`}
          aria-pressed={category === ""}
          onClick={() => selectCategory("")}
        >
          All
        </button>
        {categories.map((c) => (
          <button
            key={c.slug}
            type="button"
            className={`filter-chip${category === c.slug ? " is-active" : ""}`}
            aria-pressed={category === c.slug}
            onClick={() => selectCategory(c.slug)}
          >
            {c.name}
          </button>
        ))}
      </div>
    </div>
  );
}
