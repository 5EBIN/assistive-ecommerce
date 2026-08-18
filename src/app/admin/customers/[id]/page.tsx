import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { formatNpr, formatDate } from "@/lib/format";
import { StatusBadge } from "@/components/StatusBadge";
import { BlockCustomerButton } from "@/components/admin/BlockCustomerButton";

export default async function AdminCustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!can(user, "customer.view")) redirect("/admin/dashboard");

  const { id } = await params;
  const customer = await prisma.user.findUnique({
    where: { id },
    include: { orders: { orderBy: { createdAt: "desc" }, include: { items: true } } },
  });

  if (!customer) notFound();

  return (
    <main className="p-8 max-w-3xl">
      <Link href="/admin/customers" className="text-blue text-sm font-medium">
        ← Back to customers
      </Link>

      <div className="flex items-center justify-between mt-3 mb-5">
        <div>
          <h1 className="text-2xl font-bold text-ink">{customer.name ?? customer.email}</h1>
          <div className="text-sm text-muted mt-1">
            {customer.email} {customer.phone && `· ${customer.phone}`}
          </div>
          <div className="text-xs text-muted mt-1">Registered {formatDate(customer.createdAt)}</div>
        </div>
        {can(user, "customer.block") && (
          <BlockCustomerButton customerId={customer.id} blocked={customer.blocked} />
        )}
      </div>

      <h2 className="text-sm font-semibold text-ink mb-3">Order history</h2>
      {customer.orders.length === 0 ? (
        <div className="bg-white border border-line rounded-lg p-6 text-center text-muted text-sm">
          No orders yet.
        </div>
      ) : (
        <div className="bg-white border border-line rounded-lg divide-y divide-line">
          {customer.orders.map((order) => (
            <Link
              key={order.id}
              href={`/admin/orders/${order.id}`}
              className="flex items-center justify-between p-4 hover:bg-blue-tint text-sm"
            >
              <div>
                <div className="font-medium">#{order.id.slice(0, 8).toUpperCase()}</div>
                <div className="text-muted text-xs">
                  {formatDate(order.createdAt)} · {order.items.length} item{order.items.length === 1 ? "" : "s"}
                </div>
              </div>
              <div className="text-right">
                <div className="font-medium">Rs. {formatNpr(order.totalNpr)}</div>
                <StatusBadge status={order.status} />
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
