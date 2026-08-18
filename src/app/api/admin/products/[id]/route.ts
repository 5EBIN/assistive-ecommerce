import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/requirePermission";
import { logAdminAction } from "@/lib/auditLog";
import { productSchema } from "@/lib/validation/catalog";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, error } = await requirePermission("product.edit");
  if (error) return error;

  const { id } = await params;
  const body = await request.json();
  const parsed = productSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { variants, specs, ...productData } = parsed.data;
  const keepVariantIds = variants.filter((v) => v.id).map((v) => v.id as string);
  const keepAttributeIds = specs.map((s) => s.attributeId);

  await prisma.$transaction([
    prisma.product.update({ where: { id }, data: productData }),
    prisma.productVariant.deleteMany({
      where: { productId: id, id: { notIn: keepVariantIds } },
    }),
    prisma.productSpec.deleteMany({
      where: { productId: id, attributeId: { notIn: keepAttributeIds } },
    }),
    ...variants.map((v) =>
      v.id
        ? prisma.productVariant.update({
            where: { id: v.id },
            data: { sku: v.sku, label: v.label, priceNpr: v.priceNpr ?? null, stockQty: v.stockQty },
          })
        : prisma.productVariant.create({
            data: { productId: id, sku: v.sku, label: v.label, priceNpr: v.priceNpr ?? null, stockQty: v.stockQty },
          })
    ),
    ...specs.map((s) =>
      prisma.productSpec.upsert({
        where: { productId_attributeId: { productId: id, attributeId: s.attributeId } },
        update: { value: s.value },
        create: { productId: id, attributeId: s.attributeId, value: s.value },
      })
    ),
  ]);

  const updated = await prisma.product.findUnique({
    where: { id },
    include: { variants: true, specs: true },
  });
  await logAdminAction(user.id, "product.update", "Product", id);
  return NextResponse.json(updated);
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, error } = await requirePermission("product.delete");
  if (error) return error;

  const { id } = await params;
  await prisma.product.delete({ where: { id } });
  await logAdminAction(user.id, "product.delete", "Product", id);
  return NextResponse.json({ success: true });
}
