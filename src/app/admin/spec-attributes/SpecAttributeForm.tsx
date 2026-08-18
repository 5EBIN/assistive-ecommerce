"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type SpecAttribute = { id: string; name: string; group: string };

export function SpecAttributeForm({ attribute }: { attribute?: SpecAttribute }) {
  const router = useRouter();
  const [name, setName] = useState(attribute?.name ?? "");
  const [group, setGroup] = useState(attribute?.group ?? "");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const url = attribute ? `/api/admin/spec-attributes/${attribute.id}` : "/api/admin/spec-attributes";
    const method = attribute ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, group }),
    });

    setLoading(false);
    if (!res.ok) {
      const data = await res.json();
      setError(typeof data.error === "string" ? data.error : "Could not save spec attribute");
      return;
    }
    router.push("/admin/spec-attributes");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-md space-y-4">
      <div>
        <label className="block text-sm text-muted mb-1">Group (e.g. General, Operation)</label>
        <input
          value={group}
          onChange={(e) => setGroup(e.target.value)}
          required
          className="w-full border border-line rounded px-3 py-2"
        />
      </div>
      <div>
        <label className="block text-sm text-muted mb-1">Name (e.g. RAM, Tonnage)</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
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
