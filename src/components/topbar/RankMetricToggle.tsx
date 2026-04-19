import { useAppStore } from "@/store/useAppStore";

export function RankMetricToggle() {
  const rankMetric = useAppStore((s) => s.rankMetric);
  const setRankMetric = useAppStore((s) => s.setRankMetric);

  return (
    <div className="hidden md:inline-flex items-center control-surface h-9 p-0.5">
      {(["yield", "spread"] as const).map((m) => {
        const active = rankMetric === m;
        return (
          <button
            key={m}
            onClick={() => setRankMetric(m)}
            className={`px-3 h-8 text-[10.5px] uppercase tracking-[0.14em] font-medium rounded-[4px] transition-all ${
              active
                ? "bg-foreground text-background shadow-soft"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {m === "yield" ? "By yield" : "By spread"}
          </button>
        );
      })}
    </div>
  );
}
