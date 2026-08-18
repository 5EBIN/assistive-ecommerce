import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/requirePermission";
import { logAdminAction } from "@/lib/auditLog";
import { storeSettingsSchema } from "@/lib/validation/settings";

export async function PATCH(request: Request) {
  const { user, error } = await requirePermission("settings.manage");
  if (error) return error;

  const body = await request.json();
  const parsed = storeSettingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const entries: Record<string, string> = {
    store_name: parsed.data.storeName,
    contact_email: parsed.data.contactEmail,
    contact_phone: parsed.data.contactPhone ?? "",
    tax_enabled: String(parsed.data.taxEnabled),
    tax_rate: String(parsed.data.taxRate),
  };

  await prisma.$transaction(
    Object.entries(entries).map(([key, value]) =>
      prisma.setting.upsert({
        where: { key },
        update: { value },
        create: { key, value },
      })
    )
  );

  await logAdminAction(user.id, "settings.update", "Setting", undefined, entries);
  return NextResponse.json({ ok: true });
}
