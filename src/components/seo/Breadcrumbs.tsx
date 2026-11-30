import Link from "next/link";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd } from "@/lib/seo";

export function Breadcrumbs({
  items,
}: {
  items: { name: string; path: string }[];
}) {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd(items)} />
      <nav aria-label="Breadcrumb" className="type-meta" style={{ marginBottom: 20 }}>
        <ol
          style={{
            listStyle: "none",
            display: "flex",
            flexWrap: "wrap",
            gap: 8,
            padding: 0,
            margin: 0,
            textTransform: "none",
            letterSpacing: "0",
            fontSize: "0.8125rem",
          }}
        >
          {items.map((item, i) => {
            const last = i === items.length - 1;
            return (
              <li key={item.path} style={{ display: "flex", gap: 8, alignItems: "center" }}>
                {last ? (
                  <span aria-current="page" style={{ color: "var(--text)" }}>
                    {item.name}
                  </span>
                ) : (
                  <Link href={item.path} className="nav-link" style={{ borderBottom: "none" }}>
                    {item.name}
                  </Link>
                )}
                {!last ? <span aria-hidden="true" style={{ color: "var(--border)" }}>/</span> : null}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
