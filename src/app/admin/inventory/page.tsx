import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { InventoryRow } from "@/components/admin/InventoryRow";

export default async function InventoryPage() {
  const user = await getCurrentUser();
  if (!can(user, "inventory.manage")) redirect("/admin/dashboard");

  const products = await prisma.product.findMany({
    where: { visibility: "ACTIVE" },
    include: { variants: true },
    orderBy: { name: "asc" },
  });

  type Row = {
    id: string;
    type: "product" | "variant";
    label: string;
    sublabel: string | null;
    stockQty: number;
    lowStockThreshold: number;
  };

  const rows: Row[] = products.flatMap((p): Row[] =>
    p.variants.length > 0
      ? p.variants.map((v) => ({
          id: v.id,
          type: "variant",
          label: v.label,
          sublabel: p.name,
          stockQty: v.stockQty,
          lowStockThreshold: v.lowStockThreshold,
        }))
      : [
          {
            id: p.id,
            type: "product",
            label: p.name,
            sublabel: null,
            stockQty: p.stockQty,
            lowStockThreshold: p.lowStockThreshold,
          },
        ]
  );

  rows.sort((a, b) => a.stockQty - b.stockQty);

  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold text-ink mb-1">Inventory</h1>
      <p className="text-muted text-sm mb-5">
        Website stock is an admin-maintained estimate kept in sync with the offline store — not a live truth.
      </p>

      <table className="w-full text-sm border border-line rounded">
        <thead className="bg-blue-tint text-left">
          <tr>
            <th className="p-3">Product</th>
            <th className="p-3">Current stock</th>
            <th className="p-3">Low-stock threshold</th>
            <th className="p-3">Status</th>
            <th className="p-3"></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <InventoryRow
              key={r.id}
              id={r.id}
              type={r.type}
              label={r.label}
              sublabel={r.sublabel}
              stockQty={r.stockQty}
              lowStockThreshold={r.lowStockThreshold}
            />
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={5} className="p-3 text-muted">
                No active products yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </main>
  );
}
