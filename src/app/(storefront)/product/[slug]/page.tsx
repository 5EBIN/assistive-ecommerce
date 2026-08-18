import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { getTaxSettings } from "@/lib/settings";
import { formatDate } from "@/lib/format";
import { toProductCardData } from "@/lib/productCard";
import { effectivePriceNpr } from "@/lib/pricing";
import { BuyBox } from "@/components/storefront/BuyBox";
import { ProductTabs } from "@/components/storefront/ProductTabs";
import { ProductCard } from "@/components/storefront/ProductCard";
import { WriteReviewForm } from "@/components/storefront/WriteReviewForm";

type CategoryRow = { id: string; name: string; slug: string; parentId: string | null };

function buildBreadcrumbChain(categories: CategoryRow[], categoryId: string) {
  const chain: { name: string; slug: string }[] = [];
  let current = categories.find((c) => c.id === categoryId);
  while (current) {
    chain.unshift({ name: current.name, slug: current.slug });
    current = current.parentId ? categories.find((c) => c.id === current!.parentId) : undefined;
  }
  return chain;
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      brand: true,
      variants: true,
      images: { orderBy: { sortOrder: "asc" } },
      specs: { include: { attribute: true } },
      reviews: { where: { approved: true }, orderBy: { createdAt: "desc" }, include: { user: true } },
    },
  });

  if (!product || product.visibility !== "ACTIVE") notFound();

  const [allCategories, { taxEnabled }, currentUser] = await Promise.all([
    prisma.category.findMany(),
    getTaxSettings(),
    getCurrentUser(),
  ]);
  const breadcrumbChain = buildBreadcrumbChain(allCategories, product.categoryId);

  let hasPurchased = false;
  let myReview: { rating: number; body: string | null; approved: boolean } | null = null;
  if (currentUser) {
    const [purchase, review] = await Promise.all([
      prisma.orderItem.findFirst({
        where: { productId: product.id, order: { userId: currentUser.id, status: "PAID" } },
      }),
      prisma.review.findUnique({
        where: { productId_userId: { productId: product.id, userId: currentUser.id } },
      }),
    ]);
    hasPurchased = !!purchase;
    myReview = review ? { rating: review.rating, body: review.body, approved: review.approved } : null;
  }

  const reviewCount = product.reviews.length;
  const avgRating = reviewCount > 0 ? product.reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount : null;
  const ratingBreakdown = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: product.reviews.filter((r) => r.rating === star).length,
  }));

  const specGroups = new Map<string, { name: string; value: string }[]>();
  for (const s of product.specs) {
    const list = specGroups.get(s.attribute.group) ?? [];
    list.push({ name: s.attribute.name, value: s.value });
    specGroups.set(s.attribute.group, list);
  }

  const relatedProducts = await prisma.product.findMany({
    where: { categoryId: product.categoryId, visibility: "ACTIVE", id: { not: product.id } },
    include: {
      brand: true,
      variants: true,
      images: { orderBy: { sortOrder: "asc" }, take: 1 },
      reviews: { where: { approved: true }, select: { rating: true } },
    },
    orderBy: [{ bestseller: "desc" }, { createdAt: "desc" }],
    take: 4,
  });
  const relatedCards = relatedProducts.map(toProductCardData);

  return (
    <main className="max-w-[1440px] min-[1600px]:max-w-[1520px] mx-auto px-6 py-5">
      <div className="flex items-center gap-1.5 text-xs text-muted mb-4 flex-wrap">
        <Link href="/" className="hover:text-blue">
          Home
        </Link>
        {breadcrumbChain.map((c) => (
          <span key={c.slug} className="flex items-center gap-1.5">
            <span className="opacity-50">›</span>
            <Link href={`/category/${c.slug}`} className="hover:text-blue">
              {c.name}
            </Link>
          </span>
        ))}
        <span className="opacity-50">›</span>
        <span className="text-ink font-medium">{product.name}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.15fr_290px] gap-5 items-start">
        <div className="bg-white border border-line rounded-lg p-4">
          <div className="h-[330px] grid place-items-center text-7xl bg-[#fafbfc] rounded">
            {product.images[0] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={product.images[0].url} alt={product.name} className="max-h-full object-contain" />
            ) : (
              "📦"
            )}
          </div>
        </div>

        <div>
          {product.brand && (
            <div className="text-blue font-semibold text-sm uppercase tracking-wide">{product.brand.name}</div>
          )}
          <h1 className="text-xl font-bold leading-snug my-1.5">{product.name}</h1>
          <div className="flex items-center gap-3.5 text-sm text-muted mb-3.5 flex-wrap">
            {reviewCount > 0 ? (
              <span>
                <span className="text-accent-amber">★★★★★</span> {avgRating?.toFixed(1)}
              </span>
            ) : (
              <span>No ratings yet</span>
            )}
            {reviewCount > 0 && <span>{reviewCount} ratings</span>}
          </div>

          {product.highlights.length > 0 && (
            <div className="my-4">
              <h4 className="text-sm font-bold mb-2">Highlights</h4>
              <ul className="space-y-1.5 text-sm text-[#37434f]">
                {product.highlights.map((h, i) => (
                  <li key={i} className="flex gap-2 items-start">
                    <span className="text-accent-green font-bold">✓</span> {h}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {product.warrantyText && <div className="text-sm text-muted">Warranty: {product.warrantyText}</div>}
        </div>

        <BuyBox
          productId={product.id}
          basePriceNpr={effectivePriceNpr(product)}
          mrpNpr={product.mrpNpr}
          variants={product.variants}
          productStockQty={product.stockQty}
          taxEnabled={taxEnabled}
        />
      </div>

      <ProductTabs
        reviewCount={reviewCount}
        specsPanel={
          specGroups.size === 0 ? (
            <p className="text-muted text-sm">No specifications listed yet.</p>
          ) : (
            Array.from(specGroups.entries()).map(([group, rows]) => (
              <div key={group} className="mb-6 last:mb-0">
                <h4 className="text-sm font-bold text-blue mb-2.5 pb-1.5 border-b border-line">{group}</h4>
                <table className="w-full">
                  <tbody>
                    {rows.map((row) => (
                      <tr key={row.name} className="border-b border-[#f0f3f6]">
                        <td className="py-2 px-1.5 text-sm text-muted w-60 align-top">{row.name}</td>
                        <td className="py-2 px-1.5 text-sm text-ink font-medium align-top">{row.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))
          )
        }
        descriptionPanel={
          <p className="text-sm text-[#37434f] leading-7">{product.description ?? "No description yet."}</p>
        }
        reviewsPanel={
          <div className="grid grid-cols-1 md:grid-cols-[230px_1fr] gap-7">
            <div className="text-center">
              <div className="text-5xl font-extrabold">{avgRating?.toFixed(1) ?? "—"}</div>
              <div className="text-accent-amber text-lg my-1.5">★★★★★</div>
              <div className="text-xs text-muted">{reviewCount} verified ratings</div>
              {ratingBreakdown.map(({ star, count }) => (
                <div key={star} className="flex items-center gap-2 text-xs mt-1.5">
                  {star}★
                  <div className="flex-1 h-1.5 bg-[#eef1f5] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-accent-amber"
                      style={{ width: reviewCount > 0 ? `${(count / reviewCount) * 100}%` : "0%" }}
                    />
                  </div>
                  {count}
                </div>
              ))}
            </div>
            <div>
              {product.reviews.length === 0 ? (
                <p className="text-muted text-sm">No reviews yet.</p>
              ) : (
                product.reviews.map((r) => (
                  <div key={r.id} className="border-b border-line py-3.5 first:pt-0">
                    <div className="flex justify-between mb-1">
                      <span className="font-semibold text-sm">{r.user.name ?? "Anonymous"}</span>
                      <span className="text-xs text-muted">{formatDate(r.createdAt)}</span>
                    </div>
                    <div className="text-accent-amber text-xs mb-1">
                      {"★".repeat(r.rating)}
                      {"☆".repeat(5 - r.rating)}
                    </div>
                    {r.body && <p className="text-sm text-[#37434f]">{r.body}</p>}
                    {r.adminResponse && (
                      <div className="mt-2 ml-3 pl-3 border-l-2 border-blue text-sm">
                        <span className="font-semibold text-blue">Store response: </span>
                        <span className="text-[#37434f]">{r.adminResponse}</span>
                      </div>
                    )}
                  </div>
                ))
              )}
              <WriteReviewForm
                productId={product.id}
                isLoggedIn={!!currentUser}
                hasPurchased={hasPurchased}
                existingReview={myReview}
              />
            </div>
          </div>
        }
      />

      {relatedCards.length > 0 && (
        <section className="mt-8">
          <h2 className="text-lg font-bold text-ink mb-4">Frequently bought together</h2>
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {relatedCards.map((c) => (
              <ProductCard key={c.id} product={c} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
