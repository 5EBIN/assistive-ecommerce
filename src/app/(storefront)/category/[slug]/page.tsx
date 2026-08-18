import { notFound } from "next/navigation";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ProductCard, type ProductCardData } from "@/components/storefront/ProductCard";
import { FilterSidebar, type BrandFacet, type SpecFacetGroup } from "@/components/storefront/FilterSidebar";
import { SortSelect } from "@/components/storefront/SortSelect";
import { Pagination } from "@/components/storefront/Pagination";
import { toProductCardData } from "@/lib/productCard";

const PAGE_SIZE = 12;

function collectDescendantIds(categories: { id: string; parentId: string | null }[], rootId: string): string[] {
  const ids = [rootId];
  let added = true;
  while (added) {
    added = false;
    for (const c of categories) {
      if (c.parentId && ids.includes(c.parentId) && !ids.includes(c.id)) {
        ids.push(c.id);
        added = true;
      }
    }
  }
  return ids;
}

function numberParam(value: string | undefined): number | undefined {
  if (value === undefined) return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
}

export default async function CategoryListingPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const sp = await searchParams;

  const allCategories = await prisma.category.findMany();
  let category = null;
  let categoryIds: string[] | null = null;

  if (slug !== "all") {
    category = allCategories.find((c) => c.slug === slug) ?? null;
    if (!category) notFound();
    categoryIds = collectDescendantIds(allCategories, category.id);
  }

  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const selectedBrandSlugs = typeof sp.brand === "string" ? sp.brand.split(",").filter(Boolean) : [];
  const minPrice = numberParam(typeof sp.minPrice === "string" ? sp.minPrice : undefined);
  const maxPrice = numberParam(typeof sp.maxPrice === "string" ? sp.maxPrice : undefined);
  const rating = numberParam(typeof sp.rating === "string" ? sp.rating : undefined);
  const sort = typeof sp.sort === "string" ? sp.sort : "relevance";
  const page = Math.max(1, numberParam(typeof sp.page === "string" ? sp.page : undefined) ?? 1);

  const selectedSpecs: Record<string, string[]> = {};
  for (const [key, value] of Object.entries(sp)) {
    if (key.startsWith("spec_") && typeof value === "string") {
      selectedSpecs[key.slice(5)] = value.split(",").filter(Boolean);
    }
  }

  const allBrands = await prisma.brand.findMany();
  const selectedBrandIds = allBrands.filter((b) => selectedBrandSlugs.includes(b.slug)).map((b) => b.id);

  const baseWhere: Prisma.ProductWhereInput = {
    visibility: "ACTIVE",
    ...(categoryIds ? { categoryId: { in: categoryIds } } : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { description: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  // Facet counts reflect the category + search scope only, not the other selected filters.
  const facetProducts = await prisma.product.findMany({
    where: baseWhere,
    select: {
      brand: { select: { name: true, slug: true } },
      specs: { select: { attributeId: true, value: true, attribute: { select: { name: true } } } },
    },
  });

  const brandFacetMap = new Map<string, BrandFacet>();
  for (const p of facetProducts) {
    if (!p.brand) continue;
    const existing = brandFacetMap.get(p.brand.slug);
    if (existing) existing.count += 1;
    else brandFacetMap.set(p.brand.slug, { slug: p.brand.slug, name: p.brand.name, count: 1 });
  }
  const brandFacets = Array.from(brandFacetMap.values()).sort((a, b) => b.count - a.count);

  const specFacetMap = new Map<string, SpecFacetGroup>();
  for (const p of facetProducts) {
    for (const s of p.specs) {
      let group = specFacetMap.get(s.attributeId);
      if (!group) {
        group = { attributeId: s.attributeId, name: s.attribute.name, values: [] };
        specFacetMap.set(s.attributeId, group);
      }
      const existingValue = group.values.find((v) => v.value === s.value);
      if (existingValue) existingValue.count += 1;
      else group.values.push({ value: s.value, count: 1 });
    }
  }
  const specFacetGroups = Array.from(specFacetMap.values());

  const where: Prisma.ProductWhereInput = {
    ...baseWhere,
    ...(selectedBrandIds.length ? { brandId: { in: selectedBrandIds } } : {}),
    ...(minPrice !== undefined ? { basePriceNpr: { gte: minPrice } } : {}),
    ...(maxPrice !== undefined ? { basePriceNpr: { lte: maxPrice } } : {}),
    ...(Object.keys(selectedSpecs).length
      ? {
          AND: Object.entries(selectedSpecs).map(([attributeId, values]) => ({
            specs: { some: { attributeId, value: { in: values } } },
          })),
        }
      : {}),
  };

  const orderBy: Prisma.ProductOrderByWithRelationInput =
    sort === "price_asc"
      ? { basePriceNpr: "asc" }
      : sort === "price_desc"
        ? { basePriceNpr: "desc" }
        : { createdAt: "desc" };

  const matchingProducts = await prisma.product.findMany({
    where,
    include: {
      brand: true,
      variants: true,
      images: { orderBy: { sortOrder: "asc" }, take: 1 },
      reviews: { where: { approved: true }, select: { rating: true } },
    },
    orderBy,
  });

  let cards: ProductCardData[] = matchingProducts.map(toProductCardData);

  if (rating !== undefined) {
    cards = cards.filter((c) => (c.avgRating ?? 0) >= rating);
  }
  if (sort === "rating") {
    cards = [...cards].sort((a, b) => (b.avgRating ?? 0) - (a.avgRating ?? 0));
  }

  const totalResults = cards.length;
  const totalPages = Math.max(1, Math.ceil(totalResults / PAGE_SIZE));
  const pagedCards = cards.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const title = category ? category.name : q ? `Search results for "${q}"` : "All Products";

  const currentSearchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(sp)) {
    if (typeof value === "string") currentSearchParams.set(key, value);
  }

  return (
    <main className="max-w-[1440px] min-[1600px]:max-w-[1520px] mx-auto px-6 py-5">
      <div className="grid grid-cols-[300px_1fr] gap-6 items-start">
        <FilterSidebar
          brands={brandFacets}
          specGroups={specFacetGroups}
          selectedBrands={selectedBrandSlugs}
          selectedMinPrice={minPrice}
          selectedMaxPrice={maxPrice}
          selectedRating={rating}
          selectedSpecs={selectedSpecs}
        />
        <section>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-xl font-bold text-ink">{title}</h1>
              <div className="text-muted text-xs mt-0.5">{totalResults} results</div>
            </div>
            <SortSelect value={sort} />
          </div>

          {pagedCards.length === 0 ? (
            <div className="bg-white border border-line rounded-lg p-10 text-center text-muted">
              No products found. Try adjusting your filters.
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {pagedCards.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}

          <Pagination
            basePath={`/category/${slug}`}
            searchParams={currentSearchParams}
            page={page}
            totalPages={totalPages}
          />
        </section>
      </div>
    </main>
  );
}
