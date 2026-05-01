import { useMemo } from "react";
import { Link } from "react-router-dom";
import { COUNTRIES } from "@/data/countries";
import { BY_DATE, DATES } from "@/data/yields";
import { CustomAnalysisControls } from "@/components/customAnalysis/CustomAnalysisControls";
import { CustomAnalysisChart } from "@/components/customAnalysis/CustomAnalysisChart";
import { LanguageSwitch } from "@/components/topbar/LanguageSwitch";
import { processCustomAnalysisData, type RawBondPoint } from "@/lib/customAnalysis";
import { downsampleRows } from "@/lib/chartSampling";
import { useCustomAnalysisStore } from "@/store/useCustomAnalysisStore";
import { useT } from "@/i18n/useT";
import { cn } from "@/lib/utils";

const CHART_MAX_POINTS = 900;

function useRawBondData(): RawBondPoint[] {
  return useMemo(() => {
    const out: RawBondPoint[] = [];
    for (const d of DATES) {
      const map = BY_DATE.get(d);
      if (!map) continue;
      for (const c of COUNTRIES) {
        const v = map.get(c.code);
        if (typeof v === "number" && Number.isFinite(v)) {
          out.push({ date: d, country: c.code, value: v });
        }
      }
    }
    return out;
  }, []);
}

export default function CustomAnalysis() {
  const t = useT();
  const raw = useRawBondData();
  const selectedCountries = useCustomAnalysisStore((s) => s.selectedCountries);
  const mode = useCustomAnalysisStore((s) => s.mode);
  const benchmark = useCustomAnalysisStore((s) => s.benchmark);
  const scale = useCustomAnalysisStore((s) => s.scale);
  const startDate = useCustomAnalysisStore((s) => s.startDate);
  const endDate = useCustomAnalysisStore((s) => s.endDate);

  const fullSeries = useMemo(
    () =>
      processCustomAnalysisData(raw, {
        selectedCountries,
        mode,
        benchmark,
        scale,
        startDate,
        endDate,
      }),
    [raw, selectedCountries, mode, benchmark, scale, startDate, endDate],
  );

  const chartData = useMemo(() => downsampleRows(fullSeries, CHART_MAX_POINTS), [fullSeries]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border/80 bg-background/92 backdrop-blur-md shadow-[0_1px_0_0_hsl(var(--border)/0.5)]">
        <div className="max-w-[1800px] mx-auto h-[3.25rem] sm:h-14 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[9px] uppercase tracking-[0.12em] text-muted-foreground mb-0.5 hidden sm:block">
              {t("lab.hub.customTitle")}
            </p>
            <h1 className="font-serif text-[18px] sm:text-[22px] leading-tight truncate">{t("labPage.title")}</h1>
            <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-1 sm:line-clamp-none max-w-2xl">
              {t("labPage.subtitle")}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <LanguageSwitch />
            <Link
              to="/"
              className={cn(
                "h-9 inline-flex items-center px-3 rounded-lg border border-border/90 text-[11px] font-medium",
                "text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors",
              )}
            >
              {t("labPage.back")}
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-[1800px] mx-auto flex min-h-[calc(100vh-3.25rem)] flex-col sm:min-h-[calc(100vh-3.5rem)] md:flex-row">
        <CustomAnalysisControls />
        <CustomAnalysisChart
          fullSeries={fullSeries}
          chartSeries={chartData}
          fullPointCount={fullSeries.length}
        />
      </div>
    </div>
  );
}
