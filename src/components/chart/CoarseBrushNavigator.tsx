import { Brush, Line, LineChart, ResponsiveContainer, XAxis, YAxis } from "recharts";
import type { BrushIndexRange } from "@/lib/chartBrush";
import { resolveBrushIndices } from "@/lib/chartBrush";
import { COUNTRY_CHART_COLOR } from "@/lib/countryChartStyles";

type NavigatorRow = Record<string, unknown>;

export function CoarseBrushNavigator({
  navigatorData,
  brushRange,
  onBrushChange,
}: {
  navigatorData: NavigatorRow[];
  brushRange: BrushIndexRange;
  onBrushChange: (r: BrushIndexRange) => void;
}) {
  const n = navigatorData.length;
  const { start, end } = resolveBrushIndices(brushRange, n);
  return (
    <div className="h-[52px] w-full mt-1 shrink-0">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={navigatorData} margin={{ top: 2, right: 8, bottom: 2, left: 0 }}>
          <XAxis dataKey="date" hide />
          <YAxis hide />
          <Line
            type="linear"
            dataKey="DE"
            dot={false}
            strokeWidth={1}
            stroke={COUNTRY_CHART_COLOR.DE}
            isAnimationActive={false}
          />
          <Brush
            dataKey="date"
            height={22}
            stroke="hsl(var(--muted-foreground))"
            travellerWidth={8}
            startIndex={start}
            endIndex={end}
            tickFormatter={() => ""}
            onChange={(range) => {
              if (
                range &&
                typeof range.startIndex === "number" &&
                typeof range.endIndex === "number"
              ) {
                onBrushChange({ startIndex: range.startIndex, endIndex: range.endIndex });
              }
            }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
