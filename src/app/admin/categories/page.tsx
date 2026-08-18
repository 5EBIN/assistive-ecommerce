import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { Badge } from "@/components/admin/Badge";

export default async function CategoriesPage() {
  const user = await getCurrentUser();
  if (!can(user, "category.manage")) redirect("/admin/dashboard");

  const categories = await prisma.category.findMany({
    include: { parent: true, _count: { select: { products: true } } },
    orderBy: [{ navOrder: "asc" }, { name: "asc" }],
  });

  return (
    <main className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-ink">Categories</h1>
        <Link href="/admin/categories/new" className="bg-blue text-white rounded px-4 py-2 text-sm font-semibold">
          New category
        </Link>
      </div>
      <table className="w-full text-sm border border-line rounded">
        <thead className="bg-blue-tint text-left">
          <tr>
            <th className="p-3">Icon</th>
            <th className="p-3">Name</th>
            <th className="p-3">Slug</th>
            <th className="p-3">Parent</th>
            <th className="p-3">Image</th>
            <th className="p-3">Products</th>
            <th className="p-3">Nav order</th>
            <th className="p-3"></th>
          </tr>
        </thead>
        <tbody>
          {categories.map((c) => (
            <tr key={c.id} className="border-t border-line">
              <td className="p-3 text-lg">{c.icon ?? "—"}</td>
              <td className="p-3">{c.name}</td>
              <td className="p-3 text-muted">{c.slug}</td>
              <td className="p-3 text-muted">{c.parent?.name ?? "—"}</td>
              <td className="p-3">
                {c.imageUrl ? <Badge tone="green">Set</Badge> : <Badge tone="gray">None</Badge>}
              </td>
              <td className="p-3">{c._count.products}</td>
              <td className="p-3">{c.navOrder}</td>
              <td className="p-3 text-right space-x-3">
                <Link href={`/admin/categories/${c.id}`} className="text-blue text-sm font-medium">
                  Edit
                </Link>
                <DeleteButton url={`/api/admin/categories/${c.id}`} />
              </td>
            </tr>
          ))}
          {categories.length === 0 && (
            <tr>
              <td colSpan={8} className="p-3 text-muted">
                No categories yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </main>
  );
}
