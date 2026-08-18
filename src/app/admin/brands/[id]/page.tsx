import { redirect, notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { BrandForm } from "../BrandForm";

export default async function EditBrandPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!can(user, "brand.manage")) redirect("/admin/dashboard");

  const { id } = await params;
  const brand = await prisma.brand.findUnique({ where: { id } });
  if (!brand) notFound();

  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold text-ink mb-6">Edit brand</h1>
      <BrandForm brand={brand} />
    </main>
  );
}
