export function effectivePriceNpr(product: {
  basePriceNpr: number;
  onDeal: boolean;
  dealPriceNpr: number | null;
  dealEndsAt: Date | null;
}): number {
  if (product.onDeal && product.dealPriceNpr != null && (!product.dealEndsAt || product.dealEndsAt > new Date())) {
    return product.dealPriceNpr;
  }
  return product.basePriceNpr;
}
