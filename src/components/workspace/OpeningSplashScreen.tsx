import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/useT";

interface OpeningSplashScreenProps {
  ready: boolean;
  onStart: () => void;
}

export function OpeningSplashScreen({ ready, onStart }: OpeningSplashScreenProps) {
  const t = useT();
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background px-5">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,hsl(var(--highlight)/0.20),transparent_34%),radial-gradient(circle_at_bottom_left,hsl(var(--primary)/0.12),transparent_36%)]" />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-border-strong to-transparent" />

      <section className="relative w-full max-w-4xl rounded-2xl border border-border bg-card/88 p-6 shadow-elevated backdrop-blur-md md:p-10">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-border bg-background/75 px-3 py-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[hsl(var(--highlight))] animate-pulse" />
              <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                {t("splash.badge")}
              </span>
            </div>

            <h1 className="font-serif text-[42px] leading-[0.95] tracking-tight md:text-[72px]">
              {t("splash.title")}
            </h1>
            <p className="mt-5 max-w-xl text-[14px] leading-relaxed text-muted-foreground md:text-[16px]">
              {t("splash.subtitle")}
            </p>
          </div>

          <div className="min-w-[220px] rounded-xl border border-border/80 bg-paper-deep/45 p-4">
            <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
              {t("splash.loadingTitle")}
            </p>
            <div className="mt-4 flex items-end gap-1.5">
              {[0, 1, 2, 3, 4].map((index) => (
                <span
                  key={index}
                  className="block w-2 rounded-full bg-foreground/80 animate-pulse"
                  style={{
                    height: `${14 + index * 7}px`,
                    animationDelay: `${index * 120}ms`,
                  }}
                />
              ))}
            </div>
            <p className="mt-4 text-[12px] text-muted-foreground">
              {ready ? t("splash.ready") : t("splash.preparing")}
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-border/70 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[12px] text-muted-foreground">
            {t("splash.footer")}
          </p>
          <Button
            type="button"
            size="lg"
            disabled={!ready}
            onClick={onStart}
            className="group min-w-[170px]"
          >
            {t("splash.start")}
            <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
          </Button>
        </div>
      </section>
    </div>
  );
}
