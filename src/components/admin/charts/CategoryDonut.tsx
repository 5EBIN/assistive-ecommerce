export type CategorySegment = { label: string; pct: number; color: string };

const RADIUS = 15.9;

export function CategoryDonut({ segments }: { segments: CategorySegment[] }) {
  const arcs = segments.map((seg, i) => {
    const cumulative = segments.slice(0, i).reduce((sum, prev) => sum + prev.pct, 0);
    return { ...seg, dasharray: `${seg.pct} ${100 - seg.pct}`, dashoffset: -cumulative };
  });

  if (segments.length === 0) {
    return <p className="text-muted text-sm">No category sales yet.</p>;
  }

  return (
    <div className="flex items-center gap-5 py-1.5">
      <svg width="120" height="120" viewBox="0 0 42 42" className="flex-none">
        <circle cx="21" cy="21" r={RADIUS} fill="none" stroke="#eef1f5" strokeWidth="6" />
        {arcs.map((a) => (
          <circle
            key={a.label}
            cx="21"
            cy="21"
            r={RADIUS}
            fill="none"
            stroke={a.color}
            strokeWidth="6"
            strokeDasharray={a.dasharray}
            strokeDashoffset={a.dashoffset}
          />
        ))}
      </svg>
      <div className="flex-1 flex flex-col gap-[9px]">
        {segments.map((seg) => (
          <div key={seg.label} className="flex items-center gap-[9px] text-[13px]">
            <span className="w-2.5 h-2.5 rounded-[3px] inline-block flex-none" style={{ background: seg.color }} />
            {seg.label}
            <span className="ml-auto font-bold text-[12.5px]">{seg.pct}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
