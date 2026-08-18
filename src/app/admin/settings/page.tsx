import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { getStoreInfo, getTaxSettings } from "@/lib/settings";
import { SettingsForm } from "./SettingsForm";

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!can(user, "settings.manage")) redirect("/admin/dashboard");

  const [storeInfo, taxSettings, staff] = await Promise.all([
    getStoreInfo(),
    getTaxSettings(),
    prisma.user.findMany({
      where: { role: { name: { not: "Customer" } } },
      include: { role: true },
      orderBy: { createdAt: "asc" },
    }),
  ]);

  return (
    <main className="p-8 max-w-5xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-ink">Settings</h1>
        <p className="text-muted text-sm mt-1">Store info, tax/VAT and staff access.</p>
      </div>

      <div className="grid grid-cols-2 gap-5 items-start">
        <section className="bg-white border border-line rounded-xl shadow-sm p-5">
          <h2 className="font-semibold text-ink mb-4">Store</h2>
          <SettingsForm
            storeName={storeInfo.storeName}
            contactEmail={storeInfo.contactEmail}
            contactPhone={storeInfo.contactPhone}
            taxEnabled={taxSettings.taxEnabled}
            taxRate={taxSettings.taxRate}
          />
        </section>

        <section className="bg-white border border-line rounded-xl shadow-sm p-5">
          <h2 className="font-semibold text-ink mb-1">Payments — connectIPS</h2>
          <p className="text-muted text-sm mb-4">
            connectIPS is the only supported payment method. Merchant credentials and the signing certificate are
            configured via server environment variables, not this UI, since they&apos;re secrets — see build step 11.
          </p>
          <div className="text-sm text-muted bg-blue-tint rounded-lg p-3">
            Not yet connected. Integration is deferred until UAT credentials are issued by NCHL.
          </div>
        </section>
      </div>

      <section className="bg-white border border-line rounded-xl shadow-sm p-5">
        <h2 className="font-semibold text-ink mb-4">Staff &amp; roles</h2>
        <table className="w-full text-sm border border-line rounded">
          <thead className="bg-blue-tint text-left">
            <tr>
              <th className="p-3">Name</th>
              <th className="p-3">Email</th>
              <th className="p-3">Role</th>
              <th className="p-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {staff.map((s) => (
              <tr key={s.id} className="border-t border-line">
                <td className="p-3">{s.name ?? "—"}</td>
                <td className="p-3">{s.email}</td>
                <td className="p-3">{s.role.name}</td>
                <td className="p-3">{s.blocked ? "Blocked" : "Active"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="text-muted text-xs mt-3">
          Single Super Admin role for now. The Role→Permission model supports adding more staff roles later without
          structural changes — multi-role staff accounts themselves are out of scope for this launch.
        </p>
      </section>

      <section className="border-2 border-dashed border-[#d4dae2] rounded-xl p-5 bg-[#fbfcfd]">
        <h2 className="font-semibold text-ink mb-1">Audit log</h2>
        <p className="text-muted text-sm">
          Every admin mutation is recorded (actor, action, entity, timestamp) in <code>AdminAuditLog</code>. A
          searchable/filterable view is deferred — the data is already being captured.
        </p>
      </section>
    </main>
  );
}
