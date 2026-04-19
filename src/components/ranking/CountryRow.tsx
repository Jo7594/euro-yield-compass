import { motion } from "framer-motion";
import { useAppStore } from "@/store/useAppStore";
import { COUNTRY_BY_CODE } from "@/data/countries";
import { formatBps, formatPct, type RankedRow } from "@/lib/finance";
import { Sparkline } from "./Sparkline";

function ChangeCell({ bps }: { bps: number }) {
  const color =
    bps > 1 ? "text-negative" : bps < -1 ? "text-positive" : "text-muted-foreground";
  return <span className={`tabular text-xs font-medium ${color}`}>{formatBps(bps)}</span>;
}

function VolDot({ vol }: { vol: number }) {
  // map 0–8 bps to opacity
  const intensity = Math.min(1, vol / 8);
  return (
    <div className="flex items-center justify-end gap-1.5 tabular text-xs text-muted-foreground">
      <span
        className="inline-block h-1.5 w-1.5 rounded-full bg-foreground"
        style={{ opacity: 0.2 + intensity * 0.8 }}
      />
      {vol.toFixed(1)}
    </div>
  );
}

export function CountryRow({ row }: { row: RankedRow }) {
  const visible = useAppStore((s) => s.visibleMetrics);
  const select = useAppStore((s) => s.selectCountry);
  const country = COUNTRY_BY_CODE[row.code];
  const cols = [visible.yield, visible.spread, visible.change1d, visible.change1m, visible.change1y, visible.vol].filter(Boolean).length;

  return (
    <button
      onClick={() => select(row.code)}
      className="w-full text-left grid grid-cols-[44px_1fr_auto] md:grid-cols-[44px_minmax(180px,1.4fr)_repeat(var(--cols),minmax(70px,auto))_120px] items-center gap-3 px-4 py-3 hover:bg-accent/40 transition-colors group"
      style={{ ["--cols" as never]: cols }}
    >
      <div className="text-center">
        <span className="font-serif text-lg text-muted-foreground tabular">{row.rank}</span>
      </div>

      <div className="flex items-center gap-3 min-w-0">
        <span className="text-2xl leading-none" aria-hidden>{country.flag}</span>
        <div className="min-w-0">
          <p className="font-medium text-sm truncate">{country.name}</p>
          <p className="text-[11px] text-muted-foreground tabular">{row.code} · 10Y</p>
        </div>
      </div>

      {visible.yield && (
        <div className="text-right">
          <motion.span
            key={row.yield.toFixed(2)}
            initial={{ opacity: 0.3 }}
            animate={{ opacity: 1 }}
            className="font-serif text-2xl leading-none tabular"
          >
            {formatPct(row.yield)}
          </motion.span>
        </div>
      )}

      {visible.spread && (
        <div className="text-right tabular text-sm font-medium">
          <span className={row.spread > 1 ? "text-negative" : row.spread < -1 ? "text-positive" : "text-muted-foreground"}>
            {formatBps(row.spread)}
          </span>
        </div>
      )}

      {visible.change1d && <div className="text-right hidden md:block"><ChangeCell bps={row.change1d} /></div>}
      {visible.change1m && <div className="text-right hidden md:block"><ChangeCell bps={row.change1m} /></div>}
      {visible.change1y && <div className="text-right hidden md:block"><ChangeCell bps={row.change1y} /></div>}
      {visible.vol && <div className="hidden md:block"><VolDot vol={row.vol30} /></div>}

      {visible.spark && (
        <div className="hidden md:block">
          <Sparkline data={row.spark} width={120} height={32} />
        </div>
      )}
    </button>
  );
}
