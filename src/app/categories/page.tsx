import Link from "next/link";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { CatalogNotice, DbUnavailableNotice } from "@/components/layout/DbStatus";
import { pageMetadata } from "@/lib/seo";
import { isDatabaseConfigured } from "@/lib/db";
import { listCategoriesResult } from "@/lib/videos";

export const dynamic = "force-dynamic";

const isPreviewEnv = process.env.VERCEL_ENV !== "production";

export const metadata = pageMetadata({
  title: "Categories",
  description:
    "Browse published adult video categories on Callum. Editorial, studio, independent, and archive shelves from the live catalog.",
  path: "/categories",
  noIndex: isPreviewEnv,
});

async function CategoryIndex() {
  if (!isDatabaseConfigured()) {
    return <DbUnavailableNotice />;
  }

  const result = await listCategoriesResult();
  if (result.status === "error") {
    return (
      <CatalogNotice
        title="Categories unavailable"
        body="The database is configured but category queries failed. Check Postgres connectivity and retry."
      />
    );
  }
  if (result.status !== "ok") {
    return <DbUnavailableNotice />;
  }

  const categories = result.data;
  if (!categories.length) {
    return (
      <CatalogNotice
        title="No published categories"
        body="Publish at least one category in admin to populate this index."
      />
    );
  }

  return (
    <ul className="category-index-list">
      {categories.map((c) => (
        <li key={c.id} className="category-index-item">
          <Link href={`/category/${c.slug}`} className="category-index-link pressable">
            <span className="category-index-name type-section">{c.name}</span>
            {c.description ? (
              <span className="category-index-desc type-body">{c.description}</span>
            ) : null}
            <span className="type-meta category-index-count">
              {c._count.videos} {c._count.videos === 1 ? "title" : "titles"}
            </span>
            <span className="category-index-chevron" aria-hidden="true">
              →
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function CategoriesPage() {
  return (
    <div className="discovery-page-body">
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "Categories", path: "/categories" },
        ]}
      />
      <header
        className="motion-fade-up section-heading"
        style={{ marginBottom: 28, maxWidth: 640, alignItems: "start" }}
      >
        <div>
          <p className="type-meta" style={{ marginBottom: 8 }}>
            Browse
          </p>
          <h1 className="type-title" style={{ margin: "0 0 10px" }}>
            Categories
          </h1>
          <p className="type-body" style={{ margin: 0 }}>
            Explore published shelves from the catalog. Open a category to see its titles.
          </p>
        </div>
      </header>
      <Suspense
        fallback={
          <p className="type-meta" style={{ margin: 0 }}>
            Loading categories…
          </p>
        }
      >
        <CategoryIndex />
      </Suspense>
    </div>
  );
}
