"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { formatNpr } from "@/lib/format";

type Variant = { id: string; sku: string; label: string; priceNpr: number | null; stockQty: number };

export function BuyBox({
  productId,
  basePriceNpr,
  mrpNpr,
  variants,
  productStockQty,
  taxEnabled,
}: {
  productId: string;
  basePriceNpr: number;
  mrpNpr: number | null;
  variants: Variant[];
  productStockQty: number;
  taxEnabled: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [selectedId, setSelectedId] = useState(variants[0]?.id ?? null);
  const [loading, setLoading] = useState<"cart" | "buy" | null>(null);
  const [message, setMessage] = useState<{ text: string; tone: "success" | "error" } | null>(null);

  const selected = variants.find((v) => v.id === selectedId) ?? null;

  const price = selected?.priceNpr ?? basePriceNpr;
  const stock = variants.length > 0 ? selected?.stockQty ?? 0 : productStockQty;
  const inStock = stock > 0;
  const lowStock = inStock && stock <= 10;
  const discountPct = mrpNpr && mrpNpr > price ? Math.round(((mrpNpr - price) / mrpNpr) * 100) : null;

  async function addToCart(): Promise<boolean> {
    if (variants.length > 0 && !selectedId) {
      setMessage({ text: "Please select a variant.", tone: "error" });
      return false;
    }

    const res = await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, variantId: selectedId, qty: 1 }),
    });

    if (res.status === 401) {
      router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
      return false;
    }
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      setMessage({
        text: typeof data?.error === "string" ? data.error : "Could not add to cart",
        tone: "error",
      });
      return false;
    }
    return true;
  }

  async function handleAddToCart() {
    setLoading("cart");
    setMessage(null);
    const ok = await addToCart();
    setLoading(null);
    if (ok) {
      setMessage({ text: "Added to cart.", tone: "success" });
      router.refresh();
    }
  }

  async function handleBuyNow() {
    setLoading("buy");
    setMessage(null);
    const ok = await addToCart();
    setLoading(null);
    if (ok) router.push("/checkout");
  }

  return (
    <aside className="sticky top-32 space-y-4">
      <div className="bg-[#fafbfc] border border-line rounded-lg p-4">
        <div className="flex items-baseline gap-3 flex-wrap">
          <span className="text-3xl font-extrabold text-sale">Rs. {formatNpr(price)}</span>
          {mrpNpr && mrpNpr > price && (
            <span className="text-base text-muted line-through">Rs. {formatNpr(mrpNpr)}</span>
          )}
          {discountPct !== null && <span className="text-sm font-bold text-accent-green">{discountPct}% OFF</span>}
        </div>
        {discountPct !== null && (
          <div className="inline-block mt-1.5 text-[11px] font-bold text-sale bg-[#fdecee] px-2 py-0.5 rounded">
            ⏳ Limited time offer
          </div>
        )}
        {taxEnabled && <div className="text-xs text-muted mt-1.5">Inclusive of all taxes (VAT)</div>}
      </div>

      {variants.length > 0 && (
        <div>
          <div className="text-sm text-muted mb-2">Variant</div>
          <div className="flex gap-2 flex-wrap">
            {variants.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setSelectedId(v.id)}
                className={`px-3.5 py-2 rounded-lg text-sm font-semibold border ${
                  v.id === selectedId ? "border-blue text-blue bg-blue-tint" : "border-line text-ink bg-white"
                }`}
              >
                {v.label} {v.id === selectedId ? "✓" : ""}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white border border-line rounded-lg p-4">
        <div
          className={`text-sm font-bold mb-1 flex items-center gap-1.5 ${
            !inStock ? "text-sale" : lowStock ? "text-accent-amber" : "text-accent-green"
          }`}
        >
          {!inStock ? "Out of stock" : lowStock ? `Only ${stock} left in stock!` : "✓ In stock"}
        </div>
        <div className="text-xs text-muted mb-3 flex items-center gap-1.5">🕐 Delivery in 3–5 days</div>
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={!inStock || loading !== null}
          className="w-full py-3 rounded-lg font-bold text-sm mb-2.5 border-[1.5px] border-blue text-blue disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading === "cart" ? "Adding…" : "Add to cart"}
        </button>
        <button
          type="button"
          onClick={handleBuyNow}
          disabled={!inStock || loading !== null}
          className="w-full py-3 rounded-lg font-bold text-sm bg-blue text-white disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading === "buy" ? "Processing…" : "Buy now"}
        </button>
        {message && (
          <p className={`text-xs text-center mt-2.5 ${message.tone === "error" ? "text-sale" : "text-accent-green"}`}>
            {message.text}
          </p>
        )}
        <div className="flex items-center gap-2 mt-3 text-xs text-muted border-t border-line pt-3">
          <span>🔒 Secure checkout via</span>
          <span className="font-bold text-blue">connectIPS</span>
        </div>
        <div className="text-xs text-muted mt-2">↩ 7-day replacement for manufacturing defects (terms apply)</div>
      </div>
    </aside>
  );
}
