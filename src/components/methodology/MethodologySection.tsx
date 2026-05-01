import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from "@/components/ui/accordion";
import { useT } from "@/i18n/useT";

export function MethodologySection() {
  const t = useT();
  return (
    <section id="methodology" className="mt-12 mb-8">
      <header className="mb-4">
        <p className="text-tiny mb-1">{t("meth.about")}</p>
        <h3 className="font-serif text-2xl">{t("meth.title")}</h3>
      </header>
      <div className="rounded-lg border border-border bg-card shadow-soft">
        <Accordion type="single" collapsible defaultValue="what">
          <AccordionItem value="what" className="px-5">
            <AccordionTrigger className="text-sm font-medium">{t("meth.what.title")}</AccordionTrigger>
            <AccordionContent className="text-sm text-muted-foreground leading-relaxed">
              {t("meth.what.body")}
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="spread" className="px-5">
            <AccordionTrigger className="text-sm font-medium">{t("meth.spread.title")}</AccordionTrigger>
            <AccordionContent className="text-sm text-muted-foreground leading-relaxed">
              {t("meth.spread.body")}
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="bench" className="px-5">
            <AccordionTrigger className="text-sm font-medium">{t("meth.bench.title")}</AccordionTrigger>
            <AccordionContent className="text-sm text-muted-foreground leading-relaxed">
              {t("meth.bench.body")}
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="rank" className="px-5">
            <AccordionTrigger className="text-sm font-medium">{t("meth.rank.title")}</AccordionTrigger>
            <AccordionContent className="text-sm text-muted-foreground leading-relaxed">
              {t("meth.rank.body")}
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="data" className="px-5 border-b-0">
            <AccordionTrigger className="text-sm font-medium">{t("meth.data.title")}</AccordionTrigger>
            <AccordionContent className="text-sm text-muted-foreground leading-relaxed">
              {t("meth.data.body")}
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </section>
  );
}
