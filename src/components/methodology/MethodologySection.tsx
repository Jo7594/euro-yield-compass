import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from "@/components/ui/accordion";

export function MethodologySection() {
  return (
    <section id="methodology" className="mt-12 mb-8">
      <header className="mb-4">
        <p className="text-tiny mb-1">About the data</p>
        <h3 className="font-serif text-2xl">Methodology</h3>
      </header>
      <div className="rounded-lg border border-border bg-card shadow-soft">
        <Accordion type="single" collapsible defaultValue="what">
          <AccordionItem value="what" className="px-5">
            <AccordionTrigger className="text-sm font-medium">What is a 10-year sovereign yield?</AccordionTrigger>
            <AccordionContent className="text-sm text-muted-foreground leading-relaxed">
              The 10-year sovereign yield is the annualized return an investor would earn by holding a country's
              10-year government bond to maturity at current prices. It is the most-watched gauge of long-term
              borrowing costs and a core input into mortgages, corporate financing and macro policy.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="spread" className="px-5">
            <AccordionTrigger className="text-sm font-medium">What is a spread?</AccordionTrigger>
            <AccordionContent className="text-sm text-muted-foreground leading-relaxed">
              A spread is the yield difference between a country and a chosen benchmark, expressed in basis points
              (1bp = 0.01%). It approximates the additional risk premium the market requires for holding that
              country's debt instead of the benchmark.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="bench" className="px-5">
            <AccordionTrigger className="text-sm font-medium">Why is Germany the standard benchmark?</AccordionTrigger>
            <AccordionContent className="text-sm text-muted-foreground leading-relaxed">
              The German Bund is widely treated as the eurozone risk-free reference: deep liquidity, AAA rating, and
              the safe-haven flow during stress. Spreads vs the Bund are the canonical measure of intra-eurozone
              sovereign risk. You can switch to any other benchmark using the selector in the top bar.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="rank" className="px-5">
            <AccordionTrigger className="text-sm font-medium">Ranking by yield vs by spread</AccordionTrigger>
            <AccordionContent className="text-sm text-muted-foreground leading-relaxed">
              Ranking by yield orders countries by absolute borrowing cost — useful to compare regimes.
              Ranking by spread orders by relative risk vs the benchmark — useful to isolate idiosyncratic stress
              from euro-wide moves in rates.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="data" className="px-5 border-b-0">
            <AccordionTrigger className="text-sm font-medium">Data and disclaimer</AccordionTrigger>
            <AccordionContent className="text-sm text-muted-foreground leading-relaxed">
              This first version is powered by a realistic synthetic dataset shaped to reproduce the major macro
              inflection points (Greek crisis, Draghi 2012, COVID 2020, ECB tightening 2022, France 2024). The
              app's data layer follows a simple <code className="font-mono text-xs">{"{date, country_code, country_name, yield_10y}"}</code> schema
              and can be swapped for live or imported data. For analytical and educational purposes only — not
              investment advice.
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </section>
  );
}
