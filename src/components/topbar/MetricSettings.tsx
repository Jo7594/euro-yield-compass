import { Settings2 } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import type { RowMetric } from "@/store/useAppStore";

const LABELS: Record<RowMetric, string> = {
  rank: "Rank number",
  yield: "10Y yield",
  spread: "Spread vs benchmark",
  change1d: "1-day change",
  change1m: "1-month change",
  change1y: "1-year change",
  vol: "30d volatility",
  spark: "Sparkline (90d)",
};

export function MetricSettings() {
  const visible = useAppStore((s) => s.visibleMetrics);
  const toggle = useAppStore((s) => s.toggleMetric);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Customize metrics">
          <Settings2 className="h-4 w-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72">
        <p className="text-tiny mb-3">Row metrics</p>
        <div className="space-y-2.5">
          {(Object.keys(LABELS) as RowMetric[]).map((m) => (
            <div key={m} className="flex items-center justify-between">
              <label htmlFor={`m-${m}`} className="text-sm">{LABELS[m]}</label>
              <Switch id={`m-${m}`} checked={visible[m]} onCheckedChange={() => toggle(m)} />
            </div>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
