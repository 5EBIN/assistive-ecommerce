import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/requireAuth";
import { getTaxSettings } from "@/lib/settings";
import { effectivePriceNpr } from "@/lib/pricing";
import { checkoutSchema } from "@/lib/validation/checkout";

export async function POST(request: Request) {
  const { user, error } = await requireAuth();
  if (error) return error;

  const body = await request.json();
  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const cartItems = await prisma.cartItem.findMany({
    where: { userId: user.id },
    include: { product: { include: { variants: true } }, variant: true },
  });

  if (cartItems.length === 0) {
    return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
  }

  for (const item of cartItems) {
    const stock = item.variant ? item.variant.stockQty : item.product.stockQty;
    if (item.product.visibility !== "ACTIVE" || stock < item.qty) {
      return NextResponse.json(
        { error: "Some items in your cart are no longer available. Please update your cart." },
        { status: 400 }
      );
    }
  }

  const { taxEnabled, taxRate } = await getTaxSettings();

  const subtotalNpr = cartItems.reduce((sum, item) => {
    const unitPrice = item.variant?.priceNpr ?? effectivePriceNpr(item.product);
    return sum + unitPrice * item.qty;
  }, 0);
  const taxNpr = taxEnabled ? Math.round((subtotalNpr * taxRate) / 100) : 0;
  const totalNpr = subtotalNpr + taxNpr;

  const { deliveryRequested, delivery } = parsed.data;

  const order = await prisma.$transaction(async (tx) => {
    const created = await tx.order.create({
      data: {
        userId: user.id,
        subtotalNpr,
        taxNpr,
        totalNpr,
        deliveryRequested,
        items: {
          create: cartItems.map((item) => ({
            productId: item.productId,
            variantId: item.variantId,
            qty: item.qty,
            unitPriceNpr: item.variant?.priceNpr ?? effectivePriceNpr(item.product),
          })),
        },
        ...(deliveryRequested && delivery ? { delivery: { create: delivery } } : {}),
      },
    });

    await tx.cartItem.deleteMany({ where: { userId: user.id } });

    return created;
  });

  return NextResponse.json({ orderId: order.id }, { status: 201 });
}
