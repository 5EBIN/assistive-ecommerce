"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatNpr } from "@/lib/format";

export type CartItemRow = {
  id: string;
  productSlug: string;
  productName: string;
  variantLabel: string | null;
  unitPriceNpr: number;
  qty: number;
  availableStock: number;
  available: boolean;
};

export function CartView({ items }: { items: CartItemRow[] }) {
  const router = useRouter();
  const [pendingId, setPendingId] = useState<string | null>(null);

  async function updateQty(id: string, qty: number) {
    setPendingId(id);
    await fetch(`/api/cart/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ qty }),
    });
    setPendingId(null);
    router.refresh();
  }

  async function removeItem(id: string) {
    setPendingId(id);
    await fetch(`/api/cart/${id}`, { method: "DELETE" });
    setPendingId(null);
    router.refresh();
  }

  if (items.length === 0) {
    return (
      <main className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-ink mb-2">Your cart is empty</h1>
        <p className="text-muted mb-5">Browse our catalogue and add something you like.</p>
        <Link href="/category/all" className="bg-blue text-white rounded-lg px-5 py-2.5 font-semibold inline-block">
          Browse products
        </Link>
      </main>
    );
  }

  const availableItems = items.filter((i) => i.available);
  const unavailableItems = items.filter((i) => !i.available);
  const totalItems = availableItems.reduce((sum, i) => sum + i.qty, 0);
  const subtotal = availableItems.reduce((sum, i) => sum + i.unitPriceNpr * i.qty, 0);
  const canCheckout = availableItems.length > 0 && unavailableItems.length === 0;

  return (
    <main className="max-w-5xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold text-ink mb-5">Shopping cart</h1>
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-5 items-start">
        <div className="bg-white border border-line rounded-lg divide-y divide-line">
          {availableItems.map((item) => (
            <CartRow
              key={item.id}
              item={item}
              pending={pendingId === item.id}
              onQtyChange={(qty) => updateQty(item.id, qty)}
              onRemove={() => removeItem(item.id)}
            />
          ))}
          {unavailableItems.length > 0 && (
            <div className="p-4">
              <h3 className="text-sm font-semibold text-sale mb-2">Unavailable items</h3>
              {unavailableItems.map((item) => (
                <CartRow
                  key={item.id}
                  item={item}
                  pending={pendingId === item.id}
                  onQtyChange={(qty) => updateQty(item.id, qty)}
                  onRemove={() => removeItem(item.id)}
                  unavailable
                />
              ))}
            </div>
          )}
        </div>

        <aside className="bg-white border border-line rounded-lg p-4 sticky top-32">
          <h3 className="text-xs uppercase tracking-wide text-muted font-semibold mb-3">Order summary</h3>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-muted">Items ({totalItems})</span>
            <span>Rs. {formatNpr(subtotal)}</span>
          </div>
          <div className="flex justify-between font-bold text-base border-t border-line pt-3 mt-2">
            <span>Total</span>
            <span>Rs. {formatNpr(subtotal)}</span>
          </div>
          {canCheckout ? (
            <Link
              href="/checkout"
              className="mt-4 block text-center rounded-lg px-4 py-3 font-semibold bg-blue text-white"
            >
              Proceed to checkout
            </Link>
          ) : (
            <>
              <button
                type="button"
                disabled
                className="mt-4 w-full text-center rounded-lg px-4 py-3 font-semibold bg-line text-muted cursor-not-allowed"
              >
                Proceed to checkout
              </button>
              {unavailableItems.length > 0 && (
                <p className="text-xs text-sale mt-2 text-center">Remove unavailable items to continue.</p>
              )}
            </>
          )}
        </aside>
      </div>
    </main>
  );
}

function CartRow({
  item,
  pending,
  onQtyChange,
  onRemove,
  unavailable,
}: {
  item: CartItemRow;
  pending: boolean;
  onQtyChange: (qty: number) => void;
  onRemove: () => void;
  unavailable?: boolean;
}) {
  return (
    <div className={`p-4 flex items-center gap-4 ${pending ? "opacity-50" : ""}`}>
      <div className="w-16 h-16 bg-[#fafbfc] border border-line rounded grid place-items-center text-2xl flex-shrink-0">
        📦
      </div>
      <div className="flex-1 min-w-0">
        <Link
          href={`/product/${item.productSlug}`}
          className="font-medium text-sm text-ink hover:text-blue line-clamp-2"
        >
          {item.productName}
        </Link>
        {item.variantLabel && <div className="text-xs text-muted mt-0.5">{item.variantLabel}</div>}
        {unavailable && <div className="text-xs text-sale font-semibold mt-1">Out of stock</div>}
        <div className="text-sm font-semibold text-ink mt-1">Rs. {formatNpr(item.unitPriceNpr)}</div>
      </div>
      {!unavailable && (
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={pending || item.qty <= 1}
            onClick={() => onQtyChange(item.qty - 1)}
            className="w-7 h-7 border border-line rounded text-sm disabled:opacity-40"
          >
            −
          </button>
          <span className="w-6 text-center text-sm">{item.qty}</span>
          <button
            type="button"
            disabled={pending || item.qty >= item.availableStock}
            onClick={() => onQtyChange(item.qty + 1)}
            className="w-7 h-7 border border-line rounded text-sm disabled:opacity-40"
          >
            +
          </button>
        </div>
      )}
      <button type="button" disabled={pending} onClick={onRemove} className="text-sale text-sm font-medium">
        Remove
      </button>
    </div>
  );
}
