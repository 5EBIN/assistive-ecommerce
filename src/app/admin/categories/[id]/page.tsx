import { redirect, notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { CategoryForm } from "../CategoryForm";

export default async function EditCategoryPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!can(user, "category.manage")) redirect("/admin/dashboard");

  const { id } = await params;
  const [category, categories] = await Promise.all([
    prisma.category.findUnique({ where: { id } }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);
  if (!category) notFound();

  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold text-ink mb-6">Edit category</h1>
      <CategoryForm category={category} categories={categories} />
    </main>
  );
}
