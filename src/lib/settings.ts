import { prisma } from "@/lib/prisma";

export async function getTaxSettings() {
  const rows = await prisma.setting.findMany({ where: { key: { in: ["tax_enabled", "tax_rate"] } } });
  const taxEnabledRow = rows.find((r) => r.key === "tax_enabled");
  const taxEnabled = taxEnabledRow ? taxEnabledRow.value === "true" : true;
  const taxRate = Number(rows.find((r) => r.key === "tax_rate")?.value ?? "0");
  return { taxEnabled, taxRate };
}

export async function getStoreInfo() {
  const rows = await prisma.setting.findMany({
    where: { key: { in: ["store_name", "contact_email", "contact_phone"] } },
  });
  const storeName = rows.find((r) => r.key === "store_name")?.value ?? "Voltix";
  const contactEmail = rows.find((r) => r.key === "contact_email")?.value ?? "";
  const contactPhone = rows.find((r) => r.key === "contact_phone")?.value ?? "";
  return { storeName, contactEmail, contactPhone };
}
