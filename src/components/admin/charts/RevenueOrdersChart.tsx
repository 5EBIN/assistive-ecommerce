export type RevenueOrdersPoint = { label: string; revenueNpr: number; orders: number };

const WIDTH = 640;
const HEIGHT = 200;
const TOP = 10;
const BASELINE = 170;

export function RevenueOrdersChart({ data }: { data: RevenueOrdersPoint[] }) {
  const n = data.length;
  const x = (i: number) => (n <= 1 ? 0 : (i / (n - 1)) * WIDTH);

  const revenues = data.map((d) => d.revenueNpr);
  const orders = data.map((d) => d.orders);
  const maxRevenue = Math.max(...revenues, 1);
  const minRevenue = Math.min(...revenues, 0);
  const maxOrders = Math.max(...orders, 1);
  const minOrders = Math.min(...orders, 0);

  const yFor = (v: number, min: number, max: number) =>
    max === min ? (TOP + BASELINE) / 2 : TOP + (1 - (v - min) / (max - min)) * (BASELINE - TOP);

  const revenuePoints = data.map((d, i) => `${x(i)},${yFor(d.revenueNpr, minRevenue, maxRevenue)}`).join(" L ");
  const orderPoints = data.map((d, i) => `${x(i)},${yFor(d.orders, minOrders, maxOrders)}`).join(" L ");
  const areaPath = `M ${revenuePoints} L ${WIDTH},${HEIGHT} L 0,${HEIGHT} Z`;

  return (
    <div>
      <div className="flex gap-4 text-[12px] text-muted mb-2.5">
        <span className="flex items-center gap-1.5">
          <i className="w-2.5 h-2.5 rounded-[3px] inline-block bg-blue" />
          Revenue
        </span>
        <span className="flex items-center gap-1.5">
          <i className="w-2.5 h-2.5 rounded-[3px] inline-block bg-[#bcdcfa]" />
          Orders
        </span>
      </div>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none" height={HEIGHT} className="w-full block">
        <defs>
          <linearGradient id="revenueOrdersGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0571dc" stopOpacity=".22" />
            <stop offset="1" stopColor="#0571dc" stopOpacity="0" />
          </linearGradient>
        </defs>
        <line x1="0" y1="160" x2={WIDTH} y2="160" stroke="#eef1f5" />
        <line x1="0" y1="110" x2={WIDTH} y2="110" stroke="#eef1f5" />
        <line x1="0" y1="60" x2={WIDTH} y2="60" stroke="#eef1f5" />
        <line x1="0" y1="10" x2={WIDTH} y2="10" stroke="#eef1f5" />
        <path d={areaPath} fill="url(#revenueOrdersGradient)" />
        <path d={`M ${revenuePoints}`} fill="none" stroke="#0562B0" strokeWidth="2.5" />
        <path d={`M ${orderPoints}`} fill="none" stroke="#bcdcfa" strokeWidth="2" strokeDasharray="4 4" />
      </svg>
    </div>
  );
}
