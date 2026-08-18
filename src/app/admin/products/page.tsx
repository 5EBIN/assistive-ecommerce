import Link from "next/link";
import { redirect } from "next/navigation";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { formatNpr } from "@/lib/format";
import { ProductsTableClient } from "@/components/admin/ProductsTableClient";

const FLAGS = [
  { value: "bestseller", label: "Bestseller" },
  { value: "featured", label: "Featured" },
  { value: "new", label: "New" },
  { value: "deal", label: "On deal" },
] as const;

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; flag?: string }>;
}) {
  const user = await getCurrentUser();
  if (!can(user, "product.view")) redirect("/admin/dashboard");

  const { q, category, flag } = await searchParams;

  const where: Prisma.ProductWhereInput = {
    ...(q ? { name: { contains: q, mode: "insensitive" } } : {}),
    ...(category ? { categoryId: category } : {}),
    ...(flag === "bestseller" ? { bestseller: true } : {}),
    ...(flag === "featured" ? { featured: true } : {}),
    ...(flag === "new" ? { isNew: true } : {}),
    ...(flag === "deal" ? { onDeal: true } : {}),
  };

  const [products, categories] = await Promise.all([
    prisma.product.findMany({
      where,
      include: { brand: true, category: true, variants: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);

  const rows = products.map((p) => ({
    id: p.id,
    name: p.name,
    sku: p.sku,
    categoryName: p.category.name,
    brandName: p.brand?.name ?? null,
    basePriceNpr: formatNpr(p.basePriceNpr),
    visibility: p.visibility,
    featured: p.featured,
    bestseller: p.bestseller,
    isNew: p.isNew,
    onDeal: p.onDeal,
    stockQty: p.stockQty,
    lowStockThreshold: p.lowStockThreshold,
    variantCount: p.variants.length,
  }));

  return (
    <main className="p-8">
      <div className="flex items-center justify-between mb-3">
        <h1 className="text-2xl font-bold text-ink">Products</h1>
        <div className="flex items-center gap-4">
          <Link href="/admin/brands" className="text-blue text-sm font-medium">
            Manage brands →
          </Link>
          <Link href="/admin/spec-attributes" className="text-blue text-sm font-medium">
            Manage spec attributes →
          </Link>
          {can(user, "product.create") && (
            <Link href="/admin/products/new" className="bg-blue text-white rounded px-4 py-2 text-sm font-semibold">
              New product
            </Link>
          )}
        </div>
      </div>

      <form method="get" className="bg-white border border-line rounded-lg p-4 mb-5 grid grid-cols-4 gap-3 text-sm">
        <div>
          <label className="block text-xs text-muted mb-1">Search</label>
          <input
            type="text"
            name="q"
            defaultValue={q ?? ""}
            placeholder="Product name"
            className="w-full border border-line rounded px-2 py-1.5"
          />
        </div>
        <div>
          <label className="block text-xs text-muted mb-1">Category</label>
          <select name="category" defaultValue={category ?? ""} className="w-full border border-line rounded px-2 py-1.5">
            <option value="">All</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-muted mb-1">Flag</label>
          <select name="flag" defaultValue={flag ?? ""} className="w-full border border-line rounded px-2 py-1.5">
            <option value="">All</option>
            {FLAGS.map((f) => (
              <option key={f.value} value={f.value}>
                {f.label}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-end gap-2">
          <button type="submit" className="bg-blue text-white rounded-lg px-4 py-2 font-semibold text-sm">
            Filter
          </button>
          <Link href="/admin/products" className="px-4 py-2 text-sm text-muted">
            Clear
          </Link>
        </div>
      </form>

      <ProductsTableClient
        products={rows}
        canEdit={can(user, "product.edit")}
        canCreate={can(user, "product.create")}
        canDelete={can(user, "product.delete")}
      />
    </main>
  );
}
