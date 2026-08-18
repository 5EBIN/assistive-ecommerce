import Link from "next/link";
import { redirect } from "next/navigation";
import type { Prisma, OrderStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { formatNpr, formatDate } from "@/lib/format";
import { getDisplayStatus, getPaymentBadge } from "@/lib/orderDisplay";
import { OrdersTableClient } from "@/components/admin/OrdersTableClient";

const STATUSES: OrderStatus[] = ["PENDING", "PAID", "FAILED", "CANCELLED", "REFUNDED"];

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{
    status?: string;
    delivery?: string;
    customer?: string;
    orderNo?: string;
    from?: string;
    to?: string;
    sort?: string;
  }>;
}) {
  const user = await getCurrentUser();
  if (!can(user, "order.view")) redirect("/admin/dashboard");

  const { status, delivery, customer, orderNo, from, to, sort } = await searchParams;

  const where: Prisma.OrderWhereInput = {
    ...(status ? { status: status as OrderStatus } : {}),
    ...(delivery === "true" ? { deliveryRequested: true } : {}),
    ...(orderNo ? { id: { startsWith: orderNo.replace(/^#/, "").toLowerCase() } } : {}),
    ...(customer
      ? {
          user: {
            OR: [
              { name: { contains: customer, mode: "insensitive" } },
              { email: { contains: customer, mode: "insensitive" } },
            ],
          },
        }
      : {}),
    ...(from || to
      ? {
          createdAt: {
            ...(from ? { gte: new Date(from) } : {}),
            ...(to ? { lte: new Date(`${to}T23:59:59`) } : {}),
          },
        }
      : {}),
  };

  const orders = await prisma.order.findMany({
    where,
    include: { user: true, items: true, payment: true },
    orderBy: sort === "total" ? { totalNpr: "desc" } : { createdAt: "desc" },
  });

  const rows = orders.map((order) => ({
    id: order.id,
    customerLabel: order.user.name ?? order.user.email,
    date: formatDate(order.createdAt),
    items: order.items.length,
    totalNpr: formatNpr(order.totalNpr),
    displayStatus: getDisplayStatus(order),
    payment: getPaymentBadge(order),
    deliveryRequested: order.deliveryRequested,
  }));

  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold text-ink mb-4">Orders</h1>

      <form method="get" className="bg-white border border-line rounded-lg p-4 mb-5 grid grid-cols-6 gap-3 text-sm">
        <div>
          <label className="block text-xs text-muted mb-1">Order #</label>
          <input
            type="text"
            name="orderNo"
            defaultValue={orderNo ?? ""}
            placeholder="e.g. A1B2C3D4"
            className="w-full border border-line rounded px-2 py-1.5"
          />
        </div>
        <div>
          <label className="block text-xs text-muted mb-1">Status</label>
          <select
            name="status"
            defaultValue={status ?? ""}
            className="w-full border border-line rounded px-2 py-1.5"
          >
            <option value="">All</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-muted mb-1">Customer</label>
          <input
            type="text"
            name="customer"
            defaultValue={customer ?? ""}
            placeholder="Name or email"
            className="w-full border border-line rounded px-2 py-1.5"
          />
        </div>
        <div>
          <label className="block text-xs text-muted mb-1">From</label>
          <input type="date" name="from" defaultValue={from ?? ""} className="w-full border border-line rounded px-2 py-1.5" />
        </div>
        <div>
          <label className="block text-xs text-muted mb-1">To</label>
          <input type="date" name="to" defaultValue={to ?? ""} className="w-full border border-line rounded px-2 py-1.5" />
        </div>
        <div>
          <label className="block text-xs text-muted mb-1">Sort by</label>
          <select name="sort" defaultValue={sort ?? "date"} className="w-full border border-line rounded px-2 py-1.5">
            <option value="date">Newest first</option>
            <option value="total">Total (high to low)</option>
          </select>
        </div>
        <div className="flex items-end">
          <label className="flex items-center gap-1.5 text-xs">
            <input type="checkbox" name="delivery" value="true" defaultChecked={delivery === "true"} className="accent-blue" />
            Delivery requests only
          </label>
        </div>
        <div className="col-span-6 flex gap-2">
          <button type="submit" className="bg-blue text-white rounded-lg px-4 py-2 font-semibold text-sm">
            Filter
          </button>
          <Link href="/admin/orders" className="px-4 py-2 text-sm text-muted">
            Clear
          </Link>
        </div>
      </form>

      <OrdersTableClient orders={rows} />
    </main>
  );
}
