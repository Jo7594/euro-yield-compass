import { useAppStore } from "@/store/useAppStore";
import { useT } from "@/i18n/useT";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { COUNTRIES } from "@/data/countries";
import type { Benchmark } from "@/lib/finance";

export function BenchmarkSelect() {
  const benchmark = useAppStore((s) => s.benchmark);
  const setBenchmark = useAppStore((s) => s.setBenchmark);
  const t = useT();

  return (
    <div className="flex items-center gap-1.5">
      <span className="text-tiny hidden md:inline">{t("bench.label")}</span>
      <Select value={benchmark} onValueChange={(v) => setBenchmark(v as Benchmark)}>
        <SelectTrigger className="control-surface h-9 w-[160px] text-[12px] font-medium border-0 px-3 [&>span]:truncate">
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="border-border">
          <SelectItem value="DE">🇩🇪 {t("bench.de")}</SelectItem>
          <SelectItem value="FR">🇫🇷 {t("bench.fr")}</SelectItem>
          <SelectItem value="IT">🇮🇹 {t("bench.it")}</SelectItem>
          <SelectItem value="ES">🇪🇸 {t("bench.es")}</SelectItem>
          <SelectItem value="AVG">∑ {t("bench.avg")}</SelectItem>
          <div className="my-1 border-t border-border" />
          {COUNTRIES.filter((c) => !["DE", "FR", "IT", "ES"].includes(c.code)).map((c) => (
            <SelectItem key={c.code} value={c.code}>
              {c.flag} {c.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
