import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/requirePermission";
import { logAdminAction } from "@/lib/auditLog";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import {
  ensureProductImagesBucket,
  PRODUCT_IMAGES_BUCKET,
  ALLOWED_IMAGE_TYPES as ALLOWED_TYPES,
  MAX_IMAGE_SIZE as MAX_SIZE,
} from "@/lib/storage";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, error } = await requirePermission("product.edit");
  if (error) return error;

  const { id: productId } = await params;
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const formData = await request.formData();
  const files = formData.getAll("files").filter((f): f is File => f instanceof File);
  if (files.length === 0) {
    return NextResponse.json({ error: "No files provided" }, { status: 400 });
  }
  for (const file of files) {
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json({ error: `Unsupported file type: ${file.type}` }, { status: 400 });
    }
    if (file.size > MAX_SIZE) {
      return NextResponse.json({ error: `${file.name} exceeds the 5MB limit` }, { status: 400 });
    }
  }

  await ensureProductImagesBucket();
  const supabase = createSupabaseAdminClient();

  const maxSortOrder = await prisma.productImage.aggregate({
    where: { productId },
    _max: { sortOrder: true },
  });
  let nextSortOrder = (maxSortOrder._max.sortOrder ?? -1) + 1;

  const created = [];
  for (const file of files) {
    const ext = file.name.split(".").pop() ?? "jpg";
    const path = `${productId}/${crypto.randomUUID()}.${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    const { error: uploadError } = await supabase.storage
      .from(PRODUCT_IMAGES_BUCKET)
      .upload(path, buffer, { contentType: file.type });

    if (uploadError) {
      return NextResponse.json({ error: uploadError.message }, { status: 500 });
    }

    const { data: publicUrlData } = supabase.storage.from(PRODUCT_IMAGES_BUCKET).getPublicUrl(path);

    const image = await prisma.productImage.create({
      data: { productId, url: publicUrlData.publicUrl, path, sortOrder: nextSortOrder },
    });
    nextSortOrder++;
    created.push(image);
  }

  await logAdminAction(user.id, "product.image.add", "Product", productId, { count: created.length });
  return NextResponse.json(created, { status: 201 });
}

const reorderSchema = z.object({ order: z.array(z.string().uuid()) });

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, error } = await requirePermission("product.edit");
  if (error) return error;

  const { id: productId } = await params;
  const body = await request.json();
  const parsed = reorderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  await prisma.$transaction(
    parsed.data.order.map((imageId, index) =>
      prisma.productImage.update({
        where: { id: imageId },
        data: { sortOrder: index },
      })
    )
  );

  await logAdminAction(user.id, "product.image.reorder", "Product", productId);
  return NextResponse.json({ success: true });
}
