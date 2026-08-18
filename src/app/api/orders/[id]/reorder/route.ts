import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/requireAuth";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, error } = await requireAuth();
  if (error) return error;

  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: { include: { product: { include: { variants: true } }, variant: true } } },
  });

  if (!order || order.userId !== user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  let added = 0;
  const skipped: string[] = [];

  for (const item of order.items) {
    const stock = item.variant ? item.variant.stockQty : item.product.stockQty;
    const available = item.product.visibility === "ACTIVE" && stock > 0;
    if (!available) {
      skipped.push(item.product.name);
      continue;
    }

    const qty = Math.min(item.qty, stock);
    const existing = await prisma.cartItem.findFirst({
      where: { userId: user.id, productId: item.productId, variantId: item.variantId },
    });

    if (existing) {
      const nextQty = Math.min(existing.qty + qty, stock);
      await prisma.cartItem.update({ where: { id: existing.id }, data: { qty: nextQty } });
    } else {
      await prisma.cartItem.create({
        data: { userId: user.id, productId: item.productId, variantId: item.variantId, qty },
      });
    }
    added++;
  }

  return NextResponse.json({ added, skipped });
}
