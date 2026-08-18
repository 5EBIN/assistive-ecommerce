import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { getStoreInfo } from "@/lib/settings";
import { Header } from "@/components/storefront/Header";
import { CategoryNav } from "@/components/storefront/CategoryNav";
import { Footer } from "@/components/storefront/Footer";

export default async function StorefrontLayout({ children }: { children: React.ReactNode }) {
  const [user, topCategories, staticPages, storeInfo] = await Promise.all([
    getCurrentUser(),
    prisma.category.findMany({ where: { parentId: null }, orderBy: { navOrder: "asc" } }),
    prisma.staticPage.findMany({ orderBy: { title: "asc" } }),
    getStoreInfo(),
  ]);

  const cartCount = user
    ? (await prisma.cartItem.aggregate({ where: { userId: user.id }, _sum: { qty: true } }))._sum.qty ?? 0
    : 0;

  return (
    <div className="flex flex-col min-h-screen">
      <Header
        user={user}
        cartCount={cartCount}
        isAdmin={can(user, "admin.access")}
        storeName={storeInfo.storeName}
      />
      <CategoryNav categories={topCategories} />
      <div className="flex-1">{children}</div>
      <Footer categories={topCategories} staticPages={staticPages} storeName={storeInfo.storeName} />
    </div>
  );
}
