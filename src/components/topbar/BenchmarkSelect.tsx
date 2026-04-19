import { useAppStore } from "@/store/useAppStore";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { COUNTRIES } from "@/data/countries";
import type { Benchmark } from "@/lib/finance";

export function BenchmarkSelect() {
  const benchmark = useAppStore((s) => s.benchmark);
  const setBenchmark = useAppStore((s) => s.setBenchmark);

  return (
    <div className="flex items-center gap-1.5">
      <span className="text-tiny hidden md:inline">vs</span>
      <Select value={benchmark} onValueChange={(v) => setBenchmark(v as Benchmark)}>
        <SelectTrigger className="h-9 w-[140px] text-xs font-medium">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="DE">🇩🇪 Germany (Bund)</SelectItem>
          <SelectItem value="FR">🇫🇷 France (OAT)</SelectItem>
          <SelectItem value="IT">🇮🇹 Italy (BTP)</SelectItem>
          <SelectItem value="ES">🇪🇸 Spain (Bonos)</SelectItem>
          <SelectItem value="AVG">∑ Euro-area average</SelectItem>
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
