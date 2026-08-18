"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

export type BannerSlide = { id: string; title: string; imageUrl: string; linkUrl: string | null };

export function BannerCarousel({
  banners,
  heightClassName,
  intervalMs = 5000,
}: {
  banners: BannerSlide[];
  heightClassName: string;
  intervalMs?: number;
}) {
  const [index, setIndex] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (banners.length <= 1) return;
    timerRef.current = setInterval(() => {
      setIndex((i) => (i + 1) % banners.length);
    }, intervalMs);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [banners.length, intervalMs]);

  function go(delta: number) {
    setIndex((i) => (i + delta + banners.length) % banners.length);
    if (timerRef.current) clearInterval(timerRef.current);
    if (banners.length > 1) {
      timerRef.current = setInterval(() => {
        setIndex((i) => (i + 1) % banners.length);
      }, intervalMs);
    }
  }

  if (banners.length === 0) return null;

  const banner = banners[index];
  const img = (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={banner.imageUrl} alt={banner.title} className={`w-full object-cover rounded-xl ${heightClassName}`} />
  );

  return (
    <div className="relative">
      {banner.linkUrl ? <Link href={banner.linkUrl}>{img}</Link> : img}
      {banners.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Previous banner"
            className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-ink rounded-full w-8 h-8 flex items-center justify-center text-lg shadow"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next banner"
            className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-ink rounded-full w-8 h-8 flex items-center justify-center text-lg shadow"
          >
            ›
          </button>
        </>
      )}
    </div>
  );
}
