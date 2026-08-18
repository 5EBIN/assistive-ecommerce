import type { OrderStatus, FulfilmentStage, PaymentStatus } from "@prisma/client";
import type { BadgeTone } from "@/components/admin/Badge";

const FULFILMENT_LABELS: Record<FulfilmentStage, string> = {
  NOT_APPLICABLE: "—",
  PACKED: "Packed",
  OUT_FOR_DELIVERY: "Out for delivery",
  DELIVERED: "Delivered",
};

export function getDisplayStatus(order: {
  status: OrderStatus;
  deliveryRequested: boolean;
  fulfilmentStage: FulfilmentStage;
}): string {
  if (order.deliveryRequested && order.fulfilmentStage !== "NOT_APPLICABLE") {
    return FULFILMENT_LABELS[order.fulfilmentStage];
  }
  return order.status;
}

export function getPaymentBadge(order: {
  status: OrderStatus;
  payment: { status: PaymentStatus } | null;
}): { label: string; tone: BadgeTone } {
  const status = order.payment?.status ?? (order.status === "PAID" ? "SUCCESS" : order.status === "FAILED" ? "FAILED" : "PENDING");
  if (status === "SUCCESS") return { label: "connectIPS", tone: "green" };
  if (status === "FAILED") return { label: "Failed", tone: "red" };
  return { label: "Pending", tone: "amber" };
}
