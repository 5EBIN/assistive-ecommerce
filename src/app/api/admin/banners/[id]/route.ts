import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/requirePermission";
import { logAdminAction } from "@/lib/auditLog";
import { bannerFieldsSchema } from "@/lib/validation/content";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { ensureBannerImagesBucket, BANNER_IMAGES_BUCKET, ALLOWED_IMAGE_TYPES, MAX_IMAGE_SIZE } from "@/lib/storage";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, error } = await requirePermission("content.manage");
  if (error) return error;

  const { id } = await params;
  const existing = await prisma.banner.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Banner not found" }, { status: 404 });
  }

  const formData = await request.formData();
  const parsed = bannerFieldsSchema.safeParse({
    title: formData.get("title"),
    linkUrl: formData.get("linkUrl") || null,
    region: formData.get("region"),
    sortOrder: formData.get("sortOrder"),
    active: formData.get("active"),
  });
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const file = formData.get("file");
  let imageUrl = existing.imageUrl;
  let imagePath = existing.imagePath;

  if (file instanceof File) {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      return NextResponse.json({ error: `Unsupported file type: ${file.type}` }, { status: 400 });
    }
    if (file.size > MAX_IMAGE_SIZE) {
      return NextResponse.json({ error: "Image exceeds the 5MB limit" }, { status: 400 });
    }

    await ensureBannerImagesBucket();
    const supabase = createSupabaseAdminClient();

    const ext = file.name.split(".").pop() ?? "jpg";
    const path = `${crypto.randomUUID()}.${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    const { error: uploadError } = await supabase.storage
      .from(BANNER_IMAGES_BUCKET)
      .upload(path, buffer, { contentType: file.type });
    if (uploadError) {
      return NextResponse.json({ error: uploadError.message }, { status: 500 });
    }

    await supabase.storage.from(BANNER_IMAGES_BUCKET).remove([existing.imagePath]);

    const { data: publicUrlData } = supabase.storage.from(BANNER_IMAGES_BUCKET).getPublicUrl(path);
    imageUrl = publicUrlData.publicUrl;
    imagePath = path;
  }

  const banner = await prisma.banner.update({
    where: { id },
    data: { ...parsed.data, imageUrl, imagePath },
  });
  await logAdminAction(user.id, "banner.update", "Banner", id, parsed.data);
  return NextResponse.json(banner);
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, error } = await requirePermission("content.manage");
  if (error) return error;

  const { id } = await params;
  const banner = await prisma.banner.findUnique({ where: { id } });
  if (!banner) {
    return NextResponse.json({ error: "Banner not found" }, { status: 404 });
  }

  const supabase = createSupabaseAdminClient();
  await supabase.storage.from(BANNER_IMAGES_BUCKET).remove([banner.imagePath]);
  await prisma.banner.delete({ where: { id } });
  await logAdminAction(user.id, "banner.delete", "Banner", id);
  return NextResponse.json({ success: true });
}
