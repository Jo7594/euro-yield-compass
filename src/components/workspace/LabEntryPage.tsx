import { Link } from "react-router-dom";
import { FlaskConical, ArrowRight } from "lucide-react";
import { useT } from "@/i18n/useT";

export function LabEntryPage() {
  const t = useT();
  return (
    <section className="min-h-full rounded-xl border border-border bg-card shadow-soft overflow-hidden">
      <div className="relative px-6 md:px-10 py-10 md:py-14 border-b border-border/70 bg-paper-deep/25">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,hsl(var(--primary)/0.14),transparent_35%),radial-gradient(circle_at_bottom_left,hsl(var(--highlight)/0.16),transparent_32%)]" />
        <div className="relative max-w-3xl">
          <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground mb-3">
            {t("lab.eyebrow")}
          </p>
          <h2 className="font-serif text-[34px] md:text-[54px] leading-[0.98] tracking-tight">
            {t("lab.title")}
          </h2>
          <p className="mt-4 text-[14px] md:text-[16px] leading-relaxed text-muted-foreground max-w-2xl">
            {t("lab.body")}
          </p>
        </div>
      </div>

      <div className="px-6 md:px-10 py-8">
        <div className="rounded-xl border border-border/70 bg-background/60 p-6 md:p-8 max-w-2xl">
          <div className="flex items-start gap-3 mb-5">
            <div className="h-9 w-9 rounded-md bg-foreground text-background flex items-center justify-center shrink-0">
              <FlaskConical className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-serif text-xl leading-tight">{t("lab.cardTitle")}</h3>
              <p className="text-[13px] text-muted-foreground mt-1.5">{t("lab.cardBody")}</p>
            </div>
          </div>

          <Link
            to="/custom-analysis"
            className="inline-flex items-center gap-2 h-10 px-4 rounded-md bg-foreground text-background text-[12px] uppercase tracking-[0.12em] hover:opacity-90 transition-opacity shadow-soft"
          >
            {t("lab.enter")}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
