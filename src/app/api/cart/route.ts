import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/requireAuth";

const addToCartSchema = z.object({
  productId: z.string().uuid(),
  variantId: z.string().uuid().nullable().optional(),
  qty: z.number().int().min(1).default(1),
});

export async function POST(request: Request) {
  const { user, error } = await requireAuth();
  if (error) return error;

  const body = await request.json();
  const parsed = addToCartSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { productId, qty } = parsed.data;
  const variantId = parsed.data.variantId ?? null;

  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: { variants: true },
  });
  if (!product || product.visibility !== "ACTIVE") {
    return NextResponse.json({ error: "Product is not available" }, { status: 400 });
  }
  if (product.variants.length > 0 && !variantId) {
    return NextResponse.json({ error: "Please select a variant" }, { status: 400 });
  }

  const variant = variantId ? product.variants.find((v) => v.id === variantId) : null;
  if (variantId && !variant) {
    return NextResponse.json({ error: "Variant not found" }, { status: 400 });
  }

  const availableStock = variant ? variant.stockQty : product.stockQty;

  const existing = await prisma.cartItem.findFirst({
    where: { userId: user.id, productId, variantId },
  });

  const nextQty = (existing?.qty ?? 0) + qty;
  if (nextQty > availableStock) {
    return NextResponse.json({ error: `Only ${availableStock} in stock` }, { status: 400 });
  }

  const cartItem = existing
    ? await prisma.cartItem.update({ where: { id: existing.id }, data: { qty: nextQty } })
    : await prisma.cartItem.create({ data: { userId: user.id, productId, variantId, qty } });

  return NextResponse.json(cartItem, { status: 201 });
}
