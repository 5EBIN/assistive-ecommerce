import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/requireAuth";

const updateSchema = z.object({ qty: z.number().int().min(1) });

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, error } = await requireAuth();
  if (error) return error;

  const { id } = await params;
  const body = await request.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const item = await prisma.cartItem.findUnique({
    where: { id },
    include: { product: true, variant: true },
  });
  if (!item || item.userId !== user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const availableStock = item.variant ? item.variant.stockQty : item.product.stockQty;
  if (parsed.data.qty > availableStock) {
    return NextResponse.json({ error: `Only ${availableStock} in stock` }, { status: 400 });
  }

  const updated = await prisma.cartItem.update({ where: { id }, data: { qty: parsed.data.qty } });
  return NextResponse.json(updated);
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, error } = await requireAuth();
  if (error) return error;

  const { id } = await params;
  const item = await prisma.cartItem.findUnique({ where: { id } });
  if (!item || item.userId !== user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await prisma.cartItem.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
