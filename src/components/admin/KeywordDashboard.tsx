"use client";

import Link from "next/link";
import { FormEvent, useMemo, useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/Button";

export type KeywordRow = {
  id: string;
  slug: string;
  label: string;
  countryCode: string;
  searchVolume: number | null;
  difficulty: number | null;
  competition: number | null;
  cpc: number | null;
  reviewStatus: string;
  isDuplicate: boolean;
  prohibitedHit: boolean;
  prohibitedReason: string | null;
  source: string;
  metricsMode: string;
  notes: string | null;
  videos: { video: { slug: string; title: string } }[];
  duplicateOf: { slug: string; label: string } | null;
  _count: { videos: number; duplicates: number };
};

const COUNTRIES = [
  { code: "us", label: "United States" },
  { code: "gb", label: "United Kingdom" },
  { code: "ca", label: "Canada" },
  { code: "au", label: "Australia" },
  { code: "de", label: "Germany" },
];

export function KeywordDashboard({
  mode,
  modeMessage,
  keywords,
  videoOptions,
}: {
  mode: "live" | "demo";
  modeMessage: string;
  keywords: KeywordRow[];
  videoOptions: { slug: string; title: string }[];
}) {
  const router = useRouter();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const [csvText, setCsvText] = useState(
    "label,country\neditorial adult video,us\nstudio adult film,us\nindependent adult creators,us\n",
  );
  const [selected, setSelected] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  const selectedSet = useMemo(() => new Set(selected), [selected]);

  function pushFilters(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const next = new URLSearchParams();
    for (const key of [
      "q",
      "country",
      "status",
      "minVolume",
      "maxVolume",
      "minDifficulty",
      "maxDifficulty",
      "minCompetition",
      "maxCompetition",
      "sort",
      "dir",
    ]) {
      const v = String(fd.get(key) || "").trim();
      if (v) next.set(key, v);
    }
    if (fd.get("duplicatesOnly") === "on") next.set("duplicatesOnly", "1");
    if (fd.get("prohibitedOnly") === "on") next.set("prohibitedOnly", "1");
    startTransition(() => {
      router.push(`/admin/keywords?${next.toString()}`);
    });
  }

  async function api(body: Record<string, unknown>) {
    setBusy(true);
    setMessage("");
    try {
      const res = await fetch("/api/admin/keywords", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Request failed");
      setMessage(data.message || "Done.");
      router.refresh();
      return data;
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Request failed");
      return null;
    } finally {
      setBusy(false);
    }
  }

  async function createKeyword(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    await api({
      action: "create",
      label: fd.get("label"),
      countryCode: fd.get("countryCode"),
      enrich: true,
    });
    e.currentTarget.reset();
  }

  return (
    <div className="kw-dash">
      <div className={`kw-mode-banner ${mode === "live" ? "is-live" : "is-demo"}`}>
        <strong>{mode === "live" ? "Semrush live mode" : "Semrush demo mode"}</strong>
        <span>{modeMessage}</span>
      </div>

      <div className="kw-panels">
        <form className="kw-panel" onSubmit={pushFilters}>
          <h2 className="type-section" style={{ margin: "0 0 12px" }}>
            Filters
          </h2>
          <div className="kw-filter-grid">
            <div className="field">
              <label htmlFor="q">Search</label>
              <input id="q" name="q" className="input" defaultValue={params.get("q") ?? ""} />
            </div>
            <div className="field">
              <label htmlFor="country">Country</label>
              <select id="country" name="country" className="select" defaultValue={params.get("country") ?? ""}>
                <option value="">All</option>
                {COUNTRIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="status">Status</label>
              <select id="status" name="status" className="select" defaultValue={params.get("status") ?? "ALL"}>
                <option value="ALL">All</option>
                <option value="PENDING">Pending</option>
                <option value="APPROVED">Approved</option>
                <option value="REJECTED">Rejected</option>
                <option value="PROHIBITED">Prohibited</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="minVolume">Min volume</label>
              <input id="minVolume" name="minVolume" className="input" defaultValue={params.get("minVolume") ?? ""} />
            </div>
            <div className="field">
              <label htmlFor="maxVolume">Max volume</label>
              <input id="maxVolume" name="maxVolume" className="input" defaultValue={params.get("maxVolume") ?? ""} />
            </div>
            <div className="field">
              <label htmlFor="minDifficulty">Min difficulty</label>
              <input
                id="minDifficulty"
                name="minDifficulty"
                className="input"
                defaultValue={params.get("minDifficulty") ?? ""}
              />
            </div>
            <div className="field">
              <label htmlFor="maxDifficulty">Max difficulty</label>
              <input
                id="maxDifficulty"
                name="maxDifficulty"
                className="input"
                defaultValue={params.get("maxDifficulty") ?? ""}
              />
            </div>
            <div className="field">
              <label htmlFor="minCompetition">Min competition</label>
              <input
                id="minCompetition"
                name="minCompetition"
                className="input"
                defaultValue={params.get("minCompetition") ?? ""}
              />
            </div>
            <div className="field">
              <label htmlFor="maxCompetition">Max competition</label>
              <input
                id="maxCompetition"
                name="maxCompetition"
                className="input"
                defaultValue={params.get("maxCompetition") ?? ""}
              />
            </div>
            <div className="field">
              <label htmlFor="sort">Sort</label>
              <select id="sort" name="sort" className="select" defaultValue={params.get("sort") ?? "volume"}>
                <option value="volume">Volume</option>
                <option value="difficulty">Difficulty</option>
                <option value="competition">Competition</option>
                <option value="label">Label</option>
                <option value="updated">Updated</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="dir">Direction</label>
              <select id="dir" name="dir" className="select" defaultValue={params.get("dir") ?? "desc"}>
                <option value="desc">Desc</option>
                <option value="asc">Asc</option>
              </select>
            </div>
          </div>
          <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginTop: 12 }}>
            <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <input type="checkbox" name="duplicatesOnly" defaultChecked={params.get("duplicatesOnly") === "1"} />
              Duplicates only
            </label>
            <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <input type="checkbox" name="prohibitedOnly" defaultChecked={params.get("prohibitedOnly") === "1"} />
              Prohibited only
            </label>
          </div>
          <div style={{ marginTop: 14 }}>
            <Button type="submit" disabled={pending}>
              {pending ? "Applying..." : "Apply filters"}
            </Button>
          </div>
        </form>

        <div className="kw-panel">
          <h2 className="type-section" style={{ margin: "0 0 12px" }}>
            Add / import
          </h2>
          <form onSubmit={createKeyword} style={{ display: "grid", gap: 10, marginBottom: 16 }}>
            <div className="field">
              <label htmlFor="label">Keyword</label>
              <input id="label" name="label" className="input" required placeholder="editorial adult video" />
            </div>
            <div className="field">
              <label htmlFor="countryCode">Country</label>
              <select id="countryCode" name="countryCode" className="select" defaultValue="us">
                {COUNTRIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <Button type="submit" disabled={busy}>
              Add keyword
            </Button>
          </form>

          <div className="field">
            <label htmlFor="csv">CSV import</label>
            <textarea id="csv" className="textarea" value={csvText} onChange={(e) => setCsvText(e.target.value)} />
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 }}>
            <Button type="button" disabled={busy} onClick={() => api({ action: "import", csv: csvText, enrich: true })}>
              Import CSV
            </Button>
            <Button type="button" variant="ghost" disabled={busy} onClick={() => api({ action: "detect-duplicates" })}>
              Detect duplicates
            </Button>
            <a className="btn btn-ghost pressable" href={`/api/admin/keywords?${params.toString()}&format=csv`}>
              Export CSV
            </a>
          </div>
        </div>
      </div>

      <div className="kw-toolbar">
        <div className="type-meta" style={{ textTransform: "none", letterSpacing: 0 }}>
          {keywords.length} rows
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Button
            type="button"
            variant="ghost"
            disabled={busy || !selected.length}
            onClick={() => api({ action: "enrich", ids: selected })}
          >
            Enrich selected
          </Button>
          <Button type="button" variant="ghost" onClick={() => setSelected(keywords.map((k) => k.id))}>
            Select all
          </Button>
          <Button type="button" variant="ghost" onClick={() => setSelected([])}>
            Clear selection
          </Button>
        </div>
      </div>

      {message ? (
        <p className="type-body" role="status" style={{ margin: "0 0 12px" }}>
          {message}
        </p>
      ) : null}

      <div className="kw-table-wrap">
        <table className="table kw-table">
          <thead>
            <tr>
              <th></th>
              <th>Keyword</th>
              <th>Country</th>
              <th>Volume</th>
              <th>Diff</th>
              <th>Comp</th>
              <th>CPC</th>
              <th>Status</th>
              <th>Metrics</th>
              <th>Links</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {keywords.map((kw) => (
              <tr key={kw.id} className={kw.prohibitedHit ? "is-prohibited" : kw.isDuplicate ? "is-dupe" : ""}>
                <td>
                  <input
                    type="checkbox"
                    checked={selectedSet.has(kw.id)}
                    onChange={(e) => {
                      setSelected((prev) =>
                        e.target.checked ? [...prev, kw.id] : prev.filter((id) => id !== kw.id),
                      );
                    }}
                    aria-label={`Select ${kw.label}`}
                  />
                </td>
                <td>
                  <div style={{ fontWeight: 560 }}>{kw.label}</div>
                  <div className="type-meta" style={{ textTransform: "none", letterSpacing: 0 }}>
                    {kw.slug}
                    {kw.isDuplicate ? ` · duplicate of ${kw.duplicateOf?.label ?? "canonical"}` : ""}
                    {kw.prohibitedHit ? ` · ${kw.prohibitedReason}` : ""}
                  </div>
                </td>
                <td>{kw.countryCode.toUpperCase()}</td>
                <td>{kw.searchVolume ?? "-"}</td>
                <td>{kw.difficulty ?? "-"}</td>
                <td>{kw.competition ?? "-"}</td>
                <td>{kw.cpc ?? "-"}</td>
                <td>
                  <span className={`kw-status kw-status-${kw.reviewStatus.toLowerCase()}`}>{kw.reviewStatus}</span>
                </td>
                <td>{kw.metricsMode}</td>
                <td>
                  {kw.videos.length ? (
                    <div style={{ display: "grid", gap: 4 }}>
                      {kw.videos.map((v) => (
                        <Link key={v.video.slug} href={`/video/${v.video.slug}`} className="nav-link">
                          {v.video.title}
                        </Link>
                      ))}
                    </div>
                  ) : (
                    "-"
                  )}
                </td>
                <td>
                  <div className="kw-actions">
                    <button
                      type="button"
                      className="grid-ctrl pressable"
                      disabled={busy || kw.prohibitedHit}
                      onClick={() => api({ action: "patch", id: kw.id, reviewStatus: "APPROVED" })}
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      className="grid-ctrl pressable"
                      disabled={busy}
                      onClick={() => api({ action: "patch", id: kw.id, reviewStatus: "REJECTED" })}
                    >
                      Reject
                    </button>
                    <button
                      type="button"
                      className="grid-ctrl pressable"
                      disabled={busy}
                      onClick={() => api({ action: "patch", id: kw.id, enrich: true })}
                    >
                      Enrich
                    </button>
                    <button
                      type="button"
                      className="grid-ctrl pressable"
                      disabled={busy || kw.reviewStatus !== "APPROVED" || kw.prohibitedHit || kw.isDuplicate}
                      title="Create an unpublished draft requiring independent rights and moderation review"
                      onClick={async () => {
                        const result = await api({ action: "create-draft", id: kw.id });
                        if (result?.draft?.id) {
                          router.push("/admin/video/" + encodeURIComponent(result.draft.id) + "/edit");
                        }
                      }}
                    >
                      Create / edit draft
                    </button>
                    <label className="kw-link-label">
                      Link video
                      <select
                        className="select"
                        defaultValue=""
                        disabled={busy || kw.prohibitedHit}
                        onChange={(e) => {
                          const slug = e.target.value;
                          if (!slug) return;
                          api({ action: "patch", id: kw.id, videoSlug: slug });
                          e.target.value = "";
                        }}
                      >
                        <option value="">Select</option>
                        {videoOptions.map((v) => (
                          <option key={v.slug} value={v.slug}>
                            {v.title}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                </td>
              </tr>
            ))}
            {!keywords.length ? (
              <tr>
                <td colSpan={11}>No keywords match these filters.</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
