"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { StatusBadge } from "@/components/StatusBadge";
import { Badge, type BadgeTone } from "@/components/admin/Badge";

type OrderRow = {
  id: string;
  customerLabel: string;
  date: string;
  items: number;
  totalNpr: string;
  displayStatus: string;
  payment: { label: string; tone: BadgeTone };
  deliveryRequested: boolean;
};

const BULK_ACTIONS = [
  { value: "STATUS_PAID", label: "Set status: Paid" },
  { value: "STATUS_CANCELLED", label: "Set status: Cancelled" },
  { value: "STATUS_REFUNDED", label: "Set status: Refunded" },
  { value: "FULFILMENT_PACKED", label: "Fulfilment: Packed" },
  { value: "FULFILMENT_OUT_FOR_DELIVERY", label: "Fulfilment: Out for delivery" },
  { value: "FULFILMENT_DELIVERED", label: "Fulfilment: Delivered" },
] as const;

function actionToBody(action: string) {
  if (action.startsWith("STATUS_")) return { status: action.replace("STATUS_", "") };
  return { fulfilmentStage: action.replace("FULFILMENT_", "") };
}

export function OrdersTableClient({ orders }: { orders: OrderRow[] }) {
  const router = useRouter();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [bulkAction, setBulkAction] = useState("");
  const [applying, setApplying] = useState(false);

  const allSelected = orders.length > 0 && selected.size === orders.length;

  function toggleAll() {
    setSelected(allSelected ? new Set() : new Set(orders.map((o) => o.id)));
  }
  function toggleOne(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function applyBulkAction() {
    if (!bulkAction || selected.size === 0) return;
    setApplying(true);
    const res = await fetch("/api/admin/orders/bulk", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: [...selected], ...actionToBody(bulkAction) }),
    });
    setApplying(false);
    if (res.ok) {
      setSelected(new Set());
      setBulkAction("");
      router.refresh();
    } else {
      const data = await res.json().catch(() => null);
      alert(data?.error ?? "Could not apply bulk action.");
    }
  }

  return (
    <div>
      <div className="flex items-center gap-2.5 mb-3 bg-blue-tint border border-[#cfe0f5] rounded-lg px-3.5 py-2.5 text-sm">
        <span className="font-semibold text-[#1e4467]">{selected.size} selected</span>
        <select
          value={bulkAction}
          onChange={(e) => setBulkAction(e.target.value)}
          disabled={selected.size === 0}
          className="border border-line rounded px-2 py-1.5 text-sm disabled:opacity-50"
        >
          <option value="">Bulk actions…</option>
          {BULK_ACTIONS.map((a) => (
            <option key={a.value} value={a.value}>
              {a.label}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={applyBulkAction}
          disabled={!bulkAction || selected.size === 0 || applying}
          className="bg-blue text-white rounded px-3 py-1.5 text-sm font-semibold disabled:opacity-50"
        >
          {applying ? "Applying…" : "Apply"}
        </button>
      </div>

      <table className="w-full text-sm border border-line rounded">
        <thead className="bg-blue-tint text-left">
          <tr>
            <th className="p-3 w-8">
              <input type="checkbox" checked={allSelected} onChange={toggleAll} className="accent-blue" />
            </th>
            <th className="p-3">Order</th>
            <th className="p-3">Customer</th>
            <th className="p-3">Date</th>
            <th className="p-3">Items</th>
            <th className="p-3">Total</th>
            <th className="p-3">Status</th>
            <th className="p-3">Payment</th>
            <th className="p-3">Delivery</th>
            <th className="p-3"></th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id} className="border-t border-line">
              <td className="p-3">
                <input
                  type="checkbox"
                  checked={selected.has(order.id)}
                  onChange={() => toggleOne(order.id)}
                  className="accent-blue"
                />
              </td>
              <td className="p-3 font-medium">#{order.id.slice(0, 8).toUpperCase()}</td>
              <td className="p-3">{order.customerLabel}</td>
              <td className="p-3 text-muted">{order.date}</td>
              <td className="p-3">{order.items}</td>
              <td className="p-3">Rs. {order.totalNpr}</td>
              <td className="p-3">
                <StatusBadge status={order.displayStatus} />
              </td>
              <td className="p-3">
                <Badge tone={order.payment.tone}>{order.payment.label}</Badge>
              </td>
              <td className="p-3">{order.deliveryRequested ? <Badge tone="blue">Delivery</Badge> : "—"}</td>
              <td className="p-3 text-right">
                <Link href={`/admin/orders/${order.id}`} className="text-blue text-sm font-medium">
                  View
                </Link>
              </td>
            </tr>
          ))}
          {orders.length === 0 && (
            <tr>
              <td colSpan={10} className="p-3 text-muted">
                No orders found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
