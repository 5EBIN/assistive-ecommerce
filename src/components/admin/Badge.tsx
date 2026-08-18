export type BadgeTone = "green" | "amber" | "blue" | "red" | "gray";

const TONE_STYLES: Record<BadgeTone, string> = {
  green: "bg-accent-green/15 text-accent-green",
  amber: "bg-accent-amber/20 text-[#8a6212]",
  blue: "bg-blue-tint text-blue",
  red: "bg-sale/15 text-sale",
  gray: "bg-line text-muted",
};

export function Badge({ tone, children }: { tone: BadgeTone; children: React.ReactNode }) {
  return (
    <span
      className={`inline-flex items-center gap-1 text-[11px] font-bold px-[9px] py-[3px] rounded-full whitespace-nowrap ${TONE_STYLES[tone]}`}
    >
      {children}
    </span>
  );
}
