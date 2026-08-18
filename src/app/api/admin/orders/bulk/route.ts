import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/requirePermission";
import { logAdminAction } from "@/lib/auditLog";

const bulkSchema = z
  .object({
    ids: z.array(z.string().uuid()).min(1),
    status: z.enum(["PENDING", "PAID", "FAILED", "CANCELLED", "REFUNDED"]).optional(),
    fulfilmentStage: z.enum(["NOT_APPLICABLE", "PACKED", "OUT_FOR_DELIVERY", "DELIVERED"]).optional(),
  })
  .refine((data) => data.status !== undefined || data.fulfilmentStage !== undefined, {
    message: "status or fulfilmentStage is required",
  });

export async function PATCH(request: Request) {
  const { user, error } = await requirePermission("order.update");
  if (error) return error;

  const body = await request.json();
  const parsed = bulkSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const { ids, status, fulfilmentStage } = parsed.data;

  const result = await prisma.order.updateMany({
    where: { id: { in: ids } },
    data: {
      ...(status ? { status } : {}),
      ...(fulfilmentStage ? { fulfilmentStage } : {}),
    },
  });

  await logAdminAction(user.id, "order.bulk_status_update", "Order", undefined, { ids, status, fulfilmentStage });
  return NextResponse.json({ updated: result.count });
}
