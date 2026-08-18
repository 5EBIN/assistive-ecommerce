import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { formatNpr, formatDate } from "@/lib/format";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { CouponActiveToggle } from "./CouponActiveToggle";

export default async function PromotionsPage() {
  const user = await getCurrentUser();
  if (!can(user, "promotion.manage")) redirect("/admin/dashboard");

  const coupons = await prisma.coupon.findMany({ orderBy: { id: "desc" } });

  return (
    <main className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-ink">Coupons</h1>
          <p className="text-muted text-sm mt-1">Coupon codes — %/fixed discounts, expiry, usage limits.</p>
        </div>
        <Link href="/admin/promotions/new" className="bg-blue text-white rounded px-4 py-2 text-sm font-semibold">
          New coupon
        </Link>
      </div>
      <table className="w-full text-sm border border-line rounded">
        <thead className="bg-blue-tint text-left">
          <tr>
            <th className="p-3">Code</th>
            <th className="p-3">Discount</th>
            <th className="p-3">Min spend</th>
            <th className="p-3">Window</th>
            <th className="p-3">Usage</th>
            <th className="p-3">Active</th>
            <th className="p-3"></th>
          </tr>
        </thead>
        <tbody>
          {coupons.map((c) => {
            const usagePct = c.usageLimit ? Math.min(100, Math.round((c.usedCount / c.usageLimit) * 100)) : 0;
            return (
              <tr key={c.id} className="border-t border-line">
                <td className="p-3 font-medium text-ink">{c.code}</td>
                <td className="p-3">{c.type === "PERCENT" ? `${c.value}%` : `Rs. ${formatNpr(c.value)}`}</td>
                <td className="p-3 text-muted">{c.minSpendNpr ? `Rs. ${formatNpr(c.minSpendNpr)}` : "—"}</td>
                <td className="p-3 text-muted">
                  {c.startsAt ? formatDate(c.startsAt) : "Any time"} –{" "}
                  {c.expiresAt ? formatDate(c.expiresAt) : "no expiry"}
                </td>
                <td className="p-3">
                  {c.usageLimit ? (
                    <div className="flex items-center gap-2 w-32">
                      <div className="flex-1 h-1.5 rounded-full bg-line overflow-hidden">
                        <div className="h-full bg-blue rounded-full" style={{ width: `${usagePct}%` }} />
                      </div>
                      <span className="text-muted text-xs whitespace-nowrap">
                        {c.usedCount}/{c.usageLimit}
                      </span>
                    </div>
                  ) : (
                    <span className="text-muted text-xs">{c.usedCount} / ∞</span>
                  )}
                </td>
                <td className="p-3">
                  <CouponActiveToggle coupon={c} />
                </td>
                <td className="p-3 text-right space-x-3">
                  <Link href={`/admin/promotions/${c.id}`} className="text-blue text-sm font-medium">
                    Edit
                  </Link>
                  <DeleteButton url={`/api/admin/coupons/${c.id}`} />
                </td>
              </tr>
            );
          })}
          {coupons.length === 0 && (
            <tr>
              <td colSpan={7} className="p-3 text-muted">
                No coupons yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </main>
  );
}
