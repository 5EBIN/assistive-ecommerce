import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { StaticPageForm } from "../StaticPageForm";

export default async function NewStaticPagePage() {
  const user = await getCurrentUser();
  if (!can(user, "content.manage")) redirect("/admin/dashboard");

  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold text-ink mb-6">New static page</h1>
      <StaticPageForm />
    </main>
  );
}
