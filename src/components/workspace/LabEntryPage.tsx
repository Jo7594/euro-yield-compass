import { Link } from "react-router-dom";
import {
  ArrowRight,
  Database,
  FlaskConical,
  LayoutGrid,
  LineChart,
  Sparkles,
} from "lucide-react";
import { useAppStore, type WorkspacePanel } from "@/store/useAppStore";
import type { MessageKey } from "@/i18n/messages";
import { useT } from "@/i18n/useT";
import { cn } from "@/lib/utils";

const WORKSPACE_VIEWS: { panel: WorkspacePanel; title: MessageKey; blurb: MessageKey }[] = [
  { panel: 0, title: "lab.hub.v0.title", blurb: "lab.hub.v0.blurb" },
  { panel: 1, title: "lab.hub.v1.title", blurb: "lab.hub.v1.blurb" },
  { panel: 2, title: "lab.hub.v2.title", blurb: "lab.hub.v2.blurb" },
  { panel: 3, title: "lab.hub.v3.title", blurb: "lab.hub.v3.blurb" },
  { panel: 4, title: "lab.hub.v4.title", blurb: "lab.hub.v4.blurb" },
  { panel: 5, title: "lab.hub.v5.title", blurb: "lab.hub.v5.blurb" },
  { panel: 6, title: "lab.hub.v6.title", blurb: "lab.hub.v6.blurb" },
  { panel: 7, title: "lab.hub.v7.title", blurb: "lab.hub.v7.blurb" },
  { panel: 8, title: "lab.hub.v8.title", blurb: "lab.hub.v8.blurb" },
];

const DATA_ROWS: { key: MessageKey }[] = [
  { key: "lab.hub.data.te" },
  { key: "lab.hub.data.countries" },
  { key: "lab.hub.data.events" },
  { key: "lab.hub.data.moveCtx" },
  { key: "lab.hub.data.timeline" },
  { key: "lab.hub.data.store" },
  { key: "lab.hub.data.customStore" },
];

export function LabEntryPage() {
  const t = useT();
  const setPanel = useAppStore((s) => s.setWorkspacePanel);

  return (
    <div className="min-h-full max-w-6xl mx-auto w-full space-y-10 pb-below-chart-ui">
      <header className="pt-2 md:pt-4">
        <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.14em] text-muted-foreground mb-2">
          <Sparkles className="h-3.5 w-3.5 opacity-80" aria-hidden />
          <span>{t("lab.eyebrow")}</span>
        </div>
        <h1 className="font-serif text-[28px] sm:text-[36px] md:text-[42px] leading-[1.08] tracking-tight text-foreground">
          {t("lab.title")}
        </h1>
        <p className="mt-3 text-[14px] sm:text-[15px] text-muted-foreground leading-relaxed max-w-2xl">
          {t("lab.body")}
        </p>
      </header>

      <section className="rounded-2xl border border-border bg-card shadow-soft overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-border/70 bg-muted/20 flex flex-wrap items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-foreground/10 flex items-center justify-center text-foreground">
            <LayoutGrid className="h-4 w-4" aria-hidden />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="font-serif text-lg sm:text-xl leading-tight">{t("lab.hub.workspaceTitle")}</h2>
            <p className="text-[12px] text-muted-foreground mt-0.5 leading-snug max-w-3xl">
              {t("lab.hub.workspaceHint")}
            </p>
          </div>
        </div>
        <div className="p-4 sm:p-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {WORKSPACE_VIEWS.map(({ panel, title, blurb }) => (
            <article
              key={panel}
              className="group rounded-xl border border-border/80 bg-background/80 hover:bg-accent/25 hover:border-border transition-colors flex flex-col"
            >
              <div className="p-4 flex flex-col flex-1 gap-2">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[10px] tabular font-semibold text-muted-foreground uppercase tracking-wider">
                    #{panel + 1}
                  </span>
                  <LineChart className="h-4 w-4 text-muted-foreground/50 shrink-0" aria-hidden />
                </div>
                <h3 className="font-medium text-[15px] leading-snug text-foreground pr-1">{t(title)}</h3>
                <p className="text-[12px] text-muted-foreground leading-relaxed flex-1">{t(blurb)}</p>
                <button
                  type="button"
                  onClick={() => setPanel(panel)}
                  className={cn(
                    "mt-2 w-full sm:w-auto self-start inline-flex items-center justify-center gap-1.5",
                    "h-9 px-3 rounded-md text-[11px] font-medium uppercase tracking-[0.08em]",
                    "bg-foreground text-background hover:opacity-90 transition-opacity",
                  )}
                >
                  {t("lab.hub.openView")}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card shadow-soft overflow-hidden">
        <div className="p-4 sm:p-6 md:p-8 flex flex-col md:flex-row md:items-center gap-6">
          <div className="h-12 w-12 rounded-xl bg-foreground text-background flex items-center justify-center shrink-0">
            <FlaskConical className="h-6 w-6" aria-hidden />
          </div>
          <div className="min-w-0 flex-1 space-y-2">
            <h2 className="font-serif text-xl sm:text-2xl leading-tight">{t("lab.hub.customTitle")}</h2>
            <p className="text-[13px] sm:text-[14px] text-muted-foreground leading-relaxed max-w-3xl">
              {t("lab.hub.customLead")}
            </p>
            <p className="text-[12px] text-muted-foreground">
              <span className="font-medium text-foreground/80">{t("lab.cardTitle")}</span>
              {" · "}
              {t("lab.cardBody")}
            </p>
          </div>
          <Link
            to="/custom-analysis"
            className={cn(
              "shrink-0 inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg",
              "bg-foreground text-background text-[12px] font-semibold uppercase tracking-[0.1em]",
              "hover:opacity-90 transition-opacity shadow-soft whitespace-nowrap",
            )}
          >
            {t("lab.hub.customCta")}
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card/90 shadow-soft overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-border/70 bg-muted/15 flex items-start gap-3">
          <div className="h-9 w-9 rounded-lg bg-primary/15 text-primary flex items-center justify-center shrink-0 mt-0.5">
            <Database className="h-4 w-4" aria-hidden />
          </div>
          <div>
            <h2 className="font-serif text-lg sm:text-xl leading-tight">{t("lab.hub.dataTitle")}</h2>
            <p className="text-[12px] text-muted-foreground mt-1 leading-relaxed max-w-3xl">
              {t("lab.hub.dataLead")}
            </p>
          </div>
        </div>
        <ul className="divide-y divide-border/60">
          {DATA_ROWS.map(({ key }) => (
            <li key={key} className="px-4 sm:px-6 py-3.5 text-[12px] sm:text-[13px] leading-relaxed text-foreground/90">
              {t(key)}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
