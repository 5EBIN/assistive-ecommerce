import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/requirePermission";
import { logAdminAction } from "@/lib/auditLog";
import { staticPageSchema } from "@/lib/validation/content";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, error } = await requirePermission("content.manage");
  if (error) return error;

  const { id } = await params;
  const body = await request.json();
  const parsed = staticPageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const existing = await prisma.staticPage.findUnique({ where: { slug: parsed.data.slug } });
  if (existing && existing.id !== id) {
    return NextResponse.json({ error: "A page with this slug already exists" }, { status: 400 });
  }

  const page = await prisma.staticPage.update({ where: { id }, data: parsed.data });
  await logAdminAction(user.id, "staticPage.update", "StaticPage", id, parsed.data);
  return NextResponse.json(page);
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, error } = await requirePermission("content.manage");
  if (error) return error;

  const { id } = await params;
  await prisma.staticPage.delete({ where: { id } });
  await logAdminAction(user.id, "staticPage.delete", "StaticPage", id);
  return NextResponse.json({ success: true });
}
