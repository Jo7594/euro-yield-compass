import { useEffect } from "react";
import { useAppStore } from "@/store/useAppStore";
import { DATES } from "@/data/yields";
import { TopBar } from "@/components/topbar/TopBar";
import { RankingList } from "@/components/ranking/RankingList";
import { StatsPanel } from "@/components/sidebar/StatsPanel";
import { EventsFeed } from "@/components/sidebar/EventsFeed";
import { Timeline } from "@/components/timeline/Timeline";
import { CountryDetailDrawer } from "@/components/country/CountryDetailDrawer";
import { MethodologySection } from "@/components/methodology/MethodologySection";

const Index = () => {
  const playing = useAppStore((s) => s.playing);
  const speed = useAppStore((s) => s.speed);
  const date = useAppStore((s) => s.date);
  const setDate = useAppStore((s) => s.setDate);
  const setPlaying = useAppStore((s) => s.setPlaying);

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

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <TopBar />

      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        <main className="flex-1 min-w-0 px-4 md:px-10 py-8 overflow-auto">
          <div className="max-w-5xl mx-auto">
            <header className="mb-8 animate-fade-in">
              <div className="flex items-center gap-2 mb-3">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-[hsl(var(--highlight))] animate-pulse" />
                <p className="text-tiny">Live ranking · 10-Year Sovereign Yields</p>
              </div>
              <h2 className="font-serif text-[34px] md:text-[44px] leading-[1.05] tracking-tight max-w-3xl">
                The race for sovereign{" "}
                <span className="italic text-foreground/85">risk premia</span>.
              </h2>
              <p className="mt-4 text-[14px] text-muted-foreground max-w-2xl leading-relaxed">
                Eleven European sovereigns, ordered by their 10-year yield on the selected date.
                Spreads are computed against the chosen benchmark. Press{" "}
                <span className="text-foreground font-medium">play</span> to watch the order
                shift through fifteen years of macro history.
              </p>
            </header>

            <RankingList />

            <MethodologySection />
          </div>
        </main>

        <aside className="w-full lg:w-[360px] xl:w-[400px] border-t lg:border-t-0 lg:border-l border-border bg-sidebar/40">
          <div className="p-5 lg:p-6 space-y-7 overflow-auto max-h-[calc(100vh-180px)]">
            <StatsPanel />
            <div className="h-px bg-border/70" />
            <EventsFeed />
          </div>
        </aside>
      </div>

      <Timeline />
      <CountryDetailDrawer />
    </div>
  );
};

export default Index;
