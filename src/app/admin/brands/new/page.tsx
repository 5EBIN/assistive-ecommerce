import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { BrandForm } from "../BrandForm";

export default async function NewBrandPage() {
  const user = await getCurrentUser();
  if (!can(user, "brand.manage")) redirect("/admin/dashboard");

  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold text-ink mb-6">New brand</h1>
      <BrandForm />
    </main>
  );
}
