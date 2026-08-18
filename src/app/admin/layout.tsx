import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { getStoreInfo } from "@/lib/settings";
import { prisma } from "@/lib/prisma";
import { getLowStockCount } from "@/lib/lowStock";
import { AdminSidebar, type AdminNavGroup } from "@/components/admin/AdminSidebar";
import { AdminTopbar } from "@/components/admin/AdminTopbar";

type NavLinkWithPermission = { href: string; label: string; icon: string; permission: string; pill?: number };
type NavGroupWithPermission = { label: string; links: NavLinkWithPermission[] };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();

  if (!user) redirect("/login");
  if (!can(user, "admin.access")) redirect("/");

  const [storeInfo, pendingOrders, lowStockCount] = await Promise.all([
    getStoreInfo(),
    prisma.order.count({ where: { status: "PENDING" } }),
    getLowStockCount(),
  ]);

  const groups: NavGroupWithPermission[] = [
    {
      label: "Overview",
      links: [{ href: "/admin/dashboard", label: "Dashboard", icon: "▦", permission: "admin.access" }],
    },
    {
      label: "Merchandising",
      links: [
        { href: "/admin/content", label: "Banners", icon: "🖼️", permission: "content.manage" },
        { href: "/admin/deals", label: "Deals", icon: "🏷️", permission: "product.view" },
        { href: "/admin/promotions", label: "Coupons", icon: "🎟️", permission: "promotion.manage" },
      ],
    },
    {
      label: "Catalogue",
      links: [
        { href: "/admin/products", label: "Products", icon: "📦", permission: "product.view" },
        {
          href: "/admin/inventory",
          label: "Inventory",
          icon: "📊",
          permission: "inventory.manage",
          pill: lowStockCount,
        },
        { href: "/admin/categories", label: "Categories", icon: "🗂️", permission: "category.manage" },
      ],
    },
    {
      label: "Operations",
      links: [
        { href: "/admin/orders", label: "Orders", icon: "🧾", permission: "order.view", pill: pendingOrders },
        { href: "/admin/reviews", label: "Reviews", icon: "⭐", permission: "review.moderate" },
        { href: "/admin/customers", label: "Customers", icon: "👥", permission: "customer.view" },
      ],
    },
    {
      label: "System",
      links: [{ href: "/admin/settings", label: "Settings", icon: "⚙️", permission: "settings.manage" }],
    },
  ];

  const visibleGroups: AdminNavGroup[] = groups
    .map((group) => ({ label: group.label, links: group.links.filter((link) => can(user, link.permission)) }))
    .filter((group) => group.links.length > 0);

  return (
    <div className="min-h-screen bg-background flex">
      <AdminSidebar storeName={storeInfo.storeName} groups={visibleGroups} />
      <div className="flex-1 flex flex-col min-w-0">
        <AdminTopbar userName={user.name ?? user.email} userRole={user.role.name} />
        <div className="flex-1 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
