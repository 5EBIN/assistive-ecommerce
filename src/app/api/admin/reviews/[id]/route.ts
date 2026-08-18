import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/requirePermission";
import { logAdminAction } from "@/lib/auditLog";
import { adminReviewResponseSchema, adminReviewStatusSchema } from "@/lib/validation/review";

const patchSchema = z.union([adminReviewStatusSchema, adminReviewResponseSchema]);

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, error } = await requirePermission("review.moderate");
  if (error) return error;

  const { id } = await params;
  const body = await request.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const data =
    "approved" in parsed.data
      ? { approved: parsed.data.approved }
      : { adminResponse: parsed.data.adminResponse, adminResponseAt: parsed.data.adminResponse ? new Date() : null };

  const review = await prisma.review.update({ where: { id }, data });
  await logAdminAction(
    user.id,
    "approved" in parsed.data ? "review.moderate" : "review.respond",
    "Review",
    id,
    data
  );
  return NextResponse.json(review);
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, error } = await requirePermission("review.moderate");
  if (error) return error;

  const { id } = await params;
  await prisma.review.delete({ where: { id } });
  await logAdminAction(user.id, "review.delete", "Review", id);
  return NextResponse.json({ success: true });
}
