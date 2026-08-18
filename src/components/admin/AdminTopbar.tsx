"use client";

import { usePathname } from "next/navigation";

const TITLES: { prefix: string; title: string }[] = [
  { prefix: "/admin/dashboard", title: "Dashboard" },
  { prefix: "/admin/content", title: "Banners" },
  { prefix: "/admin/deals", title: "Deals" },
  { prefix: "/admin/promotions", title: "Coupons" },
  { prefix: "/admin/inventory", title: "Inventory" },
  { prefix: "/admin/products", title: "Products" },
  { prefix: "/admin/categories", title: "Categories" },
  { prefix: "/admin/orders", title: "Orders" },
  { prefix: "/admin/reviews", title: "Reviews" },
  { prefix: "/admin/customers", title: "Customers" },
  { prefix: "/admin/settings", title: "Settings" },
  { prefix: "/admin/brands", title: "Brands" },
  { prefix: "/admin/spec-attributes", title: "Spec attributes" },
];

function titleFor(pathname: string) {
  return TITLES.find((t) => pathname.startsWith(t.prefix))?.title ?? "Admin";
}

export function AdminTopbar({ userName, userRole }: { userName: string; userRole: string }) {
  const pathname = usePathname();
  const initials =
    userName
      .split(" ")
      .map((part) => part[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "A";

  return (
    <div className="bg-white border-b border-line h-[62px] px-[26px] flex items-center gap-[18px] sticky top-0 z-20 print:hidden">
      <h1 className="text-[19px] font-bold whitespace-nowrap">{titleFor(pathname)}</h1>
      <div className="flex-1 max-w-[420px] flex items-center gap-[9px] bg-background border border-line rounded-[9px] px-[13px] py-[9px] text-muted text-[13px]">
        🔍
        <input
          placeholder="Search products, orders, customers…"
          disabled
          className="border-none bg-transparent outline-none flex-1 text-[13px] text-ink placeholder:text-muted disabled:cursor-default"
        />
      </div>
      <div className="ml-auto flex items-center gap-4">
        <button
          type="button"
          disabled
          title="Notifications — not wired up yet"
          className="w-[38px] h-[38px] rounded-[9px] grid place-items-center text-[17px] text-muted relative disabled:cursor-default"
        >
          🔔
          <span className="absolute top-2 right-[9px] w-[7px] h-[7px] bg-sale rounded-full" />
        </button>
        <button
          type="button"
          disabled
          title="Quick add — not wired up yet"
          className="w-[38px] h-[38px] rounded-[9px] grid place-items-center text-[17px] text-muted disabled:cursor-default"
        >
          ＋
        </button>
        <div className="flex items-center gap-[9px]">
          <div className="w-[34px] h-[34px] rounded-full bg-gradient-to-br from-blue to-[#39a0e8] grid place-items-center text-white font-bold text-[13px]">
            {initials}
          </div>
          <div className="text-[13px] font-semibold leading-tight whitespace-nowrap">
            {userName}
            <small className="block text-faint font-normal text-[11px]">{userRole}</small>
          </div>
        </div>
      </div>
    </div>
  );
}
