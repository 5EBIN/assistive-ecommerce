import { prisma } from "@/lib/prisma";

export type SearchResult = {
  id: string;
  name: string;
  slug: string;
  brandName: string | null;
  basePriceNpr: number;
  mrpNpr: number | null;
  bestseller: boolean;
  inStock: boolean;
  thumbnail: string | null;
};

type SearchRow = {
  id: string;
  name: string;
  slug: string;
  basePriceNpr: number;
  mrpNpr: number | null;
  bestseller: boolean;
  brandName: string | null;
  thumbnail: string | null;
  totalStock: number;
};

export async function searchProducts(q: string): Promise<SearchResult[]> {
  const rows = await prisma.$queryRaw<SearchRow[]>`
    SELECT
      p.id,
      p.name,
      p.slug,
      p."basePriceNpr",
      p."mrpNpr",
      p.bestseller,
      b.name as "brandName",
      (
        SELECT pi.url FROM "ProductImage" pi
        WHERE pi."productId" = p.id
        ORDER BY pi."sortOrder" ASC
        LIMIT 1
      ) as thumbnail,
      COALESCE(
        (SELECT SUM(pv."stockQty")::int FROM "ProductVariant" pv WHERE pv."productId" = p.id),
        p."stockQty"
      ) as "totalStock",
      ts_rank(p."searchVector", query) AS rank,
      similarity(p.name, ${q}) AS "trgmScore"
    FROM "Product" p
    CROSS JOIN plainto_tsquery('english', ${q}) query
    LEFT JOIN "Brand" b ON b.id = p."brandId"
    WHERE
      p.visibility = 'ACTIVE'
      AND (
        p."searchVector" @@ query
        OR similarity(p.name, ${q}) > 0.2
        OR similarity(b.name, ${q}) > 0.2
        OR EXISTS (
          SELECT 1 FROM "ProductSpec" ps
          WHERE ps."productId" = p.id AND ps.value ILIKE '%' || ${q} || '%'
        )
      )
    ORDER BY rank DESC, "trgmScore" DESC
    LIMIT 20
  `;

  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    slug: r.slug,
    brandName: r.brandName,
    basePriceNpr: r.basePriceNpr,
    mrpNpr: r.mrpNpr,
    bestseller: r.bestseller,
    inStock: r.totalStock > 0,
    thumbnail: r.thumbnail,
  }));
}

export type AutocompleteResult = {
  id: string;
  name: string;
  slug: string;
  basePriceNpr: number;
  brandName: string | null;
};

export async function autocompleteProducts(q: string): Promise<AutocompleteResult[]> {
  return prisma.$queryRaw<AutocompleteResult[]>`
    SELECT p.id, p.name, p.slug, p."basePriceNpr", b.name as "brandName"
    FROM "Product" p
    LEFT JOIN "Brand" b ON b.id = p."brandId"
    WHERE p.visibility = 'ACTIVE'
      AND (
        similarity(p.name, ${q}) > 0.2
        OR similarity(b.name, ${q}) > 0.2
        OR p.name ILIKE '%' || ${q} || '%'
      )
    ORDER BY similarity(p.name, ${q}) DESC
    LIMIT 5
  `;
}
