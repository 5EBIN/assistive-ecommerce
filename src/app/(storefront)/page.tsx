import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { type ProductCardData } from "@/components/storefront/ProductCard";
import { ProductRail } from "@/components/storefront/ProductRail";
import { BannerCarousel } from "@/components/storefront/BannerCarousel";
import { toProductCardData } from "@/lib/productCard";

function discountPct(card: ProductCardData) {
  if (!card.mrpNpr || card.mrpNpr <= card.basePriceNpr) return 0;
  return Math.round(((card.mrpNpr - card.basePriceNpr) / card.mrpNpr) * 100);
}

export default async function HomePage() {
  const [banners, activeProducts] = await Promise.all([
    prisma.banner.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } }),
    prisma.product.findMany({
      where: { visibility: "ACTIVE" },
      include: {
        brand: true,
        variants: true,
        images: { orderBy: { sortOrder: "asc" }, take: 1 },
        reviews: { where: { approved: true }, select: { rating: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const heroBanners = banners.filter((b) => b.region === "HERO");
  const secondaryBanners = banners.filter((b) => b.region === "SECONDARY");
  const promoBanners = banners.filter((b) => b.region === "PROMO");

  // Rail membership is admin-flag-gated, not inferred — most sales happen offline, so the
  // storefront is a curated catalogue and price/createdAt only order within the flagged set.
  const dealProducts = activeProducts.filter((p) => p.onDeal);
  const bestsellerProducts = activeProducts.filter((p) => p.bestseller);
  const newProducts = activeProducts.filter((p) => p.isNew);
  const featuredProducts = activeProducts.filter((p) => p.featured);

  const cards = activeProducts.map(toProductCardData);
  const deals = dealProducts
    .map(toProductCardData)
    .sort((a, b) => discountPct(b) - discountPct(a))
    .slice(0, 12);
  const bestsellers = bestsellerProducts.map(toProductCardData).slice(0, 12);
  const newest = newProducts.map(toProductCardData).slice(0, 12);
  const featured = featuredProducts.map(toProductCardData).slice(0, 12);

  return (
    <main className="max-w-[1440px] min-[1600px]:max-w-[1520px] mx-auto px-6 py-6 w-full">
      {heroBanners.length > 0 && (
        <section className="mb-4">
          <BannerCarousel banners={heroBanners} heightClassName="h-[260px] md:h-[320px]" />
        </section>
      )}

      {secondaryBanners.length > 0 && (
        <section className="mb-6">
          <BannerCarousel banners={secondaryBanners} heightClassName="h-[160px] md:h-[180px]" />
        </section>
      )}

      {promoBanners.length > 0 && (
        <section className="mb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {promoBanners.map((banner) => {
            const img = (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={banner.imageUrl}
                alt={banner.title}
                className="w-full h-[160px] object-cover rounded-xl"
              />
            );
            return banner.linkUrl ? (
              <Link key={banner.id} href={banner.linkUrl}>
                {img}
              </Link>
            ) : (
              <div key={banner.id}>{img}</div>
            );
          })}
        </section>
      )}

      {deals.length > 0 && <DealSection tag="TODAY'S DEALS" title="Best price electronics" cards={deals} />}

      {bestsellers.length > 0 && <DealSection title="Bestsellers" cards={bestsellers} />}

      {featured.length > 0 && <DealSection title="Featured" cards={featured} />}

      {newest.length > 0 && <DealSection title="New arrivals" cards={newest} />}

      {cards.length === 0 && (
        <div className="bg-white border border-line rounded-lg p-10 text-center text-muted">
          No products published yet.
        </div>
      )}
    </main>
  );
}

function DealSection({ tag, title, cards }: { tag?: string; title: string; cards: ProductCardData[] }) {
  return (
    <section className="bg-white border border-line rounded-xl py-4 px-2 mb-5">
      <div className="mb-3.5 px-2">
        <h2 className="text-base font-bold text-ink flex items-center gap-2">
          {tag && (
            <span className="text-[11px] font-bold text-white bg-sale px-2 py-[3px] rounded tracking-[0.3px]">
              {tag}
            </span>
          )}
          {title}
        </h2>
      </div>
      <ProductRail cards={cards} />
    </section>
  );
}
