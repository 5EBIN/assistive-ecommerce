import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/requirePermission";
import { logAdminAction } from "@/lib/auditLog";
import { categorySchema } from "@/lib/validation/catalog";

export async function POST(request: Request) {
  const { user, error } = await requirePermission("category.manage");
  if (error) return error;

  const body = await request.json();
  const parsed = categorySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const category = await prisma.category.create({ data: parsed.data });
  await logAdminAction(user.id, "category.create", "Category", category.id, parsed.data);
  return NextResponse.json(category, { status: 201 });
}
