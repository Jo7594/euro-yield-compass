interface SparklineProps {
  data: { date: string; y: number }[];
  width?: number;
  height?: number;
}

export function Sparkline({ data, width = 120, height = 32 }: SparklineProps) {
  if (!data.length) return <svg width={width} height={height} />;
  const ys = data.map((d) => d.y);
  const min = Math.min(...ys);
  const max = Math.max(...ys);
  const span = max - min || 1;
  const stepX = width / (data.length - 1 || 1);

  const path = data
    .map((d, i) => {
      const x = i * stepX;
      const y = height - 4 - ((d.y - min) / span) * (height - 8);
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  const last = data[data.length - 1];
  const first = data[0];
  const trendUp = last.y >= first.y;

  return (
    <svg width={width} height={height} className="overflow-visible block ml-auto">
      <path
        d={path}
        fill="none"
        strokeWidth={1.25}
        stroke={trendUp ? "hsl(var(--negative))" : "hsl(var(--positive))"}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.85}
      />
      <circle
        cx={(data.length - 1) * stepX}
        cy={height - 4 - ((last.y - min) / span) * (height - 8)}
        r={1.8}
        fill={trendUp ? "hsl(var(--negative))" : "hsl(var(--positive))"}
      />
    </svg>
  );
}
