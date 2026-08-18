import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { formatNpr, formatDate } from "@/lib/format";
import { StatusBadge } from "@/components/StatusBadge";

export default async function OrdersPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?redirect=/orders");

  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="max-w-4xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold text-ink mb-5">Your orders</h1>
      {orders.length === 0 ? (
        <div className="bg-white border border-line rounded-lg p-10 text-center text-muted">
          You haven&apos;t placed any orders yet.
        </div>
      ) : (
        <div className="bg-white border border-line rounded-lg divide-y divide-line">
          {orders.map((order) => (
            <Link
              key={order.id}
              href={`/orders/${order.id}`}
              className="flex items-center justify-between p-4 hover:bg-blue-tint"
            >
              <div>
                <div className="font-semibold text-sm text-ink">Order #{order.id.slice(0, 8).toUpperCase()}</div>
                <div className="text-xs text-muted mt-0.5">
                  {formatDate(order.createdAt)} · {order.items.length} item{order.items.length === 1 ? "" : "s"}
                </div>
              </div>
              <div className="text-right">
                <div className="font-semibold text-sm">Rs. {formatNpr(order.totalNpr)}</div>
                <StatusBadge status={order.status} />
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
