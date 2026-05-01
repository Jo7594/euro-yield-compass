import { motion } from "framer-motion";
import { useAppStore } from "@/store/useAppStore";
import { COUNTRY_BY_CODE } from "@/data/countries";
import { displayCountryName } from "@/i18n/countryDisplay";
import { formatBps, formatPct, type RankedRow } from "@/lib/finance";
import { Sparkline } from "./Sparkline";

function ChangePill({ bps }: { bps: number }) {
  const tone =
    bps > 1 ? "pill-neg" : bps < -1 ? "pill-pos" : "pill-flat";
  const arrow = bps > 1 ? "▲" : bps < -1 ? "▼" : "·";
  return (
    <span className={`pill ${tone}`}>
      <span className="text-[8px] leading-none -mt-px">{arrow}</span>
      {Math.abs(bps).toFixed(0)}
    </span>
  );
}

function VolBar({ vol }: { vol: number }) {
  const intensity = Math.min(1, vol / 8);
  const bars = 4;
  const filled = Math.max(1, Math.round(intensity * bars));
  return (
    <div className="flex items-center justify-end gap-1.5 tabular text-[11px] text-muted-foreground">
      <div className="flex items-end gap-[2px] h-3">
        {Array.from({ length: bars }).map((_, i) => (
          <span
            key={i}
            className="w-[2px] rounded-[1px]"
            style={{
              height: `${4 + i * 2}px`,
              backgroundColor:
                i < filled
                  ? "hsl(var(--foreground))"
                  : "hsl(var(--muted-foreground) / 0.25)",
            }}
          />
        ))}
      </div>
      <span className="w-7 text-right">{vol.toFixed(1)}</span>
    </div>
  );
}

export function CountryRow({ row }: { row: RankedRow }) {
  const visible = useAppStore((s) => s.visibleMetrics);
  const select = useAppStore((s) => s.selectCountry);
  const locale = useAppStore((s) => s.locale);
  const country = COUNTRY_BY_CODE[row.code];
  const name = displayCountryName(row.code, locale);
  const cols = [
    visible.yield, visible.spread, visible.change1d, visible.change1m,
    visible.change1y, visible.vol,
  ].filter(Boolean).length;

  const rankBadgeTone =
    row.rank === 1
      ? "border-foreground/40 text-foreground"
      : row.rank <= 3
      ? "border-border-strong text-foreground/80"
      : "border-border text-muted-foreground";

  return (
    <button
      onClick={() => select(row.code)}
      className="relative w-full text-left grid grid-cols-[44px_1fr_auto] md:grid-cols-[44px_minmax(190px,1.4fr)_repeat(var(--cols),minmax(72px,auto))_140px] items-center gap-3 px-4 md:px-5 py-3.5 row-hover group focus:outline-none focus-visible:bg-accent/40"
      style={{ ["--cols" as never]: cols }}
      aria-label={`${name}, rank ${row.rank}, yield ${row.yield.toFixed(2)} percent`}
    >
      <span className="accent-rule" aria-hidden />

      {/* Rank */}
      <div className="flex items-center justify-center">
        <span
          className={`inline-flex items-center justify-center h-6 min-w-[24px] px-1 rounded-[3px] border tabular text-[11px] font-medium ${rankBadgeTone}`}
        >
          {row.rank}
        </span>
      </div>

      {/* Country identity */}
      <div className="flex items-center gap-3 min-w-0">
        <span
          className="text-[22px] leading-none select-none"
          aria-hidden
          style={{ fontFamily: '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif' }}
        >
          {country.flag}
        </span>
        <div className="min-w-0">
          <p className="font-medium text-[14px] leading-tight truncate">
            {name}
          </p>
          <p className="text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground tabular mt-0.5">
            {row.code} · 10Y
          </p>
        </div>
      </div>

      {/* Yield (dominant) */}
      {visible.yield && (
        <div className="text-right">
          <motion.span
            key={row.yield.toFixed(2)}
            initial={{ opacity: 0.35, y: -2 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="font-serif text-[26px] leading-none tabular tracking-tight"
          >
            {row.yield.toFixed(2)}
            <span className="text-muted-foreground text-[15px] ml-0.5">%</span>
          </motion.span>
        </div>
      )}

      {/* Spread */}
      {visible.spread && (
        <div className="text-right tabular text-[13px] font-medium leading-none">
          <span
            className={
              row.spread > 1
                ? "text-[hsl(var(--negative))]"
                : row.spread < -1
                ? "text-[hsl(var(--positive))]"
                : "text-muted-foreground"
            }
          >
            {formatBps(row.spread)}
          </span>
        </div>
      )}

      {visible.change1d && (
        <div className="text-right hidden md:flex justify-end">
          <ChangePill bps={row.change1d} />
        </div>
      )}
      {visible.change1m && (
        <div className="text-right hidden md:flex justify-end">
          <ChangePill bps={row.change1m} />
        </div>
      )}
      {visible.change1y && (
        <div className="text-right hidden md:flex justify-end">
          <ChangePill bps={row.change1y} />
        </div>
      )}
      {visible.vol && (
        <div className="hidden md:block">
          <VolBar vol={row.vol30} />
        </div>
      )}

      {visible.spark && (
        <div className="hidden md:block">
          <Sparkline data={row.spark} width={132} height={36} />
        </div>
      )}
    </button>
  );
}
