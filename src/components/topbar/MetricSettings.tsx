import { useMemo } from "react";
import { Settings2 } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { useT } from "@/i18n/useT";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import type { RowMetric } from "@/store/useAppStore";

export function MetricSettings() {
  const visible = useAppStore((s) => s.visibleMetrics);
  const toggle = useAppStore((s) => s.toggleMetric);
  const t = useT();

  const sections = useMemo(
    () =>
      [
        {
          title: t("metric.core"),
          items: [
            { key: "yield" as const, label: t("metric.yield"), sub: t("metric.yieldSub") },
            { key: "spread" as const, label: t("metric.spread"), sub: t("metric.spreadSub") },
          ],
        },
        {
          title: t("metric.momentum"),
          items: [
            { key: "change1d" as const, label: t("metric.c1d"), sub: t("metric.c1dSub") },
            { key: "change1m" as const, label: t("metric.c1m"), sub: t("metric.c1mSub") },
            { key: "change1y" as const, label: t("metric.c1y"), sub: t("metric.c1ySub") },
          ],
        },
        {
          title: t("metric.risk"),
          items: [
            { key: "vol" as const, label: t("metric.vol"), sub: t("metric.volSub") },
            { key: "spark" as const, label: t("metric.spark"), sub: t("metric.sparkSub") },
          ],
        },
      ] satisfies { title: string; items: { key: RowMetric; label: string; sub?: string }[] }[],
    [t],
  );

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          aria-label={t("metric.aria")}
          className="h-9 w-9 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors flex items-center justify-center"
        >
          <Settings2 className="h-4 w-4" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0 border-border shadow-elevated">
        <div className="px-4 py-3 border-b border-border">
          <p className="text-tiny mb-1">{t("metric.display")}</p>
          <h4 className="font-serif text-[18px] leading-none">{t("metric.rowTitle")}</h4>
        </div>
        <div className="px-4 py-3 space-y-4 max-h-[60vh] overflow-auto">
          {sections.map((section) => (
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
