import {
  Component,
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  type ErrorInfo,
  type ReactNode,
} from "react";
import { useT } from "@/i18n/useT";
import { MAX_WORKSPACE_PANEL, useAppStore } from "@/store/useAppStore";
import type { WorkspacePanel } from "@/store/useAppStore";
import { DATES } from "@/data/yields";
import { TopBar } from "@/components/topbar/TopBar";
import { RankingList } from "@/components/ranking/RankingList";
import { StatsPanel } from "@/components/sidebar/StatsPanel";
import { EventsFeed } from "@/components/sidebar/EventsFeed";
import { Timeline } from "@/components/timeline/Timeline";
import { CountryDetailDrawer } from "@/components/country/CountryDetailDrawer";
import { MethodologySection } from "@/components/methodology/MethodologySection";
import { WorkspacePanelNav } from "@/components/workspace/WorkspacePanelNav";
import { OpeningSplashScreen } from "@/components/workspace/OpeningSplashScreen";
import { LabEntryPage } from "@/components/workspace/LabEntryPage";

const importAllCountries = () => import("@/components/chart/AllCountriesYieldChart");
const importDissolution = () => import("@/components/chart/FrenchDissolutionZoom");
const importRepricing = () => import("@/components/chart/FrenchRepricingSinceECB2022");
const importOneYear = () => import("@/components/chart/OneYearYieldChangeSignedLog");
const importWhy = () => import("@/components/workspace/WhyThisWebsitePage");
const importFranceRank = () => import("@/components/chart/FranceYieldRankChart");
const importAprilLeague = () => import("@/components/workspace/April15LeaguePage");
const importNiceFigures = () => import("@/components/workspace/NiceFiguresPage");

const AllCountriesYieldChart = lazy(() =>
  importAllCountries().then((m) => ({ default: m.AllCountriesYieldChart })),
);
const FrenchDissolutionZoom = lazy(() =>
  importDissolution().then((m) => ({ default: m.FrenchDissolutionZoom })),
);
const FrenchRepricingSinceECB2022 = lazy(() =>
  importRepricing().then((m) => ({ default: m.FrenchRepricingSinceECB2022 })),
);
const OneYearYieldChangeSignedLog = lazy(() =>
  importOneYear().then((m) => ({ default: m.OneYearYieldChangeSignedLog })),
);
const WhyThisWebsitePage = lazy(() =>
  importWhy().then((m) => ({ default: m.WhyThisWebsitePage })),
);
const FranceYieldRankChart = lazy(() =>
  importFranceRank().then((m) => ({ default: m.FranceYieldRankChart })),
);
const April15LeaguePage = lazy(() =>
  importAprilLeague().then((m) => ({ default: m.April15LeaguePage })),
);
const NiceFiguresPage = lazy(() =>
  importNiceFigures().then((m) => ({ default: m.NiceFiguresPage })),
);

type PanelErrorBoundaryProps = { children: ReactNode };
type PanelErrorBoundaryState = { error: Error | null };

class WorkspacePanelErrorBoundary extends Component<PanelErrorBoundaryProps, PanelErrorBoundaryState> {
  state: PanelErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): PanelErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Workspace panel render error", error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="flex-1 flex items-start justify-center p-6">
          <div className="max-w-lg rounded-lg border border-destructive/40 bg-destructive/5 px-4 py-3 text-[13px] text-foreground">
            <p className="font-medium text-destructive">Panel error</p>
            <p className="mt-1 text-muted-foreground">
              This view crashed while rendering. Try another tab or reload the page.
            </p>
            <pre className="mt-2 max-h-40 overflow-auto rounded bg-muted/50 px-2 py-1.5 text-[11px] whitespace-pre-wrap">
              {this.state.error.message}
            </pre>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function PanelFallback() {
  const t = useT();
  return (
    <div className="flex flex-1 min-h-0 items-center justify-center">
      <div className="flex items-center gap-3 rounded-full border border-border bg-card/80 px-4 py-2 text-[12px] text-muted-foreground shadow-soft">
        <span className="inline-block h-2 w-2 rounded-full bg-foreground/70 animate-pulse" />
        {t("splash.panelLoad")}
      </div>
    </div>
  );
}

function PageOneWelcomeHint() {
  const t = useT();
  return (
    <div className="mt-5 rounded-2xl border border-border/80 bg-card/75 px-4 py-3.5 shadow-soft">
      <div className="min-w-0">
        <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
          {t("index.welcomeTiny")}
        </p>
        <p className="mt-1 text-[13px] leading-relaxed text-foreground/85">
          {t("index.welcomeBody")}
        </p>
      </div>
    </div>
  );
}

function preloadAllPanels() {
  importAllCountries();
  importDissolution();
  importRepricing();
  importOneYear();
  importWhy();
  importFranceRank();
  importAprilLeague();
  importNiceFigures();
}

function requestIdle(cb: () => void) {
  type IdleWindow = Window & {
    requestIdleCallback?: (cb: () => void) => number;
  };
  const w = window as IdleWindow;
  if (typeof w.requestIdleCallback === "function") {
    w.requestIdleCallback(cb);
  } else {
    window.setTimeout(cb, 200);
  }
}

