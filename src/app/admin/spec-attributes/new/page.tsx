import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { SpecAttributeForm } from "../SpecAttributeForm";

export default async function NewSpecAttributePage() {
  const user = await getCurrentUser();
  if (!can(user, "spec.manage")) redirect("/admin/dashboard");

  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold text-ink mb-6">New spec attribute</h1>
      <SpecAttributeForm />
    </main>
  );
}
