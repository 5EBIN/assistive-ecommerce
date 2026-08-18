"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Visibility = "ACTIVE" | "DRAFT" | "OUT_OF_STOCK";

type VariantRow = { id?: string; sku: string; label: string; priceNpr: string; stockQty: string };
type SpecRow = { attributeId: string; value: string };

type ProductInitial = {
  id: string;
  sku: string;
  name: string;
  slug: string;
  description: string | null;
  brandId: string | null;
  categoryId: string;
  basePriceNpr: number;
  mrpNpr: number | null;
  warrantyText: string | null;
  highlights: string[];
  stockQty: number;
  featured: boolean;
  bestseller: boolean;
  isNew: boolean;
  onDeal: boolean;
  dealPriceNpr: number | null;
  dealLabel: string | null;
  dealEndsAt: Date | string | null;
  visibility: Visibility;
  variants: { id: string; sku: string; label: string; priceNpr: number | null; stockQty: number }[];
  specs: SpecRow[];
};

export function ProductForm({
  product,
  brands,
  categories,
  specAttributes,
}: {
  product?: ProductInitial;
  brands: { id: string; name: string }[];
  categories: { id: string; name: string }[];
  specAttributes: { id: string; name: string; group: string }[];
}) {
  const router = useRouter();

  const [sku, setSku] = useState(product?.sku ?? "");
  const [name, setName] = useState(product?.name ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [brandId, setBrandId] = useState(product?.brandId ?? "");
  const [categoryId, setCategoryId] = useState(product?.categoryId ?? "");
  const [basePriceNpr, setBasePriceNpr] = useState(product?.basePriceNpr?.toString() ?? "");
  const [mrpNpr, setMrpNpr] = useState(product?.mrpNpr?.toString() ?? "");
  const [warrantyText, setWarrantyText] = useState(product?.warrantyText ?? "");
  const [highlights, setHighlights] = useState(product?.highlights?.join("\n") ?? "");
  const [stockQty, setStockQty] = useState(product?.stockQty?.toString() ?? "0");
  const [featured, setFeatured] = useState(product?.featured ?? false);
  const [bestseller, setBestseller] = useState(product?.bestseller ?? false);
  const [isNew, setIsNew] = useState(product?.isNew ?? false);
  const [onDeal, setOnDeal] = useState(product?.onDeal ?? false);
  const [dealPriceNpr, setDealPriceNpr] = useState(product?.dealPriceNpr?.toString() ?? "");
  const [dealLabel, setDealLabel] = useState(product?.dealLabel ?? "");
  const [dealEndsAt, setDealEndsAt] = useState(
    product?.dealEndsAt ? new Date(product.dealEndsAt).toISOString().slice(0, 10) : ""
  );
  const [visibility, setVisibility] = useState<Visibility>(product?.visibility ?? "DRAFT");

  const [variants, setVariants] = useState<VariantRow[]>(
    product?.variants.map((v) => ({
      id: v.id,
      sku: v.sku,
      label: v.label,
      priceNpr: v.priceNpr?.toString() ?? "",
      stockQty: v.stockQty.toString(),
    })) ?? []
  );
  const [specs, setSpecs] = useState<SpecRow[]>(product?.specs ?? []);

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function addVariant() {
    setVariants((rows) => [...rows, { sku: "", label: "", priceNpr: "", stockQty: "0" }]);
  }
  function updateVariant(index: number, patch: Partial<VariantRow>) {
    setVariants((rows) => rows.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  }
  function removeVariant(index: number) {
    setVariants((rows) => rows.filter((_, i) => i !== index));
  }

  function addSpec() {
    setSpecs((rows) => [...rows, { attributeId: specAttributes[0]?.id ?? "", value: "" }]);
  }
  function updateSpec(index: number, patch: Partial<SpecRow>) {
    setSpecs((rows) => rows.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  }
  function removeSpec(index: number) {
    setSpecs((rows) => rows.filter((_, i) => i !== index));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const payload = {
      sku,
      name,
      slug,
      description: description || null,
      brandId: brandId || null,
      categoryId,
      basePriceNpr: Number(basePriceNpr),
      mrpNpr: mrpNpr ? Number(mrpNpr) : null,
      warrantyText: warrantyText || null,
      highlights: highlights
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
      stockQty: Number(stockQty) || 0,
      featured,
      bestseller,
      isNew,
      onDeal,
      dealPriceNpr: dealPriceNpr ? Number(dealPriceNpr) : null,
      dealLabel: dealLabel || null,
      dealEndsAt: dealEndsAt || null,
      visibility,
      variants: variants.map((v) => ({
        id: v.id,
        sku: v.sku,
        label: v.label,
        priceNpr: v.priceNpr ? Number(v.priceNpr) : null,
        stockQty: Number(v.stockQty) || 0,
      })),
      specs: specs.filter((s) => s.attributeId && s.value),
    };

    const url = product ? `/api/admin/products/${product.id}` : "/api/admin/products";
    const method = product ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    setLoading(false);
    if (!res.ok) {
      const data = await res.json();
      setError(typeof data.error === "string" ? data.error : "Could not save product");
      return;
    }
    router.push("/admin/products");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl space-y-8">
      <section className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-muted mb-1">SKU</label>
          <input
            value={sku}
            onChange={(e) => setSku(e.target.value)}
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
        <div className="col-span-2">
          <label className="block text-sm text-muted mb-1">Name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full border border-line rounded px-3 py-2"
          />
        </div>
        <div className="col-span-2">
          <label className="block text-sm text-muted mb-1">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="w-full border border-line rounded px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-sm text-muted mb-1">Category</label>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            required
            className="w-full border border-line rounded px-3 py-2"
          >
            <option value="">Select category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm text-muted mb-1">Brand</label>
          <select
            value={brandId}
            onChange={(e) => setBrandId(e.target.value)}
            className="w-full border border-line rounded px-3 py-2"
          >
            <option value="">No brand</option>
            {brands.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm text-muted mb-1">Base price (NPR)</label>
          <input
            type="number"
            value={basePriceNpr}
            onChange={(e) => setBasePriceNpr(e.target.value)}
            required
            min={0}
            className="w-full border border-line rounded px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-sm text-muted mb-1">MRP / strike-through price (NPR)</label>
          <input
            type="number"
            value={mrpNpr}
            onChange={(e) => setMrpNpr(e.target.value)}
            min={0}
            className="w-full border border-line rounded px-3 py-2"
          />
        </div>
        <div className="col-span-2">
          <label className="block text-sm text-muted mb-1">Warranty</label>
          <input
            value={warrantyText}
            onChange={(e) => setWarrantyText(e.target.value)}
            className="w-full border border-line rounded px-3 py-2"
          />
        </div>
        <div className="col-span-2">
          <label className="block text-sm text-muted mb-1">Highlights (one per line)</label>
          <textarea
            value={highlights}
            onChange={(e) => setHighlights(e.target.value)}
            rows={4}
            className="w-full border border-line rounded px-3 py-2"
          />
        </div>
        {variants.length === 0 && (
          <div>
            <label className="block text-sm text-muted mb-1">Stock (single SKU, no variants)</label>
            <input
              type="number"
              value={stockQty}
              onChange={(e) => setStockQty(e.target.value)}
              min={0}
              className="w-full border border-line rounded px-3 py-2"
            />
          </div>
        )}
        <div>
          <label className="block text-sm text-muted mb-1">Visibility</label>
          <select
            value={visibility}
            onChange={(e) => setVisibility(e.target.value as Visibility)}
            className="w-full border border-line rounded px-3 py-2"
          >
            <option value="DRAFT">Draft</option>
            <option value="ACTIVE">Active</option>
            <option value="OUT_OF_STOCK">Out of stock</option>
          </select>
        </div>
        <div className="flex items-center gap-4 pt-6">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} /> Featured
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={bestseller} onChange={(e) => setBestseller(e.target.checked)} /> Bestseller
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={isNew} onChange={(e) => setIsNew(e.target.checked)} /> New
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={onDeal} onChange={(e) => setOnDeal(e.target.checked)} /> On deal
          </label>
        </div>
        {onDeal && (
          <div className="col-span-2 grid grid-cols-3 gap-4 bg-blue-tint rounded-lg p-3">
            <div>
              <label className="block text-sm text-muted mb-1">Deal price (NPR)</label>
              <input
                type="number"
                value={dealPriceNpr}
                onChange={(e) => setDealPriceNpr(e.target.value)}
                min={0}
                className="w-full border border-line rounded px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm text-muted mb-1">Deal label</label>
              <input
                value={dealLabel}
                onChange={(e) => setDealLabel(e.target.value)}
                placeholder="Summer Sale"
                className="w-full border border-line rounded px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm text-muted mb-1">Deal ends (optional)</label>
              <input
                type="date"
                value={dealEndsAt}
                onChange={(e) => setDealEndsAt(e.target.value)}
                className="w-full border border-line rounded px-3 py-2"
              />
            </div>
          </div>
        )}
      </section>

      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-ink">Variants</h2>
          <button type="button" onClick={addVariant} className="text-blue text-sm font-medium">
            + Add variant
          </button>
        </div>
        <div className="space-y-2">
          {variants.map((v, i) => (
            <div key={v.id ?? `new-${i}`} className="grid grid-cols-12 gap-2 items-center">
              <input
                placeholder="SKU"
                value={v.sku}
                onChange={(e) => updateVariant(i, { sku: e.target.value })}
                className="col-span-3 border border-line rounded px-2 py-1.5 text-sm"
              />
              <input
                placeholder="Label (e.g. 1.5 Ton)"
                value={v.label}
                onChange={(e) => updateVariant(i, { label: e.target.value })}
                className="col-span-4 border border-line rounded px-2 py-1.5 text-sm"
              />
              <input
                placeholder="Price override"
                type="number"
                value={v.priceNpr}
                onChange={(e) => updateVariant(i, { priceNpr: e.target.value })}
                className="col-span-2 border border-line rounded px-2 py-1.5 text-sm"
              />
              <input
                placeholder="Stock"
                type="number"
                value={v.stockQty}
                onChange={(e) => updateVariant(i, { stockQty: e.target.value })}
                className="col-span-2 border border-line rounded px-2 py-1.5 text-sm"
              />
              <button type="button" onClick={() => removeVariant(i)} className="col-span-1 text-sale text-sm">
                ✕
              </button>
            </div>
          ))}
          {variants.length === 0 && (
            <p className="text-muted text-sm">No variants — product sells as a single SKU.</p>
          )}
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-ink">Specifications</h2>
          <button
            type="button"
            onClick={addSpec}
            disabled={specAttributes.length === 0}
            className="text-blue text-sm font-medium disabled:opacity-50"
          >
            + Add spec
          </button>
        </div>
        <div className="space-y-2">
          {specs.map((s, i) => (
            <div key={i} className="grid grid-cols-12 gap-2 items-center">
              <select
                value={s.attributeId}
                onChange={(e) => updateSpec(i, { attributeId: e.target.value })}
                className="col-span-5 border border-line rounded px-2 py-1.5 text-sm"
              >
                {specAttributes.map((attr) => (
                  <option key={attr.id} value={attr.id}>
                    {attr.group} — {attr.name}
                  </option>
                ))}
              </select>
              <input
                placeholder="Value"
                value={s.value}
                onChange={(e) => updateSpec(i, { value: e.target.value })}
                className="col-span-6 border border-line rounded px-2 py-1.5 text-sm"
              />
              <button type="button" onClick={() => removeSpec(i)} className="col-span-1 text-sale text-sm">
                ✕
              </button>
            </div>
          ))}
          {specs.length === 0 && <p className="text-muted text-sm">No specs added yet.</p>}
          {specAttributes.length === 0 && (
            <p className="text-muted text-sm">Create spec attributes first to add specs.</p>
          )}
        </div>
      </section>

      {error && <p className="text-sale text-sm">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="bg-blue text-white rounded px-4 py-2 font-semibold disabled:opacity-50"
      >
        {loading ? "Saving…" : "Save product"}
      </button>
    </form>
  );
}
