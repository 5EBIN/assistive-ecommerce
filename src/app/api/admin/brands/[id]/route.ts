import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/requirePermission";
import { logAdminAction } from "@/lib/auditLog";
import { brandSchema } from "@/lib/validation/catalog";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, error } = await requirePermission("brand.manage");
  if (error) return error;

  const { id } = await params;
  const body = await request.json();
  const parsed = brandSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const brand = await prisma.brand.update({ where: { id }, data: parsed.data });
  await logAdminAction(user.id, "brand.update", "Brand", id, parsed.data);
  return NextResponse.json(brand);
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, error } = await requirePermission("brand.manage");
  if (error) return error;

  const { id } = await params;
  await prisma.brand.delete({ where: { id } });
  await logAdminAction(user.id, "brand.delete", "Brand", id);
  return NextResponse.json({ success: true });
}
