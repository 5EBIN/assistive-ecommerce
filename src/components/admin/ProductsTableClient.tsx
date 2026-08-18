"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/admin/Badge";
import { InlineStockInput } from "@/components/admin/InlineStockInput";
import { DeleteButton } from "@/components/admin/DeleteButton";

type ProductRow = {
  id: string;
  name: string;
  sku: string;
  categoryName: string;
  brandName: string | null;
  basePriceNpr: string;
  visibility: "ACTIVE" | "DRAFT" | "OUT_OF_STOCK";
  featured: boolean;
  bestseller: boolean;
  isNew: boolean;
  onDeal: boolean;
  stockQty: number;
  lowStockThreshold: number;
  variantCount: number;
};

const BULK_ACTIONS = [
  { value: "VISIBILITY_ACTIVE", label: "Set status: Active" },
  { value: "VISIBILITY_DRAFT", label: "Set status: Draft" },
  { value: "VISIBILITY_OUT_OF_STOCK", label: "Set status: Out of stock" },
  { value: "FLAG_BESTSELLER_ON", label: "Flag as Bestseller" },
  { value: "FLAG_BESTSELLER_OFF", label: "Remove Bestseller flag" },
  { value: "FLAG_FEATURED_ON", label: "Flag as Featured" },
  { value: "FLAG_FEATURED_OFF", label: "Remove Featured flag" },
] as const;

const VISIBILITY_TONE = { ACTIVE: "green", DRAFT: "gray", OUT_OF_STOCK: "red" } as const;
const VISIBILITY_LABEL = { ACTIVE: "Active", DRAFT: "Draft", OUT_OF_STOCK: "Out of stock" } as const;

export function ProductsTableClient({
  products,
  canEdit,
  canCreate,
  canDelete,
}: {
  products: ProductRow[];
  canEdit: boolean;
  canCreate: boolean;
  canDelete: boolean;
}) {
  const router = useRouter();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [bulkAction, setBulkAction] = useState<string>("");
  const [applying, setApplying] = useState(false);
  const [duplicatingId, setDuplicatingId] = useState<string | null>(null);

  const allSelected = products.length > 0 && selected.size === products.length;

  function toggleAll() {
    setSelected(allSelected ? new Set() : new Set(products.map((p) => p.id)));
  }
  function toggleOne(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function applyBulkAction() {
    if (!bulkAction || selected.size === 0) return;
    setApplying(true);
    const res = await fetch("/api/admin/products/bulk", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: [...selected], action: bulkAction }),
    });
    setApplying(false);
    if (res.ok) {
      setSelected(new Set());
      setBulkAction("");
      router.refresh();
    } else {
      const data = await res.json().catch(() => null);
      alert(data?.error ?? "Could not apply bulk action.");
    }
  }

  async function duplicate(id: string) {
    setDuplicatingId(id);
    const res = await fetch(`/api/admin/products/${id}/duplicate`, { method: "POST" });
    setDuplicatingId(null);
    if (res.ok) {
      router.refresh();
    } else {
      const data = await res.json().catch(() => null);
      alert(data?.error ?? "Could not duplicate product.");
    }
  }

  return (
    <div>
      {canEdit && (
        <div className="flex items-center gap-2.5 mb-3 bg-blue-tint border border-[#cfe0f5] rounded-lg px-3.5 py-2.5 text-sm">
          <span className="font-semibold text-[#1e4467]">{selected.size} selected</span>
          <select
            value={bulkAction}
            onChange={(e) => setBulkAction(e.target.value)}
            disabled={selected.size === 0}
            className="border border-line rounded px-2 py-1.5 text-sm disabled:opacity-50"
          >
            <option value="">Bulk actions…</option>
            {BULK_ACTIONS.map((a) => (
              <option key={a.value} value={a.value}>
                {a.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={applyBulkAction}
            disabled={!bulkAction || selected.size === 0 || applying}
            className="bg-blue text-white rounded px-3 py-1.5 text-sm font-semibold disabled:opacity-50"
          >
            {applying ? "Applying…" : "Apply"}
          </button>
        </div>
      )}

      <table className="w-full text-sm border border-line rounded">
        <thead className="bg-blue-tint text-left">
          <tr>
            {canEdit && (
              <th className="p-3 w-8">
                <input type="checkbox" checked={allSelected} onChange={toggleAll} className="accent-blue" />
              </th>
            )}
            <th className="p-3">Name</th>
            <th className="p-3">SKU</th>
            <th className="p-3">Category</th>
            <th className="p-3">Brand</th>
            <th className="p-3">Price</th>
            <th className="p-3">Stock</th>
            <th className="p-3">Flags</th>
            <th className="p-3">Status</th>
            <th className="p-3"></th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id} className="border-t border-line">
              {canEdit && (
                <td className="p-3">
                  <input
                    type="checkbox"
                    checked={selected.has(p.id)}
                    onChange={() => toggleOne(p.id)}
                    className="accent-blue"
                  />
                </td>
              )}
              <td className="p-3 font-medium">{p.name}</td>
              <td className="p-3 text-muted">{p.sku}</td>
              <td className="p-3">{p.categoryName}</td>
              <td className="p-3">{p.brandName ?? "—"}</td>
              <td className="p-3">Rs. {p.basePriceNpr}</td>
              <td className="p-3">
                {p.variantCount > 0 ? (
                  <span className="text-muted">{p.variantCount} variants</span>
                ) : (
                  <InlineStockInput
                    productId={p.id}
                    stockQty={p.stockQty}
                    lowStockThreshold={p.lowStockThreshold}
                  />
                )}
              </td>
              <td className="p-3">
                <div className="flex flex-wrap gap-1">
                  {p.bestseller && <Badge tone="blue">Bestseller</Badge>}
                  {p.featured && <Badge tone="amber">Featured</Badge>}
                  {p.isNew && <Badge tone="green">New</Badge>}
                  {p.onDeal && <Badge tone="red">Deal</Badge>}
                  {!p.bestseller && !p.featured && !p.isNew && !p.onDeal && <span className="text-muted">—</span>}
                </div>
              </td>
              <td className="p-3">
                <Badge tone={VISIBILITY_TONE[p.visibility]}>{VISIBILITY_LABEL[p.visibility]}</Badge>
              </td>
              <td className="p-3 text-right space-x-3 whitespace-nowrap">
                {canEdit && (
                  <Link href={`/admin/products/${p.id}`} className="text-blue text-sm font-medium">
                    Edit
                  </Link>
                )}
                {canCreate && (
                  <button
                    type="button"
                    onClick={() => duplicate(p.id)}
                    disabled={duplicatingId === p.id}
                    className="text-blue text-sm font-medium disabled:opacity-50"
                  >
                    {duplicatingId === p.id ? "Duplicating…" : "Duplicate"}
                  </button>
                )}
                {canDelete && <DeleteButton url={`/api/admin/products/${p.id}`} />}
              </td>
            </tr>
          ))}
          {products.length === 0 && (
            <tr>
              <td colSpan={canEdit ? 10 : 9} className="p-3 text-muted">
                No products found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
