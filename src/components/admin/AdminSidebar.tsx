"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type AdminNavLink = { href: string; label: string; icon: string; pill?: number };
export type AdminNavGroup = { label: string; links: AdminNavLink[] };

export function AdminSidebar({
  storeName,
  groups,
}: {
  storeName: string;
  groups: AdminNavGroup[];
}) {
  const pathname = usePathname();

  return (
    <aside className="w-[236px] bg-sidebar text-sidebar-text flex flex-col sticky top-0 h-screen print:hidden">
      <div className="flex items-center gap-[9px] px-[22px] py-5 text-[21px] font-extrabold text-white border-b border-sidebar-border">
        <span className="w-7 h-7 bg-blue rounded-[7px] grid place-items-center text-[17px]">⚡</span>
        {storeName}
      </div>
      <nav className="px-3 py-3.5 flex-1 overflow-y-auto">
        {groups.map((group) => (
          <div key={group.label}>
            <div className="text-[10.5px] uppercase tracking-[.8px] text-[#5d6e80] px-3 pt-3 pb-1.5">
              {group.label}
            </div>
            {group.links.map((link) => {
              const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-[11px] px-3 py-2.5 rounded-lg text-[13.5px] font-medium mb-0.5 transition-colors ${
                    active
                      ? "bg-blue text-white font-semibold"
                      : "text-sidebar-text hover:bg-sidebar-hover hover:text-white"
                  }`}
                >
                  <span className="w-5 text-center text-base">{link.icon}</span>
                  {link.label}
                  {typeof link.pill === "number" && link.pill > 0 && (
                    <span
                      className={`ml-auto text-[10.5px] font-bold px-[7px] py-px rounded-full ${
                        active ? "bg-white text-blue" : "bg-accent-amber text-[#3a2c00]"
                      }`}
                    >
                      {link.pill}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
      <div className="border-t border-sidebar-border px-3 py-3.5">
        <Link
          href="/"
          className="flex items-center gap-[11px] px-3 py-2.5 rounded-lg text-[13.5px] font-medium text-sidebar-text hover:bg-sidebar-hover hover:text-white"
        >
          <span className="w-5 text-center text-base">↩︎</span>
          Back to store
        </Link>
      </div>
    </aside>
  );
}
