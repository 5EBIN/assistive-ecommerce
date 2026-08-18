import { redirect, notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { SpecAttributeForm } from "../SpecAttributeForm";

export default async function EditSpecAttributePage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!can(user, "spec.manage")) redirect("/admin/dashboard");

  const { id } = await params;
  const attribute = await prisma.specAttribute.findUnique({ where: { id } });
  if (!attribute) notFound();

  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold text-ink mb-6">Edit spec attribute</h1>
      <SpecAttributeForm attribute={attribute} />
    </main>
  );
}
