import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { formatNpr } from "@/lib/format";
import {
  getRevenueStats,
  getOrderStats,
  getPendingFulfilmentStats,
  getLowStockStats,
  getRevenueOrdersTimeseries,
  getCategoryMix,
  getCatalogueHealth,
} from "@/lib/dashboardStats";
import { RevenueOrdersChart } from "@/components/admin/charts/RevenueOrdersChart";
import { CategoryDonut } from "@/components/admin/charts/CategoryDonut";

export default async function AdminDashboardPage() {
  const user = await getCurrentUser();
  if (!can(user, "admin.access")) redirect("/login");

  const [revenue, orders, pendingFulfilment, lowStock, timeseries, categoryMix, catalogueHealth] =
    await Promise.all([
      getRevenueStats(),
      getOrderStats(),
      getPendingFulfilmentStats(),
      getLowStockStats(),
      getRevenueOrdersTimeseries(),
      getCategoryMix(),
      getCatalogueHealth(),
    ]);

  return (
    <main className="p-[26px]">
      <div className="flex gap-[11px] bg-blue-tint border border-[#cfe0f5] rounded-[10px] px-4 py-[13px] mb-5 text-[13px] text-[#1e4467]">
        <span className="text-[17px]">ℹ️</span>
        <div>
          <b className="font-bold">Website figures only.</b> The main business runs offline and is never entered
          here. These numbers reflect the website store alone — small by design. Use this to run the website, not
          to read total business performance.
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-5">
        <StatCard
          label="Website Revenue"
          scope="Last 30 days · web orders only"
          icon="₨"
          iconTone="blue"
          value={`Rs. ${formatNpr(revenue.revenueNpr)}`}
          change={formatDelta(revenue.deltaPct, "vs last month")}
        />
        <StatCard
          label="Website Orders"
          scope="Last 30 days"
          icon="🧾"
          iconTone="green"
          value={orders.orders.toString()}
          change={formatDelta(orders.deltaPct)}
        />
        <StatCard
          label="Pending Fulfilment"
          scope="Needs action"
          icon="⏳"
          iconTone="amber"
          value={pendingFulfilment.needsAction.toString()}
          change={{ text: `${pendingFulfilment.deliveryRequests} delivery requests`, tone: "down" }}
        />
        <StatCard
          label="Low Stock"
          scope="At or below threshold"
          icon="⚠️"
          iconTone="red"
          value={lowStock.count.toString()}
          change={{ text: "▼ needs restock", tone: "down" }}
        />
      </div>

      <div className="grid grid-cols-[1.6fr_1fr] gap-4 mb-5">
        <div className="bg-white border border-line rounded-xl shadow-sm">
          <div className="flex justify-between items-center px-5 py-4 border-b border-line-soft">
            <h3 className="text-[15px] font-bold">Website Revenue & Orders</h3>
            <span className="text-[13px] text-muted">Last 8 days</span>
          </div>
          <div className="px-5 py-[18px]">
            <RevenueOrdersChart data={timeseries} />
          </div>
        </div>
        <div className="bg-white border border-line rounded-xl shadow-sm">
          <div className="flex justify-between items-center px-5 py-4 border-b border-line-soft">
            <h3 className="text-[15px] font-bold">Category Mix</h3>
            <span className="text-[13px] text-muted">30 days</span>
          </div>
          <div className="px-5 py-[18px]">
            <CategoryDonut segments={categoryMix} />
          </div>
        </div>
      </div>

      <div className="bg-white border border-line rounded-xl shadow-sm mb-5">
        <div className="flex justify-between items-center px-5 py-4 border-b border-line-soft">
          <h3 className="text-[15px] font-bold">Catalogue Health</h3>
          <span className="text-[12px] text-faint">The dashboard that helps you run the website day to day</span>
        </div>
        <div className="px-5 py-[18px]">
          <div className="grid grid-cols-3 gap-3">
            <HealthCell n={catalogueHealth.active} t="Active products" />
            <HealthCell n={catalogueHealth.missingImage} t="Missing a product image" tone="warn" />
            <HealthCell n={catalogueHealth.missingMrp} t="Missing MRP" tone="warn" />
            <HealthCell n={catalogueHealth.dealNoEndDate} t="On deal with no end date" tone="bad" />
            <HealthCell n={catalogueHealth.bestseller} t="Flagged bestseller" />
            <HealthCell n={catalogueHealth.featuredOrNew} t="Flagged featured / new" />
          </div>
        </div>
      </div>

      <div className="border-2 border-dashed border-[#d4dae2] rounded-xl p-[26px] text-center text-faint bg-[#fbfcfd]">
        <div className="text-[14px] font-semibold text-muted mb-1">Traffic analytics — coming later</div>
        <div className="text-[12.5px] max-w-[440px] mx-auto">
          Visitors, conversion funnel, and traffic sources need event tracking and meaningful traffic before they
          mean anything. Space is reserved here; these build once there&apos;s traffic worth measuring.
        </div>
      </div>
    </main>
  );
}

function formatDelta(pct: number, suffix?: string) {
  const tone = pct >= 0 ? "up" : "down";
  const arrow = pct >= 0 ? "▲" : "▼";
  const text = suffix ? `${arrow} ${Math.abs(pct)}% ${suffix}` : `${arrow} ${Math.abs(pct)}%`;
  return { text, tone } as const;
}

const ICON_TONE_STYLES: Record<string, string> = {
  blue: "bg-blue-tint text-blue",
  green: "bg-accent-green/15 text-accent-green",
  amber: "bg-accent-amber/20 text-accent-amber",
  red: "bg-sale/15 text-sale",
};

function StatCard({
  label,
  scope,
  icon,
  iconTone,
  value,
  change,
}: {
  label: string;
  scope: string;
  icon: string;
  iconTone: keyof typeof ICON_TONE_STYLES;
  value: string;
  change: { text: string; tone: "up" | "down" };
}) {
  return (
    <div className="bg-white border border-line rounded-xl shadow-sm p-[18px]">
      <div className="flex justify-between items-start">
        <div>
          <div className="text-[12.5px] text-muted font-medium">{label}</div>
          <div className="text-[10.5px] text-faint mt-px">{scope}</div>
        </div>
        <div
          className={`w-[38px] h-[38px] rounded-[10px] grid place-items-center text-[18px] ${ICON_TONE_STYLES[iconTone]}`}
        >
          {icon}
        </div>
      </div>
      <div className="text-[26px] font-extrabold mt-3 tracking-tight">{value}</div>
      <div className={`text-[12px] font-semibold mt-1 ${change.tone === "up" ? "text-accent-green" : "text-sale"}`}>
        {change.text}
      </div>
    </div>
  );
}

function HealthCell({ n, t, tone }: { n: number; t: string; tone?: "warn" | "bad" }) {
  const numberTone = tone === "bad" ? "text-sale" : tone === "warn" ? "text-accent-amber" : "text-ink";
  return (
    <div className="bg-background border border-line-soft rounded-[10px] p-[13px]">
      <div className={`text-[22px] font-extrabold ${numberTone}`}>{n}</div>
      <div className="text-[11.5px] text-muted mt-0.5 leading-tight">{t}</div>
    </div>
  );
}
