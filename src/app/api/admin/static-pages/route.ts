import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/requirePermission";
import { logAdminAction } from "@/lib/auditLog";
import { staticPageSchema } from "@/lib/validation/content";

export async function POST(request: Request) {
  const { user, error } = await requirePermission("content.manage");
  if (error) return error;

  const body = await request.json();
  const parsed = staticPageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const existing = await prisma.staticPage.findUnique({ where: { slug: parsed.data.slug } });
  if (existing) {
    return NextResponse.json({ error: "A page with this slug already exists" }, { status: 400 });
  }

  const page = await prisma.staticPage.create({ data: parsed.data });
  await logAdminAction(user.id, "staticPage.create", "StaticPage", page.id, parsed.data);
  return NextResponse.json(page, { status: 201 });
}
