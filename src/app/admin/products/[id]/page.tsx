import { redirect, notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { ProductForm } from "../ProductForm";
import { ProductImages } from "@/components/admin/ProductImages";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!can(user, "product.edit")) redirect("/admin/products");

  const { id } = await params;
  const [product, brands, categories, specAttributes] = await Promise.all([
    prisma.product.findUnique({
      where: { id },
      include: { variants: true, specs: true, images: { orderBy: { sortOrder: "asc" } } },
    }),
    prisma.brand.findMany({ orderBy: { name: "asc" } }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.specAttribute.findMany({ orderBy: [{ group: "asc" }, { name: "asc" }] }),
  ]);

  if (!product) notFound();

  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold text-ink mb-6">Edit product</h1>

      <div className="mb-8">
        <h2 className="text-sm font-semibold text-ink mb-3">Images</h2>
        <ProductImages productId={product.id} images={product.images} />
      </div>

      <ProductForm
        product={{
          ...product,
          specs: product.specs.map((s) => ({ attributeId: s.attributeId, value: s.value })),
        }}
        brands={brands}
        categories={categories}
        specAttributes={specAttributes}
      />
    </main>
  );
}
