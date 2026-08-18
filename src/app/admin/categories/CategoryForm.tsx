"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Category = {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  imageUrl: string | null;
  parentId: string | null;
  navOrder: number;
};

export function CategoryForm({
  category,
  categories,
}: {
  category?: Category;
  categories: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [name, setName] = useState(category?.name ?? "");
  const [slug, setSlug] = useState(category?.slug ?? "");
  const [icon, setIcon] = useState(category?.icon ?? "");
  const [imageUrl, setImageUrl] = useState(category?.imageUrl ?? "");
  const [parentId, setParentId] = useState(category?.parentId ?? "");
  const [navOrder, setNavOrder] = useState(category?.navOrder?.toString() ?? "0");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const otherCategories = categories.filter((c) => c.id !== category?.id);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const url = category ? `/api/admin/categories/${category.id}` : "/api/admin/categories";
    const method = category ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        slug,
        icon: icon || null,
        imageUrl: imageUrl || null,
        parentId: parentId || null,
        navOrder: Number(navOrder) || 0,
      }),
    });

    setLoading(false);
    if (!res.ok) {
      const data = await res.json();
      setError(typeof data.error === "string" ? data.error : "Could not save category");
      return;
    }
    router.push("/admin/categories");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-md space-y-4">
      <div>
        <label className="block text-sm text-muted mb-1">Name</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="w-full border border-line rounded px-3 py-2"
        />
      </div>
      <div>
        <label className="block text-sm text-muted mb-1">Slug</label>
        <input
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          required
          className="w-full border border-line rounded px-3 py-2"
        />
      </div>
      <div>
        <label className="block text-sm text-muted mb-1">Icon (emoji, shown in nav)</label>
        <input
          value={icon}
          onChange={(e) => setIcon(e.target.value)}
          placeholder="e.g. 💻"
          maxLength={8}
          className="w-full border border-line rounded px-3 py-2"
        />
      </div>
      <div>
        <label className="block text-sm text-muted mb-1">Image URL (circular thumbnail, overrides icon)</label>
        <input
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          placeholder="https://…"
          className="w-full border border-line rounded px-3 py-2"
        />
      </div>
      <div>
        <label className="block text-sm text-muted mb-1">Parent category</label>
        <select
          value={parentId}
          onChange={(e) => setParentId(e.target.value)}
          className="w-full border border-line rounded px-3 py-2"
        >
          <option value="">None (top level)</option>
          {otherCategories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-sm text-muted mb-1">Nav order</label>
        <input
          type="number"
          value={navOrder}
          onChange={(e) => setNavOrder(e.target.value)}
          className="w-full border border-line rounded px-3 py-2"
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
