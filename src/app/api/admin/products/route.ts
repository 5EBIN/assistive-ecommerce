import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/requirePermission";
import { logAdminAction } from "@/lib/auditLog";
import { productSchema } from "@/lib/validation/catalog";

export async function POST(request: Request) {
  const { user, error } = await requirePermission("product.create");
  if (error) return error;

  const body = await request.json();
  const parsed = productSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { variants, specs, ...productData } = parsed.data;

  const product = await prisma.product.create({
    data: {
      ...productData,
      variants: {
        create: variants.map((v) => ({
          sku: v.sku,
          label: v.label,
          priceNpr: v.priceNpr ?? null,
          stockQty: v.stockQty,
        })),
      },
      specs: { create: specs },
    },
  });

  await logAdminAction(user.id, "product.create", "Product", product.id, { name: product.name, sku: product.sku });
  return NextResponse.json(product, { status: 201 });
}
