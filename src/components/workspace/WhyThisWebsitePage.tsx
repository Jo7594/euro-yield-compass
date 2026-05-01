import { useT } from "@/i18n/useT";

const REASON_KEYS = [
  { labelKey: "why.r1.label" as const, titleKey: "why.r1.title" as const, bodyKey: "why.r1.body" as const },
  { labelKey: "why.r2.label" as const, titleKey: "why.r2.title" as const, bodyKey: "why.r2.body" as const },
  { labelKey: "why.r3.label" as const, titleKey: "why.r3.title" as const, bodyKey: "why.r3.body" as const },
];

export function WhyThisWebsitePage() {
  const t = useT();
  return (
    <section className="min-h-full rounded-xl border border-border bg-card shadow-soft overflow-hidden">
      <div className="relative px-5 md:px-10 py-8 md:py-12 border-b border-border/70 bg-paper-deep/25">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,hsl(var(--highlight)/0.18),transparent_34%),radial-gradient(circle_at_bottom_left,hsl(var(--accent)/0.16),transparent_32%)]" />
        <div className="relative max-w-4xl">
          <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground mb-3">
            {t("why.eyebrow")}
          </p>
          <h2 className="font-serif text-[36px] md:text-[58px] leading-[0.98] tracking-tight max-w-3xl">
            {t("why.hero")}
          </h2>
          <p className="mt-5 text-[15px] md:text-[17px] leading-relaxed text-muted-foreground max-w-2xl">
            {t("why.intro")}
          </p>
        </div>
      </div>

      <div className="px-5 md:px-10 pt-7 md:pt-10 pb-below-chart-ui">
        <div className="grid gap-4 md:grid-cols-3">
          {REASON_KEYS.map((reason) => (
            <article
              key={reason.labelKey}
              className="rounded-lg border border-border/70 bg-paper-deep/20 p-4 md:p-5"
            >
              <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                {t(reason.labelKey)}
              </p>
              <h3 className="mt-3 font-serif text-xl leading-tight">{t(reason.titleKey)}</h3>
              <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">
                {t(reason.bodyKey)}
              </p>
            </article>
          ))}
        </div>

        <div className="mt-6 md:mt-8 rounded-xl border border-border/70 bg-background/55 p-5 md:p-7">
          <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground mb-3">
            {t("why.thesisTiny")}
          </p>
          <p className="font-serif text-2xl md:text-3xl leading-snug">
            {t("why.thesisLead")}
          </p>
          <p className="mt-5 text-[14px] leading-relaxed text-muted-foreground max-w-3xl">
            {t("why.thesisBody")}
          </p>
        </div>
      </div>
    </section>
  );
}
