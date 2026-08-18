import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { BannerForm } from "../BannerForm";

export default async function NewBannerPage() {
  const user = await getCurrentUser();
  if (!can(user, "content.manage")) redirect("/admin/dashboard");

  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold text-ink mb-6">New banner</h1>
      <BannerForm />
    </main>
  );
}
