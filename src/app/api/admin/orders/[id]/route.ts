import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/requirePermission";
import { logAdminAction } from "@/lib/auditLog";

const updateSchema = z
  .object({
    status: z.enum(["PENDING", "PAID", "FAILED", "CANCELLED", "REFUNDED"]).optional(),
    fulfilmentStage: z.enum(["NOT_APPLICABLE", "PACKED", "OUT_FOR_DELIVERY", "DELIVERED"]).optional(),
  })
  .refine((data) => data.status !== undefined || data.fulfilmentStage !== undefined, {
    message: "status or fulfilmentStage is required",
  });

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, error } = await requirePermission("order.update");
  if (error) return error;

  const { id } = await params;
  const body = await request.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const existing = await prisma.order.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const { status, fulfilmentStage } = parsed.data;
  const order = await prisma.order.update({
    where: { id },
    data: {
      ...(status ? { status } : {}),
      ...(fulfilmentStage ? { fulfilmentStage } : {}),
    },
  });

  if (status) {
    await logAdminAction(user.id, "order.status.update", "Order", id, { from: existing.status, to: status });
  }
  if (fulfilmentStage) {
    await logAdminAction(user.id, "order.fulfilment.update", "Order", id, {
      from: existing.fulfilmentStage,
      to: fulfilmentStage,
    });
  }
  return NextResponse.json(order);
}
