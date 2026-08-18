import { redirect, notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { getStoreInfo } from "@/lib/settings";
import { formatNpr, formatDate } from "@/lib/format";
import { PrintButton } from "@/components/admin/PrintButton";

export default async function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!can(user, "order.view")) redirect("/admin/dashboard");

  const { id } = await params;
  const [order, storeInfo] = await Promise.all([
    prisma.order.findUnique({
      where: { id },
      include: { user: true, items: { include: { product: true, variant: true } }, delivery: true },
    }),
    getStoreInfo(),
  ]);

  if (!order) notFound();

  return (
    <main className="p-8 max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-6 print:hidden">
        <h1 className="text-xl font-bold text-ink">Invoice</h1>
        <PrintButton />
      </div>

      <div className="border border-line rounded-lg p-6 bg-white">
        <div className="flex justify-between items-start mb-6">
          <div>
            <div className="text-xl font-extrabold text-blue">⚡ {storeInfo.storeName}</div>
            <div className="text-xs text-muted mt-1">Electronics Store · Nepal</div>
          </div>
          <div className="text-right text-sm">
            <div className="font-semibold">Invoice #{order.id.slice(0, 8).toUpperCase()}</div>
            <div className="text-muted">{formatDate(order.createdAt)}</div>
          </div>
        </div>

        <div className="mb-6 text-sm">
          <div className="text-muted text-xs uppercase tracking-wide mb-1">Billed to</div>
          <div className="font-medium">{order.user.name ?? order.user.email}</div>
          <div className="text-muted">{order.user.email}</div>
          {order.user.phone && <div className="text-muted">{order.user.phone}</div>}
        </div>

        <table className="w-full text-sm mb-6">
          <thead>
            <tr className="border-b border-line text-left text-muted text-xs uppercase">
              <th className="py-2">Item</th>
              <th className="py-2 text-center">Qty</th>
              <th className="py-2 text-right">Unit price</th>
              <th className="py-2 text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item) => (
              <tr key={item.id} className="border-b border-[#f0f3f6]">
                <td className="py-2">
                  {item.product.name}
                  {item.variant && <span className="text-muted"> ({item.variant.label})</span>}
                </td>
                <td className="py-2 text-center">{item.qty}</td>
                <td className="py-2 text-right">Rs. {formatNpr(item.unitPriceNpr)}</td>
                <td className="py-2 text-right">Rs. {formatNpr(item.unitPriceNpr * item.qty)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="max-w-xs ml-auto text-sm">
          <div className="flex justify-between mb-1.5">
            <span className="text-muted">Subtotal</span>
            <span>Rs. {formatNpr(order.subtotalNpr)}</span>
          </div>
          {order.taxNpr > 0 && (
            <div className="flex justify-between mb-1.5">
              <span className="text-muted">VAT</span>
              <span>Rs. {formatNpr(order.taxNpr)}</span>
            </div>
          )}
          <div className="flex justify-between font-bold border-t border-line pt-2 mt-2">
            <span>Total</span>
            <span>Rs. {formatNpr(order.totalNpr)}</span>
          </div>
        </div>

        {order.delivery && (
          <div className="mt-6 text-sm border-t border-line pt-4">
            <div className="text-muted text-xs uppercase tracking-wide mb-1">Delivery address</div>
            <p>{order.delivery.address}</p>
            <p>
              {order.delivery.contactName} · {order.delivery.contactPhone}
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
