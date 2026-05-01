/**
 * Run: npx tsx --tsconfig tsconfig.app.json src/scripts/niceFiguresExport.ts
 * Prints a copy-paste report for « Chiffres sympa » (default bench DE).
 */
import { COUNTRIES, COUNTRY_BY_CODE } from "@/data/countries";
import { rankedDayMovesByCountry } from "@/lib/dayOverDayExtremes";
import type { Benchmark } from "@/lib/finance";

const TOP_K = 5;
const bench: Benchmark = "DE";

function fmtBp(n: number): string {
  const r = Math.round(n);
  return r > 0 ? `+${r}` : `${r}`;
}

const data = rankedDayMovesByCountry(bench, TOP_K);

const lines: string[] = [];
lines.push("=== EXPORT « CHIFFRES SYMPA » / NICE FIGURES ===");
lines.push(`Benchmark pour le spread: ${bench} (Allemagne · Bund)`);
lines.push(
  "Définition: chaque ligne = passage d’une séance de bourse à la suivante dans la série TE ; Δ en points de base (bp).",
);
lines.push(
  "« Jours calendaires » = écart entre la date « séance précédente » et la date « fin de séance » (>1 si week-end ou jours sans fixing).",
);
lines.push("");

for (const c of COUNTRIES) {
  const name = COUNTRY_BY_CODE[c.code].name;
  lines.push(`\n--- PAYS / COUNTRY: ${c.code} — ${name} ---\n`);

  lines.push(`Rendement 10Y — top ${TOP_K} mouvements par |Δ| (bp):`);
  let i = 1;
  for (const r of data[c.code].yieldTop) {
    lines.push(
      `  ${i}. fin_séance=${r.date} | séance_précédente=${r.prevDate} | jours_calendaires=${r.calendarGapDays} | Δ_rendement_bp=${fmtBp(r.yieldDeltaBps)} | Δ_spread_vs_${bench}_bp=${fmtBp(r.spreadDeltaBps)}`,
    );
    i += 1;
  }

  lines.push(`\nSpread vs ${bench} — top ${TOP_K} mouvements par |Δ| (bp):`);
  if (bench !== "AVG" && c.code === bench) {
    lines.push(`  (N/A — pays = benchmark, spread toujours 0.)`);
  } else {
    i = 1;
    for (const r of data[c.code].spreadTop) {
      lines.push(
        `  ${i}. fin_séance=${r.date} | séance_précédente=${r.prevDate} | jours_calendaires=${r.calendarGapDays} | Δ_rendement_bp=${fmtBp(r.yieldDeltaBps)} | Δ_spread_vs_${bench}_bp=${fmtBp(r.spreadDeltaBps)}`,
      );
      i += 1;
    }
  }
  lines.push("");
}

// eslint-disable-next-line no-console
console.log(lines.join("\n"));
