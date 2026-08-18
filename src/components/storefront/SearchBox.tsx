"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { formatNpr } from "@/lib/format";

type Suggestion = { id: string; name: string; slug: string; basePriceNpr: number; brandName: string | null };

export function SearchBox() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      return;
    }

    const controller = new AbortController();
    const timeout = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}&autocomplete=true`, {
          signal: controller.signal,
        });
        if (res.ok) {
          setSuggestions(await res.json());
          setOpen(true);
        }
      } catch {
        // request superseded or aborted; ignore
      }
    }, 200);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [query]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setOpen(false);
    const trimmed = query.trim();
    if (trimmed) router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  }

  return (
    <div ref={containerRef} className="relative flex-1 max-w-xl">
      <form onSubmit={handleSubmit} className="flex bg-white rounded-lg overflow-hidden">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => suggestions.length > 0 && setOpen(true)}
          placeholder="Search electronics, brands and more…"
          className="flex-1 px-4 py-2 text-ink outline-none text-sm"
        />
        <button type="submit" className="bg-accent-amber text-[#3a2c00] px-5 font-semibold text-sm">
          Search
        </button>
      </form>
      {open && query.trim().length >= 2 && suggestions.length > 0 && (
        <div className="absolute top-full left-0 right-0 bg-white border border-line rounded-lg mt-1 shadow-lg z-50 overflow-hidden">
          {suggestions.map((s) => (
            <Link
              key={s.id}
              href={`/product/${s.slug}`}
              onClick={() => setOpen(false)}
              className="flex items-center justify-between px-4 py-2.5 text-sm hover:bg-blue-tint text-ink"
            >
              <span className="line-clamp-1">
                {s.brandName && <span className="text-blue font-semibold mr-1">{s.brandName}</span>}
                {s.name}
              </span>
              <span className="text-muted text-xs whitespace-nowrap ml-3">Rs. {formatNpr(s.basePriceNpr)}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
