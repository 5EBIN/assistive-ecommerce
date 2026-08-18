import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/requirePermission";
import { logAdminAction } from "@/lib/auditLog";

const stockSchema = z.object({
  variantId: z.string().uuid().optional(),
  stockQty: z.number().int().min(0),
});

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, error } = await requirePermission("product.edit");
  if (error) return error;

  const { id } = await params;
  const body = await request.json();
  const parsed = stockSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const { variantId, stockQty } = parsed.data;

  if (variantId) {
    const variant = await prisma.productVariant.findUnique({ where: { id: variantId } });
    if (!variant || variant.productId !== id) {
      return NextResponse.json({ error: "Variant not found on this product" }, { status: 404 });
    }
    await prisma.productVariant.update({ where: { id: variantId }, data: { stockQty } });
  } else {
    await prisma.product.update({ where: { id }, data: { stockQty } });
  }

  await logAdminAction(user.id, "product.stock_update", "Product", id, { variantId, stockQty });
  return NextResponse.json({ success: true });
}
