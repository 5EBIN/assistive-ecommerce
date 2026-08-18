import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { CategoryForm } from "../CategoryForm";

export default async function NewCategoryPage() {
  const user = await getCurrentUser();
  if (!can(user, "category.manage")) redirect("/admin/dashboard");

  const categories = await prisma.category.findMany({ orderBy: { name: "asc" } });

  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold text-ink mb-6">New category</h1>
      <CategoryForm categories={categories} />
    </main>
  );
}
