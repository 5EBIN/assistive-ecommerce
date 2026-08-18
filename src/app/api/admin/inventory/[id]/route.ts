import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/requirePermission";
import { logAdminAction } from "@/lib/auditLog";

const inventorySchema = z.object({
  type: z.enum(["product", "variant"]),
  stockQty: z.number().int().min(0),
  lowStockThreshold: z.number().int().min(0),
});

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, error } = await requirePermission("inventory.manage");
  if (error) return error;

  const { id } = await params;
  const body = await request.json();
  const parsed = inventorySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const { type, stockQty, lowStockThreshold } = parsed.data;

  if (type === "variant") {
    await prisma.productVariant.update({ where: { id }, data: { stockQty, lowStockThreshold } });
  } else {
    await prisma.product.update({ where: { id }, data: { stockQty, lowStockThreshold } });
  }

  await logAdminAction(user.id, "inventory.stock_update", type === "variant" ? "ProductVariant" : "Product", id, {
    stockQty,
    lowStockThreshold,
  });
  return NextResponse.json({ success: true });
}
