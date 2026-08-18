import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/requireAuth";
import { reviewSchema } from "@/lib/validation/review";

export async function POST(request: Request) {
  const { user, error } = await requireAuth();
  if (error) return error;

  const body = await request.json();
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const { productId, rating, body: reviewBody } = parsed.data;

  const purchased = await prisma.orderItem.findFirst({
    where: { productId, order: { userId: user.id, status: "PAID" } },
  });
  if (!purchased) {
    return NextResponse.json(
      { error: "You can only review products you've purchased" },
      { status: 403 }
    );
  }

  const review = await prisma.review.upsert({
    where: { productId_userId: { productId, userId: user.id } },
    create: { productId, userId: user.id, rating, body: reviewBody ?? null, approved: false },
    update: { rating, body: reviewBody ?? null, approved: false },
  });

  return NextResponse.json(review, { status: 201 });
}
