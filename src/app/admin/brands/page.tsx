import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { DeleteButton } from "@/components/admin/DeleteButton";

export default async function BrandsPage() {
  const user = await getCurrentUser();
  if (!can(user, "brand.manage")) redirect("/admin/dashboard");

  const brands = await prisma.brand.findMany({ orderBy: { name: "asc" } });

  return (
    <main className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-ink">Brands</h1>
        <Link href="/admin/brands/new" className="bg-blue text-white rounded px-4 py-2 text-sm font-semibold">
          New brand
        </Link>
      </div>
      <table className="w-full text-sm border border-line rounded">
        <thead className="bg-blue-tint text-left">
          <tr>
            <th className="p-3">Name</th>
            <th className="p-3">Slug</th>
            <th className="p-3"></th>
          </tr>
        </thead>
        <tbody>
          {brands.map((brand) => (
            <tr key={brand.id} className="border-t border-line">
              <td className="p-3">{brand.name}</td>
              <td className="p-3 text-muted">{brand.slug}</td>
              <td className="p-3 text-right space-x-3">
                <Link href={`/admin/brands/${brand.id}`} className="text-blue text-sm font-medium">
                  Edit
                </Link>
                <DeleteButton url={`/api/admin/brands/${brand.id}`} />
              </td>
            </tr>
          ))}
          {brands.length === 0 && (
            <tr>
              <td colSpan={3} className="p-3 text-muted">
                No brands yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </main>
  );
}
