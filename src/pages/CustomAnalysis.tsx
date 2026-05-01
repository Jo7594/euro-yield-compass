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
      <header className="h-14 border-b border-border px-4 sm:px-5 flex items-center justify-between gap-3 bg-paper-deep/25">
        <div className="min-w-0">
          <h1 className="font-serif text-[20px] sm:text-[24px] leading-none truncate">{t("labPage.title")}</h1>
          <p className="text-[11px] sm:text-[12px] text-muted-foreground mt-0.5 line-clamp-2 sm:line-clamp-none">
            {t("labPage.subtitle")}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <LanguageSwitch />
          <Link
            to="/"
            className={cn(
              "h-9 inline-flex items-center px-3 rounded-md border border-border text-[11px] font-medium",
              "text-muted-foreground hover:text-foreground hover:bg-accent/40 transition-colors",
            )}
          >
            {t("labPage.back")}
          </Link>
        </div>
      </header>

      <div className="flex flex-col md:flex-row min-h-[calc(100vh-56px)]">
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
