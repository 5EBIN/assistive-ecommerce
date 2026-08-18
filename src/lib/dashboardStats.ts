import { prisma } from "@/lib/prisma";
import { getLowStockCount } from "@/lib/lowStock";
import type { RevenueOrdersPoint } from "@/components/admin/charts/RevenueOrdersChart";
import type { CategorySegment } from "@/components/admin/charts/CategoryDonut";

function deltaPct(current: number, prior: number): number {
  if (prior === 0) return current > 0 ? 100 : 0;
  return Math.round(((current - prior) / prior) * 100);
}

function daysAgo(n: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
}

export async function getRevenueStats() {
  const [current, prior] = await Promise.all([
    prisma.order.aggregate({
      where: { status: "PAID", createdAt: { gte: daysAgo(30) } },
      _sum: { totalNpr: true },
    }),
    prisma.order.aggregate({
      where: { status: "PAID", createdAt: { gte: daysAgo(60), lt: daysAgo(30) } },
      _sum: { totalNpr: true },
    }),
  ]);
  const revenueNpr = current._sum.totalNpr ?? 0;
  return { revenueNpr, deltaPct: deltaPct(revenueNpr, prior._sum.totalNpr ?? 0) };
}

export async function getOrderStats() {
  const [current, prior] = await Promise.all([
    prisma.order.count({ where: { createdAt: { gte: daysAgo(30) } } }),
    prisma.order.count({ where: { createdAt: { gte: daysAgo(60), lt: daysAgo(30) } } }),
  ]);
  return { orders: current, deltaPct: deltaPct(current, prior) };
}

export async function getPendingFulfilmentStats() {
  const [pendingPayment, pendingDelivery] = await Promise.all([
    prisma.order.count({ where: { status: "PENDING" } }),
    prisma.order.count({
      where: { deliveryRequested: true, fulfilmentStage: { in: ["PACKED", "OUT_FOR_DELIVERY"] } },
    }),
  ]);
  return { needsAction: pendingPayment + pendingDelivery, deliveryRequests: pendingDelivery };
}

export async function getLowStockStats() {
  return { count: await getLowStockCount() };
}

export async function getRevenueOrdersTimeseries(): Promise<RevenueOrdersPoint[]> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const days = Array.from({ length: 8 }, (_, i) => {
    const start = new Date(today);
    start.setDate(start.getDate() - (7 - i));
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    return { start, end };
  });

  return Promise.all(
    days.map(async ({ start, end }) => {
      const [revenue, orders] = await Promise.all([
        prisma.order.aggregate({
          where: { status: "PAID", createdAt: { gte: start, lt: end } },
          _sum: { totalNpr: true },
        }),
        prisma.order.count({ where: { createdAt: { gte: start, lt: end } } }),
      ]);
      return {
        label: start.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        revenueNpr: revenue._sum.totalNpr ?? 0,
        orders,
      };
    })
  );
}

const CATEGORY_COLORS = ["#0562B0", "#39a0e8", "#1ba672", "#f5a623", "#9aa3ae"];

export async function getCategoryMix(): Promise<CategorySegment[]> {
  const [categories, items] = await Promise.all([
    prisma.category.findMany({ select: { id: true, parentId: true, name: true } }),
    prisma.orderItem.findMany({
      where: { order: { status: "PAID", createdAt: { gte: daysAgo(30) } } },
      select: { qty: true, unitPriceNpr: true, product: { select: { categoryId: true } } },
    }),
  ]);

  const byId = new Map(categories.map((c) => [c.id, c]));
  function rootName(id: string): string {
    let current = byId.get(id);
    if (!current) return "Other";
    while (current.parentId) {
      const parent = byId.get(current.parentId);
      if (!parent) break;
      current = parent;
    }
    return current.name;
  }

  const revenueByCategory = new Map<string, number>();
  for (const item of items) {
    const name = rootName(item.product.categoryId);
    revenueByCategory.set(name, (revenueByCategory.get(name) ?? 0) + item.qty * item.unitPriceNpr);
  }

  const total = [...revenueByCategory.values()].reduce((a, b) => a + b, 0);
  if (total === 0) return [];

  const sorted = [...revenueByCategory.entries()].sort((a, b) => b[1] - a[1]);
  const top = sorted.slice(0, 4);
  const restSum = sorted.slice(4).reduce((sum, [, v]) => sum + v, 0);

  const segments: CategorySegment[] = top.map(([label, value], i) => ({
    label,
    pct: Math.round((value / total) * 100),
    color: CATEGORY_COLORS[i],
  }));
  if (restSum > 0) {
    segments.push({ label: "Other", pct: Math.round((restSum / total) * 100), color: CATEGORY_COLORS[4] });
  }
  return segments;
}

export async function getCatalogueHealth() {
  const [active, missingImage, missingMrp, dealNoEndDate, bestseller, featuredOrNew] = await Promise.all([
    prisma.product.count({ where: { visibility: "ACTIVE" } }),
    prisma.product.count({ where: { visibility: "ACTIVE", images: { none: {} } } }),
    prisma.product.count({ where: { visibility: "ACTIVE", mrpNpr: null } }),
    prisma.product.count({ where: { visibility: "ACTIVE", onDeal: true, dealEndsAt: null } }),
    prisma.product.count({ where: { visibility: "ACTIVE", bestseller: true } }),
    prisma.product.count({ where: { visibility: "ACTIVE", OR: [{ featured: true }, { isNew: true }] } }),
  ]);
  return { active, missingImage, missingMrp, dealNoEndDate, bestseller, featuredOrNew };
}
