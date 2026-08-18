"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type StaticPageData = {
  id: string;
  slug: string;
  title: string;
  body: string;
};

export function StaticPageForm({ page }: { page?: StaticPageData }) {
  const router = useRouter();
  const [slug, setSlug] = useState(page?.slug ?? "");
  const [title, setTitle] = useState(page?.title ?? "");
  const [body, setBody] = useState(page?.body ?? "");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const url = page ? `/api/admin/static-pages/${page.id}` : "/api/admin/static-pages";
    const method = page ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug, title, body }),
    });

    setLoading(false);
    if (!res.ok) {
      const data = await res.json();
      setError(typeof data.error === "string" ? data.error : "Could not save page");
      return;
    }
    router.push("/admin/content");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-4">
      <div>
        <label className="block text-sm text-muted mb-1">Slug</label>
        <input
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          required
          placeholder="about, contact, terms, privacy, returns"
          className="w-full border border-line rounded px-3 py-2"
        />
      </div>
      <div>
        <label className="block text-sm text-muted mb-1">Title</label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          className="w-full border border-line rounded px-3 py-2"
        />
      </div>
      <div>
        <label className="block text-sm text-muted mb-1">Body</label>
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          required
          rows={14}
          className="w-full border border-line rounded px-3 py-2 font-mono text-sm"
        />
      </div>
      {error && <p className="text-sale text-sm">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="bg-blue text-white rounded px-4 py-2 font-semibold disabled:opacity-50"
      >
        {loading ? "Saving…" : "Save"}
      </button>
    </form>
  );
}
