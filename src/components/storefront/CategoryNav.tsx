"use client";

import Link from "next/link";
import { useRef } from "react";

type Category = { id: string; name: string; slug: string; icon: string | null; imageUrl: string | null };

export function CategoryNav({ categories }: { categories: Category[] }) {
  const scrollRef = useRef<HTMLDivElement>(null);

  function scrollBy(amount: number) {
    scrollRef.current?.scrollBy({ left: amount, behavior: "smooth" });
  }

  return (
    <nav className="bg-white border-b border-line shadow-sm sticky top-16 z-40">
      <div className="max-w-[1440px] min-[1600px]:max-w-[1520px] mx-auto px-6 h-12 flex items-center gap-1">
        <button
          type="button"
          onClick={() => scrollBy(-220)}
          aria-label="Scroll categories left"
          className="shrink-0 text-muted hover:text-blue text-2xl leading-none px-1"
        >
          ‹
        </button>
        <div ref={scrollRef} className="flex items-center gap-1 overflow-x-auto scrollbar-hide scroll-smooth">
          <Link
            href="/category/all"
            className="bg-blue text-white font-semibold px-3 py-2 rounded-lg text-sm whitespace-nowrap shrink-0"
          >
            ☰ All Categories
          </Link>
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/category/${c.slug}`}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-ink hover:bg-blue-tint hover:text-blue whitespace-nowrap shrink-0"
            >
              {c.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={c.imageUrl} alt="" className="w-6 h-6 rounded-full object-cover shrink-0" />
              ) : (
                c.icon && <span className="text-base">{c.icon}</span>
              )}
              {c.name}
            </Link>
          ))}
        </div>
        <button
          type="button"
          onClick={() => scrollBy(220)}
          aria-label="Scroll categories right"
          className="shrink-0 text-muted hover:text-blue text-2xl leading-none px-1"
        >
          ›
        </button>
      </div>
    </nav>
  );
}
