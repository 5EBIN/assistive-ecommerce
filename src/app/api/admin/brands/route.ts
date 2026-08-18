import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/requirePermission";
import { logAdminAction } from "@/lib/auditLog";
import { brandSchema } from "@/lib/validation/catalog";

export async function POST(request: Request) {
  const { user, error } = await requirePermission("brand.manage");
  if (error) return error;

  const body = await request.json();
  const parsed = brandSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const brand = await prisma.brand.create({ data: parsed.data });
  await logAdminAction(user.id, "brand.create", "Brand", brand.id, parsed.data);
  return NextResponse.json(brand, { status: 201 });
}
