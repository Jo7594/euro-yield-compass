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

  // Playback animation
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
        <main className="flex-1 min-w-0 px-4 md:px-8 py-6 overflow-auto">
          <div className="max-w-5xl mx-auto">
            <header className="mb-6 animate-fade-in">
              <p className="text-tiny mb-2">Live ranking · 10-Year Sovereign Yields</p>
              <h2 className="font-serif text-3xl md:text-4xl leading-tight tracking-tight">
                The race for sovereign risk premia
              </h2>
              <p className="mt-2 text-sm text-muted-foreground max-w-2xl">
                Countries are ordered by their 10-year government bond yield on the selected date.
                Spreads are computed against the chosen benchmark. Press play to watch the order shift through history.
              </p>
            </header>

            <RankingList />

            <MethodologySection />
          </div>
        </main>

        <aside className="w-full lg:w-[340px] xl:w-[380px] border-t lg:border-t-0 lg:border-l border-border bg-sidebar/40">
          <div className="p-5 space-y-6 overflow-auto max-h-[calc(100vh-180px)] lg:max-h-[calc(100vh-180px)]">
            <StatsPanel />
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
