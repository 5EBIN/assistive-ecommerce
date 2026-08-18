import type { ProductCardData } from "@/components/storefront/ProductCard";
import { effectivePriceNpr } from "@/lib/pricing";

type CardSource = {
  id: string;
  slug: string;
  name: string;
  basePriceNpr: number;
  mrpNpr: number | null;
  onDeal: boolean;
  dealPriceNpr: number | null;
  dealEndsAt: Date | null;
  bestseller: boolean;
  stockQty: number;
  brand: { name: string } | null;
  variants: { stockQty: number }[];
  images: { url: string }[];
  reviews: { rating: number }[];
};

export function toProductCardData(p: CardSource): ProductCardData {
  const stock = p.variants.length > 0 ? p.variants.reduce((sum, v) => sum + v.stockQty, 0) : p.stockQty;
  const reviewCount = p.reviews.length;
  const avgRating = reviewCount > 0 ? p.reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount : null;
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    brandName: p.brand?.name ?? null,
    basePriceNpr: effectivePriceNpr(p),
    mrpNpr: p.mrpNpr,
    bestseller: p.bestseller,
    inStock: stock > 0,
    stockLabel: stock > 0 ? "In stock" : "Out of stock",
    avgRating,
    reviewCount,
    thumbnailUrl: p.images[0]?.url ?? null,
  };
}
