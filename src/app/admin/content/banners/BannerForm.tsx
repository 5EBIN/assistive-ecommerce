"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type BannerRegion = "HERO" | "SECONDARY" | "PROMO";

type Banner = {
  id: string;
  title: string;
  imageUrl: string;
  linkUrl: string | null;
  region: BannerRegion;
  sortOrder: number;
  active: boolean;
};

const REGION_OPTIONS: { value: BannerRegion; label: string; dim: string }[] = [
  { value: "HERO", label: "Hero (top carousel)", dim: "Recommended 1920 × 600 px" },
  { value: "SECONDARY", label: "Secondary strip (below hero)", dim: "Recommended 1920 × 400 px" },
  { value: "PROMO", label: "Promo grid", dim: "Recommended 800 × 400 px" },
];

export function BannerForm({ banner }: { banner?: Banner }) {
  const router = useRouter();
  const [title, setTitle] = useState(banner?.title ?? "");
  const [linkUrl, setLinkUrl] = useState(banner?.linkUrl ?? "");
  const [region, setRegion] = useState<BannerRegion>(banner?.region ?? "HERO");
  const [sortOrder, setSortOrder] = useState(banner?.sortOrder?.toString() ?? "0");
  const [active, setActive] = useState(banner?.active ?? true);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(banner?.imageUrl ?? null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const dim = REGION_OPTIONS.find((r) => r.value === region)?.dim ?? "";

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] ?? null;
    setFile(f);
    setPreview(f ? URL.createObjectURL(f) : banner?.imageUrl ?? null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!banner && !file) {
      setError("Banner image is required");
      return;
    }

    setLoading(true);
    setError(null);

    const url = banner ? `/api/admin/banners/${banner.id}` : "/api/admin/banners";
    const method = banner ? "PATCH" : "POST";

    const formData = new FormData();
    formData.set("title", title);
    if (linkUrl) formData.set("linkUrl", linkUrl);
    formData.set("region", region);
    formData.set("sortOrder", sortOrder || "0");
    formData.set("active", String(active));
    if (file) formData.set("file", file);

    const res = await fetch(url, { method, body: formData });

    setLoading(false);
    if (!res.ok) {
      const data = await res.json();
      setError(typeof data.error === "string" ? data.error : "Could not save banner");
      return;
    }
    router.push("/admin/content");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-md space-y-4">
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
        <label className="block text-sm text-muted mb-1">Banner image</label>
        <label className="flex flex-col items-center justify-center gap-1 border-2 border-dashed border-line rounded-lg py-6 cursor-pointer text-center hover:border-blue hover:bg-blue-tint">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="" className="h-24 object-cover rounded mb-1" />
          ) : (
            <span className="text-2xl text-blue">＋</span>
          )}
          <span className="text-sm font-medium">{file ? file.name : "Upload banner"}</span>
          <span className="text-xs text-muted">{dim} · JPG/PNG/WebP · max 5MB</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>
      </div>
      <div>
        <label className="block text-sm text-muted mb-1">Link URL (optional)</label>
        <input
          value={linkUrl}
          onChange={(e) => setLinkUrl(e.target.value)}
          placeholder="/category/laptops"
          className="w-full border border-line rounded px-3 py-2"
        />
      </div>
      <div>
        <label className="block text-sm text-muted mb-1">Zone</label>
        <select
          value={region}
          onChange={(e) => setRegion(e.target.value as BannerRegion)}
          className="w-full border border-line rounded px-3 py-2"
        >
          {REGION_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-sm text-muted mb-1">Sort order</label>
        <input
          type="number"
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
          className="w-full border border-line rounded px-3 py-2"
        />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />
        Active
      </label>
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
