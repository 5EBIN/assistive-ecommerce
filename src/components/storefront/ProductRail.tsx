"use client";

import { useRef } from "react";
import { ProductCard, type ProductCardData } from "./ProductCard";

export function ProductRail({ cards }: { cards: ProductCardData[] }) {
  const scrollRef = useRef<HTMLDivElement>(null);

  function scrollBy(amount: number) {
    scrollRef.current?.scrollBy({ left: amount, behavior: "smooth" });
  }

  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        onClick={() => scrollBy(-600)}
        aria-label="Scroll left"
        className="shrink-0 text-muted hover:text-blue text-2xl leading-none px-1"
      >
        ‹
      </button>
      <div
        ref={scrollRef}
        className="flex-1 flex gap-3 overflow-x-auto scrollbar-hide scroll-smooth snap-x snap-mandatory"
      >
        {cards.map((c) => (
          <div
            key={c.id}
            className="shrink-0 snap-start w-[150px] sm:w-[190px] md:w-[220px] lg:w-[250px] xl:w-[270px]"
          >
            <ProductCard product={c} />
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => scrollBy(600)}
        aria-label="Scroll right"
        className="shrink-0 text-muted hover:text-blue text-2xl leading-none px-1"
      >
        ›
      </button>
    </div>
  );
}
