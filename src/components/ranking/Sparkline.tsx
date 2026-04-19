interface SparklineProps {
  data: { date: string; y: number }[];
  width?: number;
  height?: number;
}

/**
 * Minimal, editorial sparkline.
 * - Soft area fill under the curve
 * - Faint baseline at the series mean for visual anchoring
 * - Single end-cap dot
 * - Trend color: red (yields up = bad for prices), green (down)
 */
export function Sparkline({ data, width = 132, height = 36 }: SparklineProps) {
  if (!data.length) return <svg width={width} height={height} aria-hidden />;

  const ys = data.map((d) => d.y);
  const min = Math.min(...ys);
  const max = Math.max(...ys);
  const span = max - min || 1;
  const stepX = width / (data.length - 1 || 1);
  const padY = 5;

  const toY = (v: number) => height - padY - ((v - min) / span) * (height - padY * 2);
  const points = data.map((d, i) => [i * stepX, toY(d.y)] as const);

  const path = points
    .map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`)
    .join(" ");

  // Closed area under curve
  const areaPath = `${path} L${(data.length - 1) * stepX},${height} L0,${height} Z`;

  const last = data[data.length - 1];
  const first = data[0];
  const trendUp = last.y >= first.y;
  const stroke = trendUp ? "hsl(var(--negative))" : "hsl(var(--positive))";

  const mean = ys.reduce((a, b) => a + b, 0) / ys.length;
  const meanY = toY(mean);
  const lastX = (data.length - 1) * stepX;
  const lastY = toY(last.y);

  const gradId = `spark-grad-${Math.abs(Math.round(first.y * 1000 + last.y * 1000))}`;

  return (
    <svg
      width={width}
      height={height}
      className="block ml-auto overflow-visible"
      aria-hidden
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity={0.18} />
          <stop offset="100%" stopColor={stroke} stopOpacity={0} />
        </linearGradient>
      </defs>
      {/* mean baseline */}
      <line
        x1={0}
        x2={width}
        y1={meanY}
        y2={meanY}
        stroke="hsl(var(--muted-foreground))"
        strokeOpacity={0.18}
        strokeDasharray="2 3"
        strokeWidth={0.75}
      />
      <path d={areaPath} fill={`url(#${gradId})`} />
      <path
        d={path}
        fill="none"
        strokeWidth={1.25}
        stroke={stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* end-cap halo + dot */}
      <circle cx={lastX} cy={lastY} r={3.2} fill={stroke} fillOpacity={0.18} />
      <circle cx={lastX} cy={lastY} r={1.7} fill={stroke} />
    </svg>
  );
}
