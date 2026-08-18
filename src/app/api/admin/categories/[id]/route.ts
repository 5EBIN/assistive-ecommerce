import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/requirePermission";
import { logAdminAction } from "@/lib/auditLog";
import { categorySchema } from "@/lib/validation/catalog";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, error } = await requirePermission("category.manage");
  if (error) return error;

  const { id } = await params;
  const body = await request.json();
  const parsed = categorySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  if (parsed.data.parentId === id) {
    return NextResponse.json({ error: "A category cannot be its own parent" }, { status: 400 });
  }

  const category = await prisma.category.update({ where: { id }, data: parsed.data });
  await logAdminAction(user.id, "category.update", "Category", id, parsed.data);
  return NextResponse.json(category);
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, error } = await requirePermission("category.manage");
  if (error) return error;

  const { id } = await params;
  await prisma.category.delete({ where: { id } });
  await logAdminAction(user.id, "category.delete", "Category", id);
  return NextResponse.json({ success: true });
}
