import { useEffect, useState } from "react";
import { Moon, Sun, BookOpen } from "lucide-react";
import { format, parseISO } from "date-fns";
import { useAppStore } from "@/store/useAppStore";
import { Button } from "@/components/ui/button";
import { BenchmarkSelect } from "./BenchmarkSelect";
import { MetricSettings } from "./MetricSettings";
import { RankMetricToggle } from "./RankMetricToggle";

export function TopBar() {
  const date = useAppStore((s) => s.date);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  const scrollToMethodology = () => {
    document.getElementById("methodology")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <header className="border-b border-border bg-background/80 backdrop-blur sticky top-0 z-30">
      <div className="px-4 md:px-8 py-3 flex items-center gap-6">
        <div className="flex items-baseline gap-3 min-w-0">
          <h1 className="font-serif text-2xl md:text-[28px] leading-none tracking-tight whitespace-nowrap">
            Euro Yield Race
          </h1>
          <p className="hidden md:block text-xs text-muted-foreground truncate">
            Sovereign yields and ranking dynamics across Europe
          </p>
        </div>

        <div className="flex-1" />

        <div className="hidden md:flex flex-col items-end leading-tight mr-2">
          <span className="text-tiny">Active date</span>
          <span className="font-serif text-xl tabular">{format(parseISO(date), "d MMM yyyy")}</span>
        </div>

        <div className="flex items-center gap-2">
          <RankMetricToggle />
          <BenchmarkSelect />
          <MetricSettings />
          <Button variant="ghost" size="sm" onClick={scrollToMethodology} className="hidden md:inline-flex gap-1.5">
            <BookOpen className="h-4 w-4" />
            <span className="text-xs">Method</span>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setDark((d) => !d)}
            aria-label="Toggle theme"
          >
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
        </div>
      </div>
    </header>
  );
}
