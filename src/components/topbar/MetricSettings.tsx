import { Settings2 } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import type { RowMetric } from "@/store/useAppStore";

const SECTIONS: { title: string; items: { key: RowMetric; label: string; sub?: string }[] }[] = [
  {
    title: "Core",
    items: [
      { key: "yield", label: "10Y yield", sub: "Annualized %" },
      { key: "spread", label: "Spread", sub: "vs benchmark, bp" },
    ],
  },
  {
    title: "Momentum",
    items: [
      { key: "change1d", label: "1-day change", sub: "bp" },
      { key: "change1m", label: "1-month change", sub: "bp" },
      { key: "change1y", label: "1-year change", sub: "bp" },
    ],
  },
  {
    title: "Risk",
    items: [
      { key: "vol", label: "30-day volatility", sub: "σ of daily Δy" },
      { key: "spark", label: "Sparkline", sub: "last 90 trading days" },
    ],
  },
];

export function MetricSettings() {
  const visible = useAppStore((s) => s.visibleMetrics);
  const toggle = useAppStore((s) => s.toggleMetric);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          aria-label="Customize metrics"
          className="h-9 w-9 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors flex items-center justify-center"
        >
          <Settings2 className="h-4 w-4" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0 border-border shadow-elevated">
        <div className="px-4 py-3 border-b border-border">
          <p className="text-tiny mb-1">Display</p>
          <h4 className="font-serif text-[18px] leading-none">Row metrics</h4>
        </div>
        <div className="px-4 py-3 space-y-4 max-h-[60vh] overflow-auto">
          {SECTIONS.map((section) => (
            <div key={section.title}>
              <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground mb-2">
                {section.title}
              </p>
              <div className="space-y-2.5">
                {section.items.map((item) => (
                  <div key={item.key} className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <label htmlFor={`m-${item.key}`} className="text-[13px] block leading-tight">
                        {item.label}
                      </label>
                      {item.sub && (
                        <p className="text-[10.5px] text-muted-foreground mt-0.5">
                          {item.sub}
                        </p>
                      )}
                    </div>
                    <Switch
                      id={`m-${item.key}`}
                      checked={visible[item.key]}
                      onCheckedChange={() => toggle(item.key)}
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
