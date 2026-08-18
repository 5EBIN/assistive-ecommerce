import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/requirePermission";
import { logAdminAction } from "@/lib/auditLog";
import { specAttributeSchema } from "@/lib/validation/catalog";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, error } = await requirePermission("spec.manage");
  if (error) return error;

  const { id } = await params;
  const body = await request.json();
  const parsed = specAttributeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const attribute = await prisma.specAttribute.update({ where: { id }, data: parsed.data });
  await logAdminAction(user.id, "specAttribute.update", "SpecAttribute", id, parsed.data);
  return NextResponse.json(attribute);
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, error } = await requirePermission("spec.manage");
  if (error) return error;

  const { id } = await params;
  await prisma.specAttribute.delete({ where: { id } });
  await logAdminAction(user.id, "specAttribute.delete", "SpecAttribute", id);
  return NextResponse.json({ success: true });
}
