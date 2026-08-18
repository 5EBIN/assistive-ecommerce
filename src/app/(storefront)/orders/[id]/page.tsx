import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { formatNpr, formatDate } from "@/lib/format";
import { StatusBadge } from "@/components/StatusBadge";
import { ReorderButton } from "@/components/storefront/ReorderButton";

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: { include: { product: true, variant: true } }, delivery: true },
  });

  if (!order || order.userId !== user.id) notFound();

  return (
    <main className="max-w-3xl mx-auto px-4 py-6">
      <Link href="/orders" className="text-blue text-sm font-medium">
        ← Back to orders
      </Link>
      <div className="flex items-center justify-between mt-3 mb-1">
        <h1 className="text-2xl font-bold text-ink">Order #{order.id.slice(0, 8).toUpperCase()}</h1>
        <StatusBadge status={order.status} />
      </div>
      <div className="text-sm text-muted mb-5">Placed on {formatDate(order.createdAt)}</div>

      <div className="bg-white border border-line rounded-lg divide-y divide-line mb-5">
        {order.items.map((item) => (
          <div key={item.id} className="p-4 flex justify-between text-sm">
            <div>
              <Link href={`/product/${item.product.slug}`} className="font-medium text-ink hover:text-blue">
                {item.product.name}
              </Link>
              {item.variant && <div className="text-muted text-xs">{item.variant.label}</div>}
              <div className="text-muted text-xs">Qty {item.qty}</div>
            </div>
            <div className="font-medium">Rs. {formatNpr(item.unitPriceNpr * item.qty)}</div>
          </div>
        ))}
      </div>

      <div className="bg-white border border-line rounded-lg p-4 mb-5 max-w-sm ml-auto">
        <div className="flex justify-between text-sm mb-1.5">
          <span className="text-muted">Subtotal</span>
          <span>Rs. {formatNpr(order.subtotalNpr)}</span>
        </div>
        {order.taxNpr > 0 && (
          <div className="flex justify-between text-sm mb-1.5">
            <span className="text-muted">VAT</span>
            <span>Rs. {formatNpr(order.taxNpr)}</span>
          </div>
        )}
        <div className="flex justify-between font-bold text-base border-t border-line pt-3 mt-2">
          <span>Total</span>
          <span>Rs. {formatNpr(order.totalNpr)}</span>
        </div>
      </div>

      {order.delivery && (
        <div className="bg-blue-tint border border-[#cfe0f2] rounded-lg p-4 mb-5 text-sm">
          <strong className="block mb-1">Delivery requested</strong>
          <p>{order.delivery.address}</p>
          <p>
            {order.delivery.contactName} · {order.delivery.contactPhone}
          </p>
          {order.delivery.instructions && <p className="text-muted mt-1">{order.delivery.instructions}</p>}
        </div>
      )}

      <ReorderButton orderId={order.id} />
    </main>
  );
}
