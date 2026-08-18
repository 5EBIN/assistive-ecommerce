"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatNpr } from "@/lib/format";

export type ProductCardData = {
  id: string;
  slug: string;
  name: string;
  brandName: string | null;
  basePriceNpr: number;
  mrpNpr: number | null;
  bestseller: boolean;
  inStock: boolean;
  stockLabel: string;
  avgRating: number | null;
  reviewCount: number;
  thumbnailUrl?: string | null;
  warrantyText?: string | null;
};

export function ProductCard({ product }: { product: ProductCardData }) {
  const router = useRouter();
  const [adding, setAdding] = useState(false);

  const discountPct =
    product.mrpNpr && product.mrpNpr > product.basePriceNpr
      ? Math.round(((product.mrpNpr - product.basePriceNpr) / product.mrpNpr) * 100)
      : null;

  async function handleQuickAdd(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!product.inStock || adding) return;
    setAdding(true);
    const res = await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: product.id, qty: 1 }),
    });
    setAdding(false);
    if (res.status === 401) {
      router.push(`/login?redirect=${encodeURIComponent(`/product/${product.slug}`)}`);
      return;
    }
    if (res.ok) router.refresh();
  }

  return (
    <Link
      href={`/product/${product.slug}`}
      className="group bg-white p-2.5 rounded-xl flex flex-col transition-[transform,box-shadow] duration-150 ease-out hover:shadow-[0_4px_18px_rgba(20,40,70,0.10)] hover:-translate-y-[3px]"
    >
      <div
        className="aspect-square rounded-[14px] border border-[#e6e9ee] relative grid place-items-center p-4 overflow-hidden"
        style={{ background: "linear-gradient(160deg, #f7f9fc, #eef3f8)" }}
      >
        {discountPct !== null && (
          <span className="absolute top-0 left-0 z-10">
            <span className="block h-[3px] w-[34px] bg-[#f4a3a9] rounded-tl-[4px]" />
            <span className="block bg-sale text-white text-[11px] font-extrabold px-[9px] py-1 rounded-[0_4px_4px_0]">
              {discountPct}% OFF
            </span>
          </span>
        )}
        {product.bestseller && (
          <span className="absolute top-2 right-2 bg-accent-green text-white text-[10px] font-bold px-1.5 py-0.5 rounded z-10 tracking-[0.3px]">
            BESTSELLER
          </span>
        )}

        {product.thumbnailUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.thumbnailUrl} alt={product.name} className="h-full w-full object-contain" />
        ) : (
          <span className="text-5xl">📦</span>
        )}

        {product.warrantyText && (
          <span className="absolute bottom-2 left-2 bg-blue text-white text-[10px] font-semibold px-1.5 py-0.5 rounded z-10">
            {product.warrantyText}
          </span>
        )}

        <button
          type="button"
          onClick={handleQuickAdd}
          disabled={!product.inStock}
          aria-label="Add to cart"
          className="absolute bottom-2 right-2 h-9 w-9 group-hover:w-[72px] rounded-[18px] bg-[#0571DC] text-white grid place-items-center shadow-[0_2px_6px_rgba(0,0,0,0.15)] transition-[width,background-color] duration-200 ease-out overflow-hidden whitespace-nowrap active:bg-[#0356A8] hover:bg-[#0463bf] disabled:opacity-40 disabled:cursor-not-allowed z-10"
        >
          <span className="text-xl leading-none group-hover:hidden">{adding ? "…" : "+"}</span>
          <span className="hidden group-hover:inline text-[12px] font-semibold">{adding ? "…" : "+ Add"}</span>
        </button>
      </div>

      <div className="flex items-center justify-center gap-1 mt-[5px]">
        {[0, 1, 2, 3, 4].map((i) => (
          <span
            key={i}
            className={`h-[3px] rounded-[2px] ${i === 0 ? "w-[10px] bg-blue" : "w-[5px] bg-[#d0d6de]"}`}
          />
        ))}
      </div>

      <div className="px-1 pt-[6px] pb-0.5 flex flex-col flex-1">
        {product.brandName && (
          <div className="text-[11px] font-bold uppercase text-blue tracking-[0.4px] mb-[1px]">
            {product.brandName}
          </div>
        )}
        <div className="text-[13px] font-normal leading-[1.3] text-ink line-clamp-2 min-h-[32px] mb-[3px]">
          {product.name}
        </div>
        <div className="flex items-center gap-1 text-[12px] mt-1 mb-1">
          {product.reviewCount > 0 ? (
            <>
              <span className="text-accent-amber">★</span>
              <span className="font-bold text-ink">{product.avgRating?.toFixed(1)}</span>
              <span className="text-muted">({product.reviewCount})</span>
            </>
          ) : (
            <span className="text-muted">No ratings yet</span>
          )}
        </div>
        <div className="flex items-baseline gap-[7px] flex-wrap my-[1px]">
          <span className="text-[17px] font-extrabold text-ink">
            <small className="text-[11px] font-semibold">Rs.</small> {formatNpr(product.basePriceNpr)}
          </span>
          {product.mrpNpr && (
            <span className="text-xs text-muted line-through">Rs. {formatNpr(product.mrpNpr)}</span>
          )}
        </div>
        <div
          className={`text-[11px] font-semibold mt-[3px] ${product.inStock ? "text-accent-green" : "text-sale"}`}
        >
          {product.inStock ? "✓ " : ""}
          {product.stockLabel}
        </div>
        <div className="flex items-center gap-1.5 mt-[5px]">
          <span className="text-[10.5px] px-2 py-[2px] rounded-[5px] bg-[#eef3f8] text-[#46566a]">connectIPS</span>
          <span className="text-[10.5px] px-2 py-[2px] rounded-[5px] bg-[#eef3f8] text-[#46566a]">🕐 3–5 days</span>
        </div>
      </div>
    </Link>
  );
}
