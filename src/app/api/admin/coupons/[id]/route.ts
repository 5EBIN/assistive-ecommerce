import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/requirePermission";
import { logAdminAction } from "@/lib/auditLog";
import { couponSchema } from "@/lib/validation/coupon";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, error } = await requirePermission("promotion.manage");
  if (error) return error;

  const { id } = await params;
  const body = await request.json();
  const parsed = couponSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const coupon = await prisma.coupon.update({ where: { id }, data: parsed.data });
  await logAdminAction(user.id, "coupon.update", "Coupon", id, parsed.data);
  return NextResponse.json(coupon);
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, error } = await requirePermission("promotion.manage");
  if (error) return error;

  const { id } = await params;
  await prisma.coupon.delete({ where: { id } });
  await logAdminAction(user.id, "coupon.delete", "Coupon", id);
  return NextResponse.json({ success: true });
}
