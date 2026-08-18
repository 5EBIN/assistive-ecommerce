"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatNpr } from "@/lib/format";

type Line = { id: string; name: string; variantLabel: string | null; qty: number; unitPriceNpr: number };

export function CheckoutForm({
  lines,
  subtotalNpr,
  taxEnabled,
  taxNpr,
  totalNpr,
  defaultContactName,
  defaultContactPhone,
}: {
  lines: Line[];
  subtotalNpr: number;
  taxEnabled: boolean;
  taxNpr: number;
  totalNpr: number;
  defaultContactName: string;
  defaultContactPhone: string;
}) {
  const router = useRouter();
  const [deliveryRequested, setDeliveryRequested] = useState(false);
  const [address, setAddress] = useState("");
  const [contactName, setContactName] = useState(defaultContactName);
  const [contactPhone, setContactPhone] = useState(defaultContactPhone);
  const [instructions, setInstructions] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        deliveryRequested,
        delivery: deliveryRequested
          ? { address, contactName, contactPhone, instructions: instructions || undefined }
          : undefined,
      }),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => null);
      setLoading(false);
      setError(typeof data?.error === "string" ? data.error : "Could not place order");
      return;
    }

    const data = await res.json();
    router.push(`/checkout/success?orderId=${data.orderId}`);
  }

  return (
    <main className="max-w-5xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold text-ink mb-5">Checkout</h1>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-5 items-start">
        <div className="space-y-5">
          <div className="bg-white border border-line rounded-lg p-4">
            <h2 className="font-semibold text-ink mb-3">Order items</h2>
            <div className="divide-y divide-line">
              {lines.map((line) => (
                <div key={line.id} className="py-2.5 flex justify-between text-sm">
                  <div>
                    <div className="text-ink">{line.name}</div>
                    {line.variantLabel && <div className="text-muted text-xs">{line.variantLabel}</div>}
                    <div className="text-muted text-xs">Qty {line.qty}</div>
                  </div>
                  <div className="font-medium">Rs. {formatNpr(line.unitPriceNpr * line.qty)}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-line rounded-lg p-4">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={deliveryRequested}
                onChange={(e) => setDeliveryRequested(e.target.checked)}
                className="accent-blue w-4 h-4 mt-0.5"
              />
              <span>
                <span className="block font-semibold text-sm text-ink">Arrange home delivery</span>
                <span className="block text-xs text-muted mt-0.5">
                  We&apos;ll pass your address and instructions to our delivery team. No delivery fee.
                </span>
              </span>
            </label>

            {deliveryRequested && (
              <div className="mt-4 space-y-3">
                <div>
                  <label className="block text-sm text-muted mb-1">Delivery address</label>
                  <textarea
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    required
                    rows={2}
                    className="w-full border border-line rounded px-3 py-2 text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm text-muted mb-1">Contact name</label>
                    <input
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      required
                      className="w-full border border-line rounded px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-muted mb-1">Contact phone</label>
                    <input
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      required
                      className="w-full border border-line rounded px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-muted mb-1">Delivery instructions (optional)</label>
                  <textarea
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value)}
                    rows={2}
                    className="w-full border border-line rounded px-3 py-2 text-sm"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        <aside className="bg-white border border-line rounded-lg p-4 sticky top-32">
          <h3 className="text-xs uppercase tracking-wide text-muted font-semibold mb-3">Order summary</h3>
          <div className="flex justify-between text-sm mb-1.5">
            <span className="text-muted">Subtotal</span>
            <span>Rs. {formatNpr(subtotalNpr)}</span>
          </div>
          {taxEnabled && (
            <div className="flex justify-between text-sm mb-1.5">
              <span className="text-muted">VAT</span>
              <span>Rs. {formatNpr(taxNpr)}</span>
            </div>
          )}
          <div className="flex justify-between font-bold text-base border-t border-line pt-3 mt-2">
            <span>Total</span>
            <span>Rs. {formatNpr(totalNpr)}</span>
          </div>
          {error && <p className="text-sale text-xs mt-3">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="mt-4 w-full bg-blue text-white rounded-lg px-4 py-3 font-semibold disabled:opacity-50"
          >
            {loading ? "Placing order…" : "Place order"}
          </button>
          <p className="text-xs text-muted mt-2 text-center">
            connectIPS payment integration is coming soon — orders are recorded as pending.
          </p>
        </aside>
      </form>
    </main>
  );
}
