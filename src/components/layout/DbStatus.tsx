import { isDatabaseConfigured } from "@/lib/db";

export function DbUnavailableNotice({ detail }: { detail?: string }) {
  if (isDatabaseConfigured()) return null;
  return (
    <div className="db-unavailable" role="status">
      <p className="type-meta" style={{ marginBottom: 8 }}>
        Catalog offline
      </p>
      <p className="type-body" style={{ margin: 0 }}>
        {detail ??
          "DATABASE_URL is not configured for this environment. Browse chrome still renders; catalog, search, watch library, and admin data require a dedicated Postgres database."}
      </p>
    </div>
  );
}

export function CatalogNotice({
  title,
  body,
}: {
  title: string;
  body: string;
}) {
  return (
    <div className="db-unavailable" role="status">
      <p className="type-meta" style={{ marginBottom: 8 }}>
        {title}
      </p>
      <p className="type-body" style={{ margin: 0 }}>
        {body}
      </p>
    </div>
  );
}
