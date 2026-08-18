import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/requirePermission";
import { logAdminAction } from "@/lib/auditLog";
import { specAttributeSchema } from "@/lib/validation/catalog";

export async function POST(request: Request) {
  const { user, error } = await requirePermission("spec.manage");
  if (error) return error;

  const body = await request.json();
  const parsed = specAttributeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const attribute = await prisma.specAttribute.create({ data: parsed.data });
  await logAdminAction(user.id, "specAttribute.create", "SpecAttribute", attribute.id, parsed.data);
  return NextResponse.json(attribute, { status: 201 });
}
