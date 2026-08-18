import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { ProductForm } from "../ProductForm";

export default async function NewProductPage() {
  const user = await getCurrentUser();
  if (!can(user, "product.create")) redirect("/admin/products");

  const [brands, categories, specAttributes] = await Promise.all([
    prisma.brand.findMany({ orderBy: { name: "asc" } }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.specAttribute.findMany({ orderBy: [{ group: "asc" }, { name: "asc" }] }),
  ]);

  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold text-ink mb-6">New product</h1>
      <ProductForm brands={brands} categories={categories} specAttributes={specAttributes} />
    </main>
  );
}
