import { prisma } from "@/lib/prisma";

// Column-to-column comparisons (stockQty <= lowStockThreshold) aren't expressible in
// Prisma's where DSL, but are trivial in raw SQL — used here instead of fetch-then-filter.
export async function getLowStockCount(): Promise<number> {
  const [products, variants] = await Promise.all([
    prisma.$queryRaw<{ count: bigint }[]>`
      SELECT COUNT(*)::bigint AS count FROM "Product" p
      WHERE p."visibility" = 'ACTIVE'
        AND NOT EXISTS (SELECT 1 FROM "ProductVariant" v WHERE v."productId" = p.id)
        AND p."stockQty" <= p."lowStockThreshold"
    `,
    prisma.$queryRaw<{ count: bigint }[]>`
      SELECT COUNT(*)::bigint AS count FROM "ProductVariant" v
      JOIN "Product" p ON p.id = v."productId"
      WHERE p."visibility" = 'ACTIVE'
        AND v."stockQty" <= v."lowStockThreshold"
    `,
  ]);
  return Number(products[0]?.count ?? 0) + Number(variants[0]?.count ?? 0);
}
