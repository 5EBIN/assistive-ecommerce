import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { formatNpr, formatDate } from "@/lib/format";
import { DealToggle } from "@/components/admin/DealToggle";
import { Badge } from "@/components/admin/Badge";

export default async function DealsPage() {
  const user = await getCurrentUser();
  if (!can(user, "product.view")) redirect("/admin/dashboard");

  const products = await prisma.product.findMany({
    where: { onDeal: true },
    include: { images: { orderBy: { sortOrder: "asc" }, take: 1 } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-ink">Deals</h1>
        <p className="text-muted text-sm mt-1">
          Every product flagged &quot;On deal&quot; — the Today&apos;s Deals rail. Toggle off here, or edit the
          product to change its deal price, label or end date.
        </p>
      </div>
      <div className="bg-white border border-line rounded-xl shadow-sm overflow-hidden">
      <table className="w-full text-sm text-left">
        <thead className="bg-blue-tint text-left">
          <tr>
            <th className="p-3">Product</th>
            <th className="p-3">Deal price</th>
            <th className="p-3">MRP</th>
            <th className="p-3">Discount</th>
            <th className="p-3">Label</th>
            <th className="p-3">Ends</th>
            <th className="p-3">On deal</th>
            <th className="p-3"></th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => {
            const dealPrice = p.dealPriceNpr ?? p.basePriceNpr;
            const discountPct =
              p.mrpNpr && p.mrpNpr > dealPrice ? Math.round(((p.mrpNpr - dealPrice) / p.mrpNpr) * 100) : 0;
            return (
              <tr key={p.id} className="border-t border-line">
                <td className="p-3">
                  <div className="flex items-center gap-2.5">
                    <div className="h-9 w-9 rounded bg-blue-tint grid place-items-center overflow-hidden">
                      {p.images[0] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={p.images[0].url} alt="" className="h-full w-full object-cover" />
                      ) : (
                        "📦"
                      )}
                    </div>
                    <div>
                      <div className="font-medium text-ink">{p.name}</div>
                      <div className="text-muted text-xs">{p.sku}</div>
                    </div>
                  </div>
                </td>
                <td className="p-3 font-semibold">Rs. {formatNpr(dealPrice)}</td>
                <td className="p-3 text-muted">{p.mrpNpr ? `Rs. ${formatNpr(p.mrpNpr)}` : "—"}</td>
                <td className="p-3">
                  {discountPct > 0 ? <Badge tone="red">{discountPct}% OFF</Badge> : "—"}
                </td>
                <td className="p-3 text-muted">{p.dealLabel ?? "—"}</td>
                <td className="p-3 text-muted">{p.dealEndsAt ? formatDate(p.dealEndsAt) : "No end date"}</td>
                <td className="p-3">
                  {can(user, "product.edit") ? (
                    <DealToggle productId={p.id} active={p.onDeal} />
                  ) : p.onDeal ? (
                    "Yes"
                  ) : (
                    "No"
                  )}
                </td>
                <td className="p-3 text-right">
                  {can(user, "product.edit") && (
                    <Link href={`/admin/products/${p.id}`} className="text-blue text-sm font-medium">
                      Edit
                    </Link>
                  )}
                </td>
              </tr>
            );
          })}
          {products.length === 0 && (
            <tr>
              <td colSpan={8} className="p-3 text-muted">
                No products are on deal right now. Flag a product &quot;On deal&quot; from its edit page.
              </td>
            </tr>
          )}
        </tbody>
      </table>
      </div>
    </main>
  );
}
