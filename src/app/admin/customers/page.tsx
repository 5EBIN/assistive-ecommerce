import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { formatDate, formatNpr } from "@/lib/format";

export default async function AdminCustomersPage() {
  const user = await getCurrentUser();
  if (!can(user, "customer.view")) redirect("/admin/dashboard");

  const customers = await prisma.user.findMany({
    where: { role: { name: "Customer" } },
    include: {
      _count: { select: { orders: true } },
      orders: { where: { status: "PAID" }, select: { totalNpr: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold text-ink mb-6">Customers</h1>

      <table className="w-full text-sm border border-line rounded">
        <thead className="bg-blue-tint text-left">
          <tr>
            <th className="p-3">Name</th>
            <th className="p-3">Email</th>
            <th className="p-3">Registered</th>
            <th className="p-3">Orders</th>
            <th className="p-3">Lifetime value</th>
            <th className="p-3">Status</th>
            <th className="p-3"></th>
          </tr>
        </thead>
        <tbody>
          {customers.map((customer) => {
            const lifetimeValueNpr = customer.orders.reduce((sum, o) => sum + o.totalNpr, 0);
            return (
            <tr key={customer.id} className="border-t border-line">
              <td className="p-3">{customer.name ?? "—"}</td>
              <td className="p-3 text-muted">{customer.email}</td>
              <td className="p-3 text-muted">{formatDate(customer.createdAt)}</td>
              <td className="p-3">{customer._count.orders}</td>
              <td className="p-3 font-medium">Rs. {formatNpr(lifetimeValueNpr)}</td>
              <td className="p-3">
                {customer.blocked ? (
                  <span className="text-sale text-xs font-semibold">Blocked</span>
                ) : (
                  <span className="text-accent-green text-xs font-semibold">Active</span>
                )}
              </td>
              <td className="p-3 text-right">
                <Link href={`/admin/customers/${customer.id}`} className="text-blue text-sm font-medium">
                  View
                </Link>
              </td>
            </tr>
            );
          })}
          {customers.length === 0 && (
            <tr>
              <td colSpan={7} className="p-3 text-muted">
                No customers yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </main>
  );
}
