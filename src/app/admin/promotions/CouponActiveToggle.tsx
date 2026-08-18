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

export function CouponActiveToggle({ coupon }: { coupon: Coupon }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleToggle() {
    setLoading(true);
    const res = await fetch(`/api/admin/coupons/${coupon.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...coupon, active: !coupon.active }),
    });
    setLoading(false);
    if (res.ok) {
      router.refresh();
    } else {
      const data = await res.json().catch(() => null);
      alert(data?.error ?? "Could not update coupon status.");
    }
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={loading}
      role="switch"
      aria-checked={coupon.active}
      className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors disabled:opacity-50 ${
        coupon.active ? "bg-blue" : "bg-line"
      }`}
    >
      <span
        className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
          coupon.active ? "translate-x-[18px]" : "translate-x-1"
        }`}
      />
    </button>
  );
}
