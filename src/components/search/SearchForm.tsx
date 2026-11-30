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

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const next = new URLSearchParams();
    if (q.trim()) next.set("q", q.trim());
    if (category) next.set("category", category);
    router.push(`/search?${next.toString()}`);
  }

  return (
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
          onChange={(e) => setCategory(e.target.value)}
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
  );
}
