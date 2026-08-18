"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/admin/Badge";

export function InventoryRow({
  id,
  type,
  label,
  sublabel,
  stockQty,
  lowStockThreshold,
}: {
  id: string;
  type: "product" | "variant";
  label: string;
  sublabel: string | null;
  stockQty: number;
  lowStockThreshold: number;
}) {
  const router = useRouter();
  const [stock, setStock] = useState(stockQty);
  const [threshold, setThreshold] = useState(lowStockThreshold);
  const [loading, setLoading] = useState(false);

  const dirty = stock !== stockQty || threshold !== lowStockThreshold;
  const low = stock <= threshold;

  async function save() {
    setLoading(true);
    const res = await fetch(`/api/admin/inventory/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, stockQty: stock, lowStockThreshold: threshold }),
    });
    setLoading(false);
    if (res.ok) {
      router.refresh();
    } else {
      const data = await res.json().catch(() => null);
      alert(data?.error ?? "Could not update inventory.");
    }
  }

  return (
    <tr className="border-t border-line">
      <td className="p-3 font-medium">
        {label}
        {sublabel && <div className="text-muted text-xs font-normal">{sublabel}</div>}
      </td>
      <td className="p-3">
        <input
          type="number"
          min={0}
          value={stock}
          disabled={loading}
          onChange={(e) => setStock(Number(e.target.value))}
          className="w-20 border border-line rounded-[7px] px-2 py-[5px] text-[13px] outline-none focus:border-blue disabled:opacity-50"
        />
      </td>
      <td className="p-3">
        <input
          type="number"
          min={0}
          value={threshold}
          disabled={loading}
          onChange={(e) => setThreshold(Number(e.target.value))}
          className="w-20 border border-line rounded-[7px] px-2 py-[5px] text-[13px] outline-none focus:border-blue disabled:opacity-50"
        />
      </td>
      <td className="p-3">
        {low ? <Badge tone="red">Low stock</Badge> : <Badge tone="green">OK</Badge>}
      </td>
      <td className="p-3 text-right">
        <button
          type="button"
          onClick={save}
          disabled={!dirty || loading}
          className="bg-blue text-white rounded px-3 py-1.5 text-sm font-semibold disabled:opacity-50"
        >
          {loading ? "Saving…" : "Save"}
        </button>
      </td>
    </tr>
  );
}
