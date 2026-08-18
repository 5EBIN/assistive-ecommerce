import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/requirePermission";
import { logAdminAction } from "@/lib/auditLog";

const dealToggleSchema = z.object({ onDeal: z.boolean() });

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, error } = await requirePermission("product.edit");
  if (error) return error;

  const { id } = await params;
  const body = await request.json();
  const parsed = dealToggleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const product = await prisma.product.update({ where: { id }, data: { onDeal: parsed.data.onDeal } });
  await logAdminAction(user.id, "product.deal_toggle", "Product", id, { onDeal: parsed.data.onDeal });
  return NextResponse.json(product);
}
