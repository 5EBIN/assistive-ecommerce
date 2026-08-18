"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function BlockCustomerButton({ customerId, blocked }: { customerId: string; blocked: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleToggle() {
    const confirmed = confirm(
      blocked ? "Unblock this customer? They'll be able to log in again." : "Block this customer from logging in?"
    );
    if (!confirmed) return;

    setLoading(true);
    const res = await fetch(`/api/admin/customers/${customerId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ blocked: !blocked }),
    });
    setLoading(false);

    if (res.ok) router.refresh();
    else alert("Could not update customer.");
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={loading}
      className={`rounded-lg px-4 py-2 text-sm font-semibold disabled:opacity-50 ${
        blocked ? "bg-blue text-white" : "border-[1.5px] border-sale text-sale"
      }`}
    >
      {loading ? "Saving…" : blocked ? "Unblock customer" : "Block customer"}
    </button>
  );
}
