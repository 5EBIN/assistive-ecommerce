"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export type BrandFacet = { slug: string; name: string; count: number };
export type SpecFacetGroup = {
  attributeId: string;
  name: string;
  values: { value: string; count: number }[];
};

const RATING_OPTIONS = [4, 3];

export function FilterSidebar({
  brands,
  specGroups,
  selectedBrands,
  selectedMinPrice,
  selectedMaxPrice,
  selectedRating,
  selectedSpecs,
}: {
  brands: BrandFacet[];
  specGroups: SpecFacetGroup[];
  selectedBrands: string[];
  selectedMinPrice?: number;
  selectedMaxPrice?: number;
  selectedRating?: number;
  selectedSpecs: Record<string, string[]>;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [minPrice, setMinPrice] = useState(selectedMinPrice?.toString() ?? "");
  const [maxPrice, setMaxPrice] = useState(selectedMaxPrice?.toString() ?? "");
  const [brandQuery, setBrandQuery] = useState("");

  const visibleBrands = brandQuery
    ? brands.filter((b) => b.name.toLowerCase().includes(brandQuery.toLowerCase()))
    : brands;

  function navigate(mutate: (params: URLSearchParams) => void) {
    const params = new URLSearchParams(searchParams.toString());
    mutate(params);
    params.delete("page");
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  }

  function toggleBrand(slug: string) {
    navigate((params) => {
      const next = selectedBrands.includes(slug)
        ? selectedBrands.filter((b) => b !== slug)
        : [...selectedBrands, slug];
      if (next.length) params.set("brand", next.join(","));
      else params.delete("brand");
    });
  }

  function applyPrice() {
    navigate((params) => {
      if (minPrice) params.set("minPrice", minPrice);
      else params.delete("minPrice");
      if (maxPrice) params.set("maxPrice", maxPrice);
      else params.delete("maxPrice");
    });
  }

  function toggleRating(rating: number) {
    navigate((params) => {
      if (selectedRating === rating) params.delete("rating");
      else params.set("rating", rating.toString());
    });
  }

  function toggleSpec(attributeId: string, value: string) {
    navigate((params) => {
      const current = selectedSpecs[attributeId] ?? [];
      const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
      const key = `spec_${attributeId}`;
      if (next.length) params.set(key, next.join(","));
      else params.delete(key);
    });
  }

  const hasFilters =
    selectedBrands.length > 0 ||
    selectedMinPrice !== undefined ||
    selectedMaxPrice !== undefined ||
    selectedRating !== undefined ||
    Object.keys(selectedSpecs).length > 0;

  return (
    <aside className="bg-white border border-line rounded-xl overflow-hidden sticky top-32">
      <div className="p-5 border-b border-line flex items-center justify-between">
        <h3 className="text-base text-ink font-bold">Filters</h3>
        {hasFilters && (
          <button type="button" onClick={() => router.push(pathname)} className="text-blue text-xs font-semibold">
            Clear all
          </button>
        )}
      </div>

      {brands.length > 0 && (
        <div className="p-5 border-b border-line">
          <h4 className="text-sm text-ink font-bold mb-3">Brand</h4>
          {brands.length > 5 && (
            <div className="relative mb-3">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted text-sm">⌕</span>
              <input
                value={brandQuery}
                onChange={(e) => setBrandQuery(e.target.value)}
                placeholder="Search Brand"
                className="w-full border border-line rounded-full pl-8 pr-3 py-2 text-sm outline-none focus:border-blue"
              />
            </div>
          )}
          <div className="space-y-2.5">
            {visibleBrands.map((b) => (
              <label key={b.slug} className="flex items-center gap-2.5 text-sm text-[#37434f] cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedBrands.includes(b.slug)}
                  onChange={() => toggleBrand(b.slug)}
                  className="accent-blue w-4 h-4"
                />
                {b.name}
                <span className="ml-auto text-muted text-xs">{b.count}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      <div className="p-5 border-b border-line">
        <h4 className="text-sm text-ink font-bold mb-3">Price (Rs.)</h4>
        <div className="flex items-center gap-2">
          <input
            type="number"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="Min"
            className="w-full border border-line rounded-lg px-3 py-2 text-sm outline-none focus:border-blue"
          />
          <span className="text-muted">–</span>
          <input
            type="number"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Max"
            className="w-full border border-line rounded-lg px-3 py-2 text-sm outline-none focus:border-blue"
          />
        </div>
        <button
          type="button"
          onClick={applyPrice}
          className="mt-3 text-blue text-sm font-semibold"
        >
          Apply
        </button>
      </div>

      <div className="p-5 border-b border-line">
        <h4 className="text-sm text-ink font-bold mb-3">Rating</h4>
        <div className="space-y-2.5">
          {RATING_OPTIONS.map((r) => (
            <label key={r} className="flex items-center gap-2.5 text-sm text-[#37434f] cursor-pointer">
              <input
                type="checkbox"
                checked={selectedRating === r}
                onChange={() => toggleRating(r)}
                className="accent-blue w-4 h-4"
              />
              {"★".repeat(r)}
              {"☆".repeat(5 - r)} &amp; up
            </label>
          ))}
        </div>
      </div>

      {specGroups.map((group) => (
        <div key={group.attributeId} className="p-5 border-b border-line last:border-b-0">
          <h4 className="text-sm text-ink font-bold mb-3">{group.name}</h4>
          <div className="space-y-2.5">
            {group.values.map((v) => (
              <label key={v.value} className="flex items-center gap-2.5 text-sm text-[#37434f] cursor-pointer">
                <input
                  type="checkbox"
                  checked={(selectedSpecs[group.attributeId] ?? []).includes(v.value)}
                  onChange={() => toggleSpec(group.attributeId, v.value)}
                  className="accent-blue w-4 h-4"
                />
                {v.value}
                <span className="ml-auto text-muted text-xs">{v.count}</span>
              </label>
            ))}
          </div>
        </div>
      ))}
    </aside>
  );
}
