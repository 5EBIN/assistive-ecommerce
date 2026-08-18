"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  storeName: string;
  contactEmail: string;
  contactPhone: string;
  taxEnabled: boolean;
  taxRate: number;
};

export function SettingsForm({ storeName, contactEmail, contactPhone, taxEnabled, taxRate }: Props) {
  const router = useRouter();
  const [name, setName] = useState(storeName);
  const [email, setEmail] = useState(contactEmail);
  const [phone, setPhone] = useState(contactPhone);
  const [taxOn, setTaxOn] = useState(taxEnabled);
  const [rate, setRate] = useState(String(taxRate));
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSaved(false);

    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        storeName: name,
        contactEmail: email,
        contactPhone: phone,
        taxEnabled: taxOn,
        taxRate: Number(rate),
      }),
    });

    setLoading(false);
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      setError(typeof data?.error === "string" ? data.error : "Could not save settings");
      return;
    }
    setSaved(true);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm text-muted mb-1">Store name</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="w-full border border-line rounded px-3 py-2"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-muted mb-1">Contact email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border border-line rounded px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-sm text-muted mb-1">Contact phone</label>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full border border-line rounded px-3 py-2"
          />
        </div>
      </div>
      <div>
        <label className="block text-sm text-muted mb-1">Currency</label>
        <input value="NPR" disabled className="w-full border border-line rounded px-3 py-2 bg-blue-tint text-muted" />
      </div>
      <div className="border-t border-line pt-4 flex items-center justify-between">
        <div>
          <div className="font-medium text-ink">Tax / VAT</div>
          <div className="text-muted text-xs">When off, the VAT line disappears from cart, checkout, orders and invoices.</div>
        </div>
        <button
          type="button"
          onClick={() => setTaxOn((v) => !v)}
          role="switch"
          aria-checked={taxOn}
          className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
            taxOn ? "bg-blue" : "bg-line"
          }`}
        >
          <span
            className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
              taxOn ? "translate-x-[18px]" : "translate-x-1"
            }`}
          />
        </button>
      </div>
      {taxOn && (
        <div>
          <label className="block text-sm text-muted mb-1">VAT rate (%)</label>
          <input
            type="number"
            min="0"
            max="100"
            step="0.01"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            className="w-full border border-line rounded px-3 py-2 max-w-[160px]"
          />
        </div>
      )}
      {error && <p className="text-sale text-sm">{error}</p>}
      {saved && !error && <p className="text-green-700 text-sm">Settings saved.</p>}
      <button
        type="submit"
        disabled={loading}
        className="bg-blue text-white rounded px-4 py-2 font-semibold disabled:opacity-50"
      >
        {loading ? "Saving…" : "Save changes"}
      </button>
    </form>
  );
}
