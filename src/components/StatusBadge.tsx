const STYLES: Record<string, string> = {
  PENDING: "bg-accent-amber/20 text-[#8a6212]",
  PAID: "bg-accent-green/15 text-accent-green",
  FAILED: "bg-sale/15 text-sale",
  CANCELLED: "bg-line text-muted",
  REFUNDED: "bg-blue-tint text-blue",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-block text-[11px] font-semibold px-2 py-0.5 rounded ${STYLES[status] ?? "bg-line text-muted"}`}
    >
      {status}
    </span>
  );
}
