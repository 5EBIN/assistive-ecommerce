import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/requirePermission";
import { logAdminAction } from "@/lib/auditLog";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { PRODUCT_IMAGES_BUCKET } from "@/lib/storage";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string; imageId: string }> }
) {
  const { user, error } = await requirePermission("product.edit");
  if (error) return error;

  const { id: productId, imageId } = await params;
  const image = await prisma.productImage.findUnique({ where: { id: imageId } });
  if (!image || image.productId !== productId) {
    return NextResponse.json({ error: "Image not found" }, { status: 404 });
  }

  const supabase = createSupabaseAdminClient();
  await supabase.storage.from(PRODUCT_IMAGES_BUCKET).remove([image.path]);
  await prisma.productImage.delete({ where: { id: imageId } });

  await logAdminAction(user.id, "product.image.delete", "Product", productId, { imageId });
  return NextResponse.json({ success: true });
}
