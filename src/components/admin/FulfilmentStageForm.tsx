"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const STAGES = ["NOT_APPLICABLE", "PACKED", "OUT_FOR_DELIVERY", "DELIVERED"] as const;
const LABELS: Record<(typeof STAGES)[number], string> = {
  NOT_APPLICABLE: "Not applicable",
  PACKED: "Packed",
  OUT_FOR_DELIVERY: "Out for delivery",
  DELIVERED: "Delivered",
};

export function FulfilmentStageForm({
  orderId,
  currentStage,
}: {
  orderId: string;
  currentStage: string;
}) {
  const router = useRouter();
  const [stage, setStage] = useState(currentStage);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fulfilmentStage: stage }),
    });

    setLoading(false);
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      setError(typeof data?.error === "string" ? data.error : "Could not update fulfilment stage");
      return;
    }
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="flex items-end gap-3">
      <div>
        <label className="block text-xs text-muted mb-1">Fulfilment stage</label>
        <select
          value={stage}
          onChange={(e) => setStage(e.target.value)}
          className="border border-line rounded px-3 py-2 text-sm"
        >
          {STAGES.map((s) => (
            <option key={s} value={s}>
              {LABELS[s]}
            </option>
          ))}
        </select>
      </div>
      <button
        type="submit"
        disabled={loading || stage === currentStage}
        className="bg-blue text-white rounded-lg px-4 py-2 text-sm font-semibold disabled:opacity-50"
      >
        {loading ? "Saving…" : "Update stage"}
      </button>
      {error && <p className="text-sale text-xs">{error}</p>}
    </form>
  );
}
