"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function ReorderButton({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function handleReorder() {
    setLoading(true);
    setMessage(null);

    const res = await fetch(`/api/orders/${orderId}/reorder`, { method: "POST" });
    const data = await res.json().catch(() => null);
    setLoading(false);

    if (!res.ok) {
      setMessage(data?.error ?? "Could not re-order");
      return;
    }
    if (data.skipped.length > 0) {
      setMessage(
        `Added ${data.added} item(s) to cart. ${data.skipped.length} item(s) are no longer available: ${data.skipped.join(", ")}.`
      );
    } else {
      router.push("/cart");
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleReorder}
        disabled={loading}
        className="bg-blue text-white rounded-lg px-5 py-2.5 font-semibold disabled:opacity-50"
      >
        {loading ? "Adding to cart…" : "Re-order"}
      </button>
      {message && <p className="text-sm text-muted mt-2">{message}</p>}
    </div>
  );
}
