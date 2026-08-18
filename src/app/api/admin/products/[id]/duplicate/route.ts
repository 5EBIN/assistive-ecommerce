import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/requirePermission";
import { logAdminAction } from "@/lib/auditLog";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, error } = await requirePermission("product.create");
  if (error) return error;

  const { id } = await params;
  const original = await prisma.product.findUnique({
    where: { id },
    include: { variants: true, specs: true },
  });
  if (!original) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const suffix = `-copy-${randomUUID().slice(0, 6)}`;

  const duplicate = await prisma.product.create({
    data: {
      sku: `${original.sku}${suffix}`,
      name: `${original.name} (Copy)`,
      slug: `${original.slug}${suffix}`,
      description: original.description,
      brandId: original.brandId,
      categoryId: original.categoryId,
      basePriceNpr: original.basePriceNpr,
      mrpNpr: original.mrpNpr,
      warrantyText: original.warrantyText,
      highlights: original.highlights,
      stockQty: original.stockQty,
      lowStockThreshold: original.lowStockThreshold,
      featured: false,
      bestseller: false,
      isNew: false,
      onDeal: false,
      visibility: "DRAFT",
      variants: {
        create: original.variants.map((v) => ({
          sku: `${v.sku}${suffix}`,
          label: v.label,
          priceNpr: v.priceNpr,
          stockQty: v.stockQty,
          lowStockThreshold: v.lowStockThreshold,
        })),
      },
      specs: {
        create: original.specs.map((s) => ({ attributeId: s.attributeId, value: s.value })),
      },
    },
  });

  await logAdminAction(user.id, "product.duplicate", "Product", duplicate.id, { sourceId: id });
  return NextResponse.json(duplicate, { status: 201 });
}
