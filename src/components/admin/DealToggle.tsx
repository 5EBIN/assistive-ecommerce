"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function DealToggle({ productId, active }: { productId: string; active: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleToggle() {
    setLoading(true);
    const res = await fetch(`/api/admin/products/${productId}/deal`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ onDeal: !active }),
    });
    setLoading(false);
    if (res.ok) {
      router.refresh();
    } else {
      const data = await res.json().catch(() => null);
      alert(data?.error ?? "Could not update deal status.");
    }
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={loading}
      role="switch"
      aria-checked={active}
      className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors disabled:opacity-50 ${
        active ? "bg-blue" : "bg-line"
      }`}
    >
      <span
        className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
          active ? "translate-x-[18px]" : "translate-x-1"
        }`}
      />
    </button>
  );
}
