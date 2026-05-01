import { useEffect, useState } from "react";
import { Moon, Sun, BookOpen } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { useDf } from "@/i18n/useDf";
import { useT } from "@/i18n/useT";
import { BenchmarkSelect } from "./BenchmarkSelect";
import { MetricSettings } from "./MetricSettings";
import { LanguageSwitch } from "./LanguageSwitch";

export function TopBar() {
  const date = useAppStore((s) => s.date);
  const workspacePanel = useAppStore((s) => s.workspacePanel);
  const df = useDf();
  const t = useT();
  const [dark, setDark] = useState(false);
  const showMetricSettings = workspacePanel === 0;
  /** Bench utile sur le classement (0) et « Chiffres sympa » (7) — aligné sur Index.tsx. */
  const showBenchmarkSelect = workspacePanel === 0 || workspacePanel === 7;

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  const scrollToMethodology = () => {
    document.getElementById("methodology")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <header className="border-b border-border bg-background/85 backdrop-blur-md sticky top-0 z-30">
      <div className="px-4 md:px-8 py-3.5 flex items-center gap-6">
        {/* Brand */}
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="h-8 w-8 rounded-md bg-foreground text-background flex items-center justify-center font-serif text-[18px] leading-none shrink-0"
            aria-hidden
          >
            €
          </div>
          <div className="min-w-0">
            <h1 className="font-serif text-[22px] md:text-[26px] leading-none tracking-tight whitespace-nowrap">
              Euro Yield Race
            </h1>
            <p className="hidden md:block text-[11px] uppercase tracking-[0.14em] text-muted-foreground mt-1">
              {t("topbar.tagline")}
            </p>
          </div>
        </div>

        <div className="flex-1" />

        {/* Active date */}
        <div className="hidden md:flex flex-col items-end leading-tight mr-2 border-r border-border pr-5">
          <span className="text-tiny">{t("topbar.activeDate")}</span>
          <span className="font-serif text-[20px] tabular leading-tight mt-0.5">
            {df(date, "d MMM yyyy")}
          </span>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2">
          {showBenchmarkSelect && <BenchmarkSelect />}
          {showMetricSettings && <MetricSettings />}
          <LanguageSwitch />
          <button
            onClick={scrollToMethodology}
            className="hidden md:inline-flex items-center gap-1.5 h-9 px-2.5 rounded-md text-[11px] uppercase tracking-[0.12em] text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors"
          >
            <BookOpen className="h-3.5 w-3.5" />
            {t("topbar.method")}
          </button>
          <button
            onClick={() => setDark((d) => !d)}
            aria-label="Toggle theme"
            className="h-9 w-9 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors flex items-center justify-center"
          >
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
