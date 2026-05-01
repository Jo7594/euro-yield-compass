import { COUNTRIES } from "@/data/countries";
import { displayCountryName } from "@/i18n/countryDisplay";
import { useT } from "@/i18n/useT";
import { useAppStore } from "@/store/useAppStore";
import { useCustomAnalysisStore } from "@/store/useCustomAnalysisStore";
import type { AnalysisMode, AnalysisScale } from "@/lib/customAnalysis";
import { LabDateRangeControl } from "@/components/customAnalysis/LabDateRangeControl";
import { cn } from "@/lib/utils";

export function CustomAnalysisControls() {
  const t = useT();
  const locale = useAppStore((s) => s.locale);
  const {
    selectedCountries,
    mode,
    benchmark,
    scale,
    setMode,
    setBenchmark,
    setScale,
    toggleCountry,
    applyPreset,
  } = useCustomAnalysisStore();

  return (
    <aside
      className={cn(
        "w-full md:w-[min(100%,320px)] md:shrink-0 border-b md:border-b-0 md:border-r border-border",
        "bg-card/95 backdrop-blur-sm md:max-h-[calc(100vh-56px)] md:overflow-y-auto",
      )}
    >
      <div className="space-y-5 p-4 pb-below-chart-ui">
        <section className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
              {t("labPage.countries")}
            </h3>
            <span className="text-[10px] tabular text-muted-foreground">
              {t("labPage.selectedCount", { n: selectedCountries.length })}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ["core", "presetCore"],
                ["periphery", "presetPeriphery"],
                ["all", "presetAll"],
              ] as const
            ).map(([preset, msg]) => (
              <button
                key={preset}
                type="button"
                onClick={() => applyPreset(preset)}
                className={cn(
                  "h-8 px-2.5 rounded-md border text-[11px] font-medium transition-colors",
                  "border-border bg-background hover:bg-accent/40 hover:border-border-strong",
                )}
              >
                {t(`labPage.${msg}`)}
              </button>
            ))}
          </div>
          <div className="max-h-52 overflow-auto rounded-lg border border-border divide-y divide-border/60 shadow-soft">
            {COUNTRIES.map((c) => {
              const active = selectedCountries.includes(c.code);
              return (
                <label
                  key={c.code}
                  className={cn(
                    "flex items-center gap-2.5 px-3 py-2 text-[12px] cursor-pointer transition-colors",
                    active ? "bg-primary/8" : "hover:bg-muted/40",
                  )}
                >
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={() => toggleCountry(c.code)}
                    className="rounded border-border"
                  />
                  <span className="text-[15px] leading-none" aria-hidden>
                    {c.flag}
                  </span>
                  <span className="truncate">{displayCountryName(c.code, locale)}</span>
                </label>
              );
            })}
          </div>
        </section>

        <LabDateRangeControl />

        <section className="space-y-2">
          <h3 className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
            {t("labPage.series")}
          </h3>
          <select
            className="w-full h-9 rounded-md border border-border px-2 text-[12px] bg-background"
            value={mode}
            onChange={(e) => setMode(e.target.value as AnalysisMode)}
          >
            <option value="yield">{t("labPage.modeYield")}</option>
            <option value="spread">{t("labPage.modeSpread")}</option>
            <option value="change">{t("labPage.modeChange")}</option>
            <option value="zscore">{t("labPage.modeZscore")}</option>
          </select>
          {mode === "change" && (
            <p className="text-[11px] text-muted-foreground leading-snug">{t("labPage.modeChangeHelp")}</p>
          )}
        </section>

        <section className="space-y-2">
          <h3 className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
            {t("labPage.benchmark")}
          </h3>
          <select
            disabled={mode !== "spread"}
            className={cn(
              "w-full h-9 rounded-md border border-border px-2 text-[12px] bg-background",
              mode !== "spread" && "opacity-50 cursor-not-allowed",
            )}
            value={benchmark}
            onChange={(e) => setBenchmark(e.target.value as typeof benchmark)}
          >
            {COUNTRIES.map((c) => (
              <option key={c.code} value={c.code}>
                {displayCountryName(c.code, locale)}
              </option>
            ))}
          </select>
          <p className="text-[11px] text-muted-foreground leading-snug">{t("labPage.benchmarkHelp")}</p>
        </section>

        <section className="space-y-2">
          <h3 className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
            {t("labPage.scale")}
          </h3>
          <select
            className="w-full h-9 rounded-md border border-border px-2 text-[12px] bg-background"
            value={scale}
            onChange={(e) => setScale(e.target.value as AnalysisScale)}
          >
            <option value="linear">{t("labPage.scaleLinear")}</option>
            <option value="log">{t("labPage.scaleLog")}</option>
            <option value="signedLog">{t("labPage.scaleSignedLog")}</option>
            <option value="index">{t("labPage.scaleIndex")}</option>
          </select>
          <p className="text-[11px] text-muted-foreground leading-snug">{t("labPage.scaleHint")}</p>
        </section>
      </div>
    </aside>
  );
}
