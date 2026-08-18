import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/requirePermission";
import { logAdminAction } from "@/lib/auditLog";
import { couponSchema } from "@/lib/validation/coupon";

export async function POST(request: Request) {
  const { user, error } = await requirePermission("promotion.manage");
  if (error) return error;

  const body = await request.json();
  const parsed = couponSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const coupon = await prisma.coupon.create({ data: parsed.data });
  await logAdminAction(user.id, "coupon.create", "Coupon", coupon.id, parsed.data);
  return NextResponse.json(coupon, { status: 201 });
}
