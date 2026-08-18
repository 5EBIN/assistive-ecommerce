import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { getTaxSettings } from "@/lib/settings";
import { effectivePriceNpr } from "@/lib/pricing";
import { CheckoutForm } from "@/components/storefront/CheckoutForm";

export default async function CheckoutPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?redirect=/checkout");

  const cartItems = await prisma.cartItem.findMany({
    where: { userId: user.id },
    include: { product: { include: { variants: true } }, variant: true },
    orderBy: { createdAt: "asc" },
  });

  if (cartItems.length === 0) redirect("/cart");

  const lines = cartItems.map((item) => {
    const stock = item.variant ? item.variant.stockQty : item.product.stockQty;
    const unitPrice = item.variant?.priceNpr ?? effectivePriceNpr(item.product);
    return {
      id: item.id,
      name: item.product.name,
      variantLabel: item.variant?.label ?? null,
      qty: item.qty,
      unitPriceNpr: unitPrice,
      available: item.product.visibility === "ACTIVE" && stock >= item.qty,
    };
  });

  if (lines.some((l) => !l.available)) redirect("/cart");

  const subtotalNpr = lines.reduce((sum, l) => sum + l.unitPriceNpr * l.qty, 0);
  const { taxEnabled, taxRate } = await getTaxSettings();
  const taxNpr = taxEnabled ? Math.round((subtotalNpr * taxRate) / 100) : 0;
  const totalNpr = subtotalNpr + taxNpr;

  return (
    <CheckoutForm
      lines={lines}
      subtotalNpr={subtotalNpr}
      taxEnabled={taxEnabled}
      taxNpr={taxNpr}
      totalNpr={totalNpr}
      defaultContactName={user.name ?? ""}
      defaultContactPhone={user.phone ?? ""}
    />
  );
}
