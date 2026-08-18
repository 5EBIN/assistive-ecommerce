import { redirect, notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { CouponForm } from "../CouponForm";

export default async function EditCouponPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!can(user, "promotion.manage")) redirect("/admin/dashboard");

  const { id } = await params;
  const coupon = await prisma.coupon.findUnique({ where: { id } });
  if (!coupon) notFound();

  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold text-ink mb-6">Edit coupon</h1>
      <CouponForm coupon={coupon} />
    </main>
  );
}
