import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { Badge } from "@/components/admin/Badge";

export default async function ContentPage() {
  const user = await getCurrentUser();
  if (!can(user, "content.manage")) redirect("/admin/dashboard");

  const [banners, pages] = await Promise.all([
    prisma.banner.findMany({ orderBy: [{ sortOrder: "asc" }, { title: "asc" }] }),
    prisma.staticPage.findMany({ orderBy: { title: "asc" } }),
  ]);

  const zones = [
    { region: "HERO" as const, label: "Hero" },
    { region: "SECONDARY" as const, label: "Secondary strip" },
    { region: "PROMO" as const, label: "Promo grid" },
  ];

  return (
    <main className="p-8 space-y-10">
      <section>
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-ink">Banners</h1>
          <Link
            href="/admin/content/banners/new"
            className="bg-blue text-white rounded px-4 py-2 text-sm font-semibold"
          >
            New banner
          </Link>
        </div>
        <div className="space-y-8">
          {zones.map(({ region, label }) => {
            const zoneBanners = banners.filter((b) => b.region === region);
            return (
              <div key={region}>
                <div className="flex items-center gap-2 mb-3">
                  <h2 className="text-sm font-bold text-ink">{label}</h2>
                  <span className="text-[11px] font-semibold text-blue bg-blue-tint px-2 py-[2px] rounded-full">
                    {zoneBanners.filter((b) => b.active).length} active
                  </span>
                </div>
                <div className="bg-white border border-line rounded-xl shadow-sm overflow-hidden">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-blue-tint text-left">
                      <tr>
                        <th className="p-3">Image</th>
                        <th className="p-3">Title</th>
                        <th className="p-3">Link</th>
                        <th className="p-3">Sort order</th>
                        <th className="p-3">Active</th>
                        <th className="p-3"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {zoneBanners.map((b) => (
                        <tr key={b.id} className="border-t border-line">
                          <td className="p-3">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={b.imageUrl} alt="" className="h-10 w-20 object-cover rounded" />
                          </td>
                          <td className="p-3">{b.title}</td>
                          <td className="p-3 text-muted">{b.linkUrl ?? "—"}</td>
                          <td className="p-3">{b.sortOrder}</td>
                          <td className="p-3">
                            <Badge tone={b.active ? "green" : "gray"}>{b.active ? "Active" : "Inactive"}</Badge>
                          </td>
                          <td className="p-3 text-right space-x-3">
                            <Link href={`/admin/content/banners/${b.id}`} className="text-blue text-sm font-medium">
                              Edit
                            </Link>
                            <DeleteButton url={`/api/admin/banners/${b.id}`} />
                          </td>
                        </tr>
                      ))}
                      {zoneBanners.length === 0 && (
                        <tr>
                          <td colSpan={6} className="p-3 text-muted">
                            No banners in this zone yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-ink">Static pages</h1>
          <Link href="/admin/content/pages/new" className="bg-blue text-white rounded px-4 py-2 text-sm font-semibold">
            New page
          </Link>
        </div>
        <div className="bg-white border border-line rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-blue-tint text-left">
              <tr>
                <th className="p-3">Title</th>
                <th className="p-3">Slug</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {pages.map((p) => (
                <tr key={p.id} className="border-t border-line">
                  <td className="p-3">{p.title}</td>
                  <td className="p-3 text-muted">{p.slug}</td>
                  <td className="p-3 text-right space-x-3">
                    <Link href={`/admin/content/pages/${p.id}`} className="text-blue text-sm font-medium">
                      Edit
                    </Link>
                    <DeleteButton url={`/api/admin/static-pages/${p.id}`} />
                  </td>
                </tr>
              ))}
              {pages.length === 0 && (
                <tr>
                  <td colSpan={3} className="p-3 text-muted">
                    No static pages yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
