import { redirect, notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { BannerForm } from "../BannerForm";

export default async function EditBannerPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!can(user, "content.manage")) redirect("/admin/dashboard");

  const { id } = await params;
  const banner = await prisma.banner.findUnique({ where: { id } });
  if (!banner) notFound();

  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold text-ink mb-6">Edit banner</h1>
      <BannerForm banner={banner} />
    </main>
  );
}