const Index = () => {
  const t = useT();
  const [showSplash, setShowSplash] = useState(true);
  const [splashReady, setSplashReady] = useState(false);
  const playing = useAppStore((s) => s.playing);
  const speed = useAppStore((s) => s.speed);
  const date = useAppStore((s) => s.date);
  const setDate = useAppStore((s) => s.setDate);
  const setPlaying = useAppStore((s) => s.setPlaying);
  const workspacePanel = useAppStore((s) => s.workspacePanel);
  const setWorkspacePanel = useAppStore((s) => s.setWorkspacePanel);
  const preloadedRef = useRef(false);

  useEffect(() => {
    if (preloadedRef.current) return;
    preloadedRef.current = true;
    requestIdle(preloadAllPanels);
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => setSplashReady(true), 1500);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      const idx = DATES.indexOf(date);
      const next = idx + speed;
      if (next >= DATES.length - 1) {
        setDate(DATES[DATES.length - 1]);
        setPlaying(false);
      } else {
        setDate(DATES[next]);
      }
    }, 80);
    return () => clearInterval(id);
  }, [playing, speed, date, setDate, setPlaying]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t?.closest?.("input, textarea, [contenteditable=true], [role='dialog']")) return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        setWorkspacePanel(Math.max(0, workspacePanel - 1) as WorkspacePanel);
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        setWorkspacePanel(Math.min(MAX_WORKSPACE_PANEL, workspacePanel + 1) as WorkspacePanel);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setWorkspacePanel, workspacePanel]);

  const renderActivePanel = (panel: WorkspacePanel) => {
    if (panel === 0) {
      return (
        <div className="flex-1 flex flex-col lg:flex-row min-h-fit animate-fade-in">
          <main className="flex-1 min-w-0 px-4 md:px-10 py-8">
            <div className="max-w-5xl mx-auto">
              <header className="mb-8">
                <div className="flex items-center gap-2 mb-3">
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-[hsl(var(--highlight))] animate-pulse" />
                  <p className="text-tiny">{t("index.heroTiny")}</p>
                </div>
                <h2 className="font-serif text-[34px] md:text-[44px] leading-[1.05] tracking-tight max-w-3xl">
                  {t("index.heroTitle.before")}
                  <span className="italic text-foreground/85">{t("index.heroTitle.italic")}</span>
                  {t("index.heroTitle.after")}
                </h2>
                <p className="mt-4 text-[14px] text-muted-foreground max-w-2xl leading-relaxed">
                  {t("index.heroBody")}
                  <span className="text-foreground font-medium">{t("index.heroPlay")}</span>
                  {t("index.heroBody2")}
                  <span className="text-foreground font-medium">{t("index.heroArrows")}</span>
                  {t("index.heroBody3")}
                </p>
                <PageOneWelcomeHint />
              </header>
              <RankingList />
              <MethodologySection />
            </div>
          </main>

          <aside className="w-full lg:w-[360px] xl:w-[400px] border-t lg:border-t-0 lg:border-l border-border bg-sidebar/40">
            <div className="p-5 lg:p-6 space-y-7">
              <StatsPanel />
              <div className="h-px bg-border/70" />
              <EventsFeed />
            </div>
          </aside>
        </div>
      );
    }

    let content: React.ReactNode = null;
    if (panel === 1) content = <AllCountriesYieldChart />;
    else if (panel === 2) content = <FrenchDissolutionZoom />;
    else if (panel === 3) content = <FrenchRepricingSinceECB2022 />;
    else if (panel === 4) content = <OneYearYieldChangeSignedLog />;
    else if (panel === 5) content = <FranceYieldRankChart />;
    else if (panel === 6) content = <April15LeaguePage />;
    else if (panel === 7) content = <NiceFiguresPage />;
    else if (panel === 8) content = <WhyThisWebsitePage />;
    else if (panel === 9) content = <LabEntryPage />;

    return (
      <div className="w-full flex flex-col px-3 md:pl-10 md:pr-8 py-3 md:py-4 animate-fade-in">
        <div className="max-w-6xl mx-auto w-full flex min-h-[45vh] flex-col">
          <WorkspacePanelErrorBoundary key={panel}>
            <Suspense fallback={<PanelFallback />}>{content}</Suspense>
          </WorkspacePanelErrorBoundary>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <div
        aria-hidden={showSplash}
        className={`min-h-screen flex flex-col ${showSplash ? "pointer-events-none select-none blur-[2px]" : ""}`}
      >
        <TopBar />
        <WorkspacePanelNav />

        <div
          className="relative flex-1 flex flex-col min-h-0 overflow-y-auto overflow-x-clip pb-below-chart-ui"
          data-workspace-scroll
        >
          {renderActivePanel(workspacePanel)}
        </div>

        {workspacePanel === 0 && (
          <>
            <Timeline />
            <CountryDetailDrawer />
          </>
        )}
      </div>

      {showSplash && (
        <OpeningSplashScreen ready={splashReady} onStart={() => setShowSplash(false)} />
      )}
    </div>
  );
};

export default Index;
