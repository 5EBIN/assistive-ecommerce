"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Coupon = {
  id: string;
  code: string;
  type: "PERCENT" | "FIXED";
  value: number;
  startsAt: Date | string | null;
  expiresAt: Date | string | null;
  usageLimit: number | null;
  minSpendNpr: number | null;
  active: boolean;
};

function toDateInput(value: Date | string | null) {
  return value ? new Date(value).toISOString().slice(0, 10) : "";
}

export function CouponForm({ coupon }: { coupon?: Coupon }) {
  const router = useRouter();
  const [code, setCode] = useState(coupon?.code ?? "");
  const [type, setType] = useState<"PERCENT" | "FIXED">(coupon?.type ?? "PERCENT");
  const [value, setValue] = useState(coupon ? String(coupon.value) : "");
  const [startsAt, setStartsAt] = useState(toDateInput(coupon?.startsAt ?? null));
  const [expiresAt, setExpiresAt] = useState(toDateInput(coupon?.expiresAt ?? null));
  const [usageLimit, setUsageLimit] = useState(coupon?.usageLimit != null ? String(coupon.usageLimit) : "");
  const [minSpendNpr, setMinSpendNpr] = useState(coupon?.minSpendNpr != null ? String(coupon.minSpendNpr) : "");
  const [active, setActive] = useState(coupon?.active ?? true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const url = coupon ? `/api/admin/coupons/${coupon.id}` : "/api/admin/coupons";
    const method = coupon ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code,
        type,
        value: Number(value),
        startsAt: startsAt || null,
        expiresAt: expiresAt || null,
        usageLimit: usageLimit ? Number(usageLimit) : null,
        minSpendNpr: minSpendNpr ? Number(minSpendNpr) : null,
        active,
      }),
    });

    setLoading(false);
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      setError(typeof data?.error === "string" ? data.error : "Could not save coupon");
      return;
    }
    router.push("/admin/promotions");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-md space-y-4">
      <div>
        <label className="block text-sm text-muted mb-1">Code</label>
        <input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          required
          placeholder="e.g. SAVE10"
          className="w-full border border-line rounded px-3 py-2 uppercase"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-muted mb-1">Type</label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as "PERCENT" | "FIXED")}
            className="w-full border border-line rounded px-3 py-2"
          >
            <option value="PERCENT">Percent off</option>
            <option value="FIXED">Fixed amount off (NPR)</option>
          </select>
        </div>
        <div>
          <label className="block text-sm text-muted mb-1">{type === "PERCENT" ? "Percent (%)" : "Amount (NPR)"}</label>
          <input
            type="number"
            min="1"
            max={type === "PERCENT" ? 100 : undefined}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            required
            className="w-full border border-line rounded px-3 py-2"
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-muted mb-1">Starts (optional)</label>
          <input
            type="date"
            value={startsAt}
            onChange={(e) => setStartsAt(e.target.value)}
            className="w-full border border-line rounded px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-sm text-muted mb-1">Expires (optional)</label>
          <input
            type="date"
            value={expiresAt}
            onChange={(e) => setExpiresAt(e.target.value)}
            className="w-full border border-line rounded px-3 py-2"
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-muted mb-1">Usage limit (optional)</label>
          <input
            type="number"
            min="1"
            value={usageLimit}
            onChange={(e) => setUsageLimit(e.target.value)}
            placeholder="Unlimited"
            className="w-full border border-line rounded px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-sm text-muted mb-1">Min spend, NPR (optional)</label>
          <input
            type="number"
            min="1"
            value={minSpendNpr}
            onChange={(e) => setMinSpendNpr(e.target.value)}
            placeholder="No minimum"
            className="w-full border border-line rounded px-3 py-2"
          />
        </div>
      </div>
      <label className="flex items-center gap-2 text-sm text-ink">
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
