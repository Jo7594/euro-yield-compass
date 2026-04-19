import { useAppStore } from "@/store/useAppStore";

export function RankMetricToggle() {
  const rankMetric = useAppStore((s) => s.rankMetric);
  const setRankMetric = useAppStore((s) => s.setRankMetric);

  return (
    <div className="hidden md:inline-flex items-center rounded-md border border-border p-0.5 bg-secondary/40">
      {(["yield", "spread"] as const).map((m) => (
        <button
          key={m}
          onClick={() => setRankMetric(m)}
          className={`px-2.5 h-7 text-[11px] uppercase tracking-wider rounded-sm transition-colors ${
            rankMetric === m
              ? "bg-background text-foreground shadow-soft"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {m === "yield" ? "By yield" : "By spread"}
        </button>
      ))}
    </div>
  );
}
