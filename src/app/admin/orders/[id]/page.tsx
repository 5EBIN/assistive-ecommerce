import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { formatNpr, formatDate } from "@/lib/format";
import { StatusBadge } from "@/components/StatusBadge";
import { OrderStatusForm } from "@/components/admin/OrderStatusForm";
import { FulfilmentStageForm } from "@/components/admin/FulfilmentStageForm";
import { Badge } from "@/components/admin/Badge";
import { getDisplayStatus, getPaymentBadge } from "@/lib/orderDisplay";

export default async function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!can(user, "order.view")) redirect("/admin/dashboard");

  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      user: true,
      items: { include: { product: true, variant: true } },
      delivery: true,
      payment: true,
    },
  });

  if (!order) notFound();

  return (
    <main className="p-8 max-w-3xl">
      <Link href="/admin/orders" className="text-blue text-sm font-medium">
        ← Back to orders
      </Link>
      <div className="flex items-center justify-between mt-3 mb-1">
        <h1 className="text-2xl font-bold text-ink">Order #{order.id.slice(0, 8).toUpperCase()}</h1>
        <div className="flex items-center gap-2">
          <StatusBadge status={getDisplayStatus(order)} />
          <Badge tone={getPaymentBadge(order).tone}>{getPaymentBadge(order).label}</Badge>
        </div>
      </div>
      <div className="text-sm text-muted mb-5">
        Placed {formatDate(order.createdAt)} by {order.user.name ?? order.user.email} ({order.user.email})
      </div>

      <div className="bg-white border border-line rounded-lg divide-y divide-line mb-5">
        {order.items.map((item) => (
          <div key={item.id} className="p-4 flex justify-between text-sm">
            <div>
              <div className="font-medium text-ink">{item.product.name}</div>
              {item.variant && <div className="text-muted text-xs">{item.variant.label}</div>}
              <div className="text-muted text-xs">Qty {item.qty}</div>
            </div>
            <div className="font-medium">Rs. {formatNpr(item.unitPriceNpr * item.qty)}</div>
          </div>
        ))}
      </div>

      <div className="bg-white border border-line rounded-lg p-4 mb-5 max-w-sm">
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

      {order.delivery ? (
        <div className="bg-blue-tint border border-[#cfe0f2] rounded-lg p-4 mb-5 text-sm">
          <strong className="block mb-1">Delivery request — hand to offline logistics</strong>
          <p>{order.delivery.address}</p>
          <p>
            {order.delivery.contactName} · {order.delivery.contactPhone}
          </p>
          {order.delivery.instructions && <p className="text-muted mt-1">{order.delivery.instructions}</p>}
        </div>
      ) : (
        <div className="text-sm text-muted mb-5">No delivery requested for this order.</div>
      )}

      <div className="text-sm text-muted mb-5">
        Payment:{" "}
        {order.payment
          ? `${order.payment.status}${order.payment.txnId ? ` (txn ${order.payment.txnId})` : ""}`
          : "No payment record yet — connectIPS integration is coming soon."}
      </div>

      {can(user, "order.update") && (
        <div className="bg-white border border-line rounded-lg p-4 mb-5">
          <h2 className="text-sm font-semibold text-ink mb-3">Update status</h2>
          <OrderStatusForm orderId={order.id} currentStatus={order.status} />
        </div>
      )}

      {can(user, "order.update") && order.deliveryRequested && (
        <div className="bg-white border border-line rounded-lg p-4 mb-5">
          <h2 className="text-sm font-semibold text-ink mb-3">Update fulfilment stage</h2>
          <FulfilmentStageForm orderId={order.id} currentStage={order.fulfilmentStage} />
        </div>
      )}

      <Link href={`/admin/orders/${order.id}/invoice`} target="_blank" className="text-blue text-sm font-medium">
        View invoice →
      </Link>
    </main>
  );
}
