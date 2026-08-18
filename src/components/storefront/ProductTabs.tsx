"use client";

import { useState } from "react";

type TabKey = "specs" | "desc" | "rev";

export function ProductTabs({
  specsPanel,
  descriptionPanel,
  reviewsPanel,
  reviewCount,
}: {
  specsPanel: React.ReactNode;
  descriptionPanel: React.ReactNode;
  reviewsPanel: React.ReactNode;
  reviewCount: number;
}) {
  const [tab, setTab] = useState<TabKey>("specs");

  const tabs: { key: TabKey; label: string }[] = [
    { key: "specs", label: "Specifications" },
    { key: "desc", label: "Description" },
    { key: "rev", label: `Reviews (${reviewCount})` },
  ];

  return (
    <div className="mt-8">
      <div className="flex gap-1 border-b-2 border-line overflow-x-auto">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`px-4 py-3 text-sm font-semibold whitespace-nowrap -mb-0.5 border-b-2 ${
              tab === t.key ? "text-blue border-blue" : "text-muted border-transparent"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="bg-white border border-line border-t-0 rounded-b-lg p-5">
        {tab === "specs" && specsPanel}
        {tab === "desc" && descriptionPanel}
        {tab === "rev" && reviewsPanel}
      </div>
    </div>
  );
}
