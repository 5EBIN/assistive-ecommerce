"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function ReviewActions({
  reviewId,
  approved,
  adminResponse,
}: {
  reviewId: string;
  approved: boolean;
  adminResponse: string | null;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [responding, setResponding] = useState(false);
  const [response, setResponse] = useState(adminResponse ?? "");

  async function patch(data: Record<string, unknown>) {
    setLoading(true);
    const res = await fetch(`/api/admin/reviews/${reviewId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    setLoading(false);
    if (res.ok) {
      router.refresh();
      setResponding(false);
    } else {
      alert("Could not update review.");
    }
  }

  async function handleDelete() {
    if (!confirm("Delete this review? This cannot be undone.")) return;
    setLoading(true);
    const res = await fetch(`/api/admin/reviews/${reviewId}`, { method: "DELETE" });
    setLoading(false);
    if (res.ok) router.refresh();
    else alert("Could not delete review.");
  }

  return (
    <div className="space-y-1.5">
      <div className="flex gap-2 justify-end">
        {!approved && (
          <button
            type="button"
            disabled={loading}
            onClick={() => patch({ approved: true })}
            className="text-xs font-medium text-accent-green border border-[#bfe6d4] rounded-md px-2 py-1 disabled:opacity-50"
          >
            Approve
          </button>
        )}
        {approved && (
          <button
            type="button"
            disabled={loading}
            onClick={() => patch({ approved: false })}
            className="text-xs font-medium text-muted border border-line rounded-md px-2 py-1 disabled:opacity-50"
          >
            Hide
          </button>
        )}
        <button
          type="button"
          disabled={loading}
          onClick={() => setResponding((r) => !r)}
          className="text-xs font-medium text-blue border border-line rounded-md px-2 py-1 disabled:opacity-50"
        >
          Respond
        </button>
        <button
          type="button"
          disabled={loading}
          onClick={handleDelete}
          className="text-xs font-medium text-sale border border-line rounded-md px-2 py-1 disabled:opacity-50"
        >
          Delete
        </button>
      </div>
      {responding && (
        <div className="flex gap-1.5 justify-end">
          <textarea
            value={response}
            onChange={(e) => setResponse(e.target.value)}
            rows={2}
            placeholder="Write a public response…"
            className="w-56 border border-line rounded-md px-2 py-1 text-xs"
          />
          <button
            type="button"
            disabled={loading}
            onClick={() => patch({ adminResponse: response || null })}
            className="text-xs font-medium bg-blue text-white rounded-md px-2 py-1 disabled:opacity-50 self-start"
          >
            Save
          </button>
        </div>
      )}
    </div>
  );
}
