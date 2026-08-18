"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function InlineStockInput({
  productId,
  variantId,
  stockQty,
  lowStockThreshold,
}: {
  productId: string;
  variantId?: string;
  stockQty: number;
  lowStockThreshold: number;
}) {
  const router = useRouter();
  const [value, setValue] = useState(stockQty);
  const [loading, setLoading] = useState(false);

  async function save() {
    if (value === stockQty || Number.isNaN(value)) return;
    setLoading(true);
    const res = await fetch(`/api/admin/products/${productId}/stock`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ variantId, stockQty: value }),
    });
    setLoading(false);
    if (res.ok) {
      router.refresh();
    } else {
      const data = await res.json().catch(() => null);
      alert(data?.error ?? "Could not update stock.");
      setValue(stockQty);
    }
  }

  return (
    <span className="inline-flex items-center gap-1.5">
      <input
        type="number"
        min={0}
        value={value}
        disabled={loading}
        onChange={(e) => setValue(Number(e.target.value))}
        onBlur={save}
        className="w-14 border border-line rounded-[7px] px-2 py-[5px] text-[13px] text-center outline-none focus:border-blue disabled:opacity-50"
      />
      {value <= lowStockThreshold && <span className="text-sale font-bold text-[11px]">low</span>}
    </span>
  );
}
