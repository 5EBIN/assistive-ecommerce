import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { effectivePriceNpr } from "@/lib/pricing";
import { CartView } from "@/components/storefront/CartView";

export default async function CartPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?redirect=/cart");

  const items = await prisma.cartItem.findMany({
    where: { userId: user.id },
    include: { product: { include: { variants: true } }, variant: true },
    orderBy: { createdAt: "asc" },
  });

  const cartItems = items.map((item) => {
    const stock = item.variant ? item.variant.stockQty : item.product.stockQty;
    const unitPrice = item.variant?.priceNpr ?? effectivePriceNpr(item.product);
    return {
      id: item.id,
      productSlug: item.product.slug,
      productName: item.product.name,
      variantLabel: item.variant?.label ?? null,
      unitPriceNpr: unitPrice,
      qty: item.qty,
      availableStock: stock,
      available: item.product.visibility === "ACTIVE" && stock >= item.qty,
    };
  });

  return <CartView items={cartItems} />;
}
