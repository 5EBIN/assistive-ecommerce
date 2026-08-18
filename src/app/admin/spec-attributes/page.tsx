import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { DeleteButton } from "@/components/admin/DeleteButton";

export default async function SpecAttributesPage() {
  const user = await getCurrentUser();
  if (!can(user, "spec.manage")) redirect("/admin/dashboard");

  const attributes = await prisma.specAttribute.findMany({
    orderBy: [{ group: "asc" }, { name: "asc" }],
  });

  return (
    <main className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-ink">Spec attributes</h1>
        <Link href="/admin/spec-attributes/new" className="bg-blue text-white rounded px-4 py-2 text-sm font-semibold">
          New attribute
        </Link>
      </div>
      <table className="w-full text-sm border border-line rounded">
        <thead className="bg-blue-tint text-left">
          <tr>
            <th className="p-3">Group</th>
            <th className="p-3">Name</th>
            <th className="p-3"></th>
          </tr>
        </thead>
        <tbody>
          {attributes.map((attr) => (
            <tr key={attr.id} className="border-t border-line">
              <td className="p-3 text-muted">{attr.group}</td>
              <td className="p-3">{attr.name}</td>
              <td className="p-3 text-right space-x-3">
                <Link href={`/admin/spec-attributes/${attr.id}`} className="text-blue text-sm font-medium">
                  Edit
                </Link>
                <DeleteButton url={`/api/admin/spec-attributes/${attr.id}`} />
              </td>
            </tr>
          ))}
          {attributes.length === 0 && (
            <tr>
              <td colSpan={3} className="p-3 text-muted">
                No spec attributes yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </main>
  );
}
