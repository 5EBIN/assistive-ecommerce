import { NextResponse } from "next/server";
import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/requirePermission";
import { logAdminAction } from "@/lib/auditLog";

const ACTIONS = [
  "VISIBILITY_ACTIVE",
  "VISIBILITY_DRAFT",
  "VISIBILITY_OUT_OF_STOCK",
  "FLAG_BESTSELLER_ON",
  "FLAG_BESTSELLER_OFF",
  "FLAG_FEATURED_ON",
  "FLAG_FEATURED_OFF",
] as const;

const bulkSchema = z.object({
  ids: z.array(z.string().uuid()).min(1),
  action: z.enum(ACTIONS),
});

const ACTION_DATA: Record<(typeof ACTIONS)[number], Prisma.ProductUpdateManyMutationInput> = {
  VISIBILITY_ACTIVE: { visibility: "ACTIVE" },
  VISIBILITY_DRAFT: { visibility: "DRAFT" },
  VISIBILITY_OUT_OF_STOCK: { visibility: "OUT_OF_STOCK" },
  FLAG_BESTSELLER_ON: { bestseller: true },
  FLAG_BESTSELLER_OFF: { bestseller: false },
  FLAG_FEATURED_ON: { featured: true },
  FLAG_FEATURED_OFF: { featured: false },
};

export async function PATCH(request: Request) {
  const { user, error } = await requirePermission("product.edit");
  if (error) return error;

  const body = await request.json();
  const parsed = bulkSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const { ids, action } = parsed.data;

  const result = await prisma.product.updateMany({
    where: { id: { in: ids } },
    data: ACTION_DATA[action],
  });

  await logAdminAction(user.id, "product.bulk_update", "Product", undefined, { ids, action });
  return NextResponse.json({ updated: result.count });
}
