import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

export const PRODUCT_IMAGES_BUCKET = "product-images";
export const BANNER_IMAGES_BUCKET = "banner-images";

async function ensureBucket(bucket: string) {
  const supabase = createSupabaseAdminClient();
  const { data: buckets } = await supabase.storage.listBuckets();
  if (buckets?.some((b) => b.name === bucket)) return;

  await supabase.storage.createBucket(bucket, {
    public: true,
    fileSizeLimit: "5MB",
    allowedMimeTypes: ALLOWED_IMAGE_TYPES,
  });
}

export async function ensureProductImagesBucket() {
  await ensureBucket(PRODUCT_IMAGES_BUCKET);
}

export async function ensureBannerImagesBucket() {
  await ensureBucket(BANNER_IMAGES_BUCKET);
}
