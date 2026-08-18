import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { CouponForm } from "../CouponForm";

export default async function NewCouponPage() {
  const user = await getCurrentUser();
  if (!can(user, "promotion.manage")) redirect("/admin/dashboard");

  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold text-ink mb-6">New coupon</h1>
      <CouponForm />
    </main>
  );
}
