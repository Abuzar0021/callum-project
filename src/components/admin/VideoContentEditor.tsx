"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import type { VideoContentEdit } from "@/lib/admin-video-edit";

type Props = {
  videoId: string;
  initial: VideoContentEdit;
  categories: { id: string; name: string }[];
  slug: string;
  isDemo: boolean;
  isPublished: boolean;
};

export function VideoContentEditor({
  videoId, initial, categories, slug, isDemo, isPublished,
}: Props) {
  const router = useRouter();
  const [values, setValues] = useState<VideoContentEdit>(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function update(key: keyof VideoContentEdit, value: string) {
    setValues((prev) => ({ ...prev, [key]: value }));
    setSuccess("");
  }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError(""); setSuccess("");
    try {
      const res = await fetch("/api/admin/video/" + encodeURIComponent(videoId), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not save the draft");
      setSuccess(data.message || "Draft saved for review.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save the draft");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="kw-panel" style={{ maxWidth: 860, display: "grid", gap: 16 }}>
      <div>
        <p className="type-meta">Editorial record {isDemo ? " · Demo/unapproved" : ""}</p>
        <p className="type-body">
          Permanent slug: <code>{slug}</code>. Source rights, consent, age verification and
          moderation must be reviewed separately. Editing reopens moderation.
        </p>
        {isPublished ? <p role="alert" className="type-body">
          Published title: unpublish in the publishing queue before editing.
        </p> : null}
      </div>

      <div className="field">
        <label htmlFor="edit-title">Content title</label>
        <input id="edit-title" className="input" required minLength={3} maxLength={160}
          value={values.title} onChange={(e) => update("title", e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="edit-description">Original content description</label>
        <textarea id="edit-description" className="textarea" rows={5} maxLength={5000}
          value={values.description} onChange={(e) => update("description", e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="edit-category">Category</label>
        <select id="edit-category" className="select" value={values.categoryId}
          onChange={(e) => update("categoryId", e.target.value)}>
          <option value="">Uncategorized</option>
          {categories.map((c) => <option value={c.id} key={c.id}>{c.name}</option>)}
        </select>
      </div>
      <div className="field">
        <label htmlFor="edit-seo-title">Search title ({values.seoTitle.length}/70)</label>
        <input id="edit-seo-title" className="input" maxLength={70}
          value={values.seoTitle} onChange={(e) => update("seoTitle", e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="edit-seo-description">
          Search description ({values.seoDescription.length}/170)
        </label>
        <textarea id="edit-seo-description" className="textarea" rows={3} maxLength={170}
          value={values.seoDescription} onChange={(e) => update("seoDescription", e.target.value)} />
      </div>
      <p className="type-meta" style={{ textTransform: "none", letterSpacing: 0 }}>
        Media fields must reference authorized sources. Use HTTPS URLs or safe same-origin paths.
      </p>
      {([
        ["thumbnailUrl", "Thumbnail URL"],
        ["posterUrl", "Poster URL"],
        ["streamUrl", "Playable media URL"],
      ] as const).map(([key, label]) => (
        <div className="field" key={key}>
          <label htmlFor={key}>{label}</label>
          <input id={key} className="input" value={values[key]} maxLength={1100}
            placeholder="/media/approved/example.mp4 or https://..."
            onChange={(e) => update(key, e.target.value)} />
        </div>
      ))}
      <p className="type-meta" style={{ textTransform: "none", letterSpacing: 0 }}>
        Canonical path: /video/{slug}
      </p>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
        <Button type="submit" disabled={busy || isPublished}>
          {busy ? "Saving..." : "Save draft for review"}
        </Button>
        <Link href="/admin/moderation" className="btn btn-ghost pressable">Moderation</Link>
        <Link href="/admin/queue" className="btn btn-ghost pressable">Publishing queue</Link>
      </div>
      {success ? <p role="status" className="type-body">{success}</p> : null}
      {error ? <p role="alert" className="type-body" style={{ color: "var(--danger)" }}>{error}</p> : null}
    </form>
  );
}
