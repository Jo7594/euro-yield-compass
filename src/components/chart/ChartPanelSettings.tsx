import { useEffect, useState } from "react";
import { Check, Settings2, RotateCcw } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Input } from "@/components/ui/input";

export type AxisDomainOverride = {
  min: string;
  max: string;
};

type Props = {
  title: string;
  value: AxisDomainOverride;
  onChange: (next: AxisDomainOverride) => void;
  onReset: () => void;
};

export function resolveAxisDomain(
  autoDomain: [number, number],
  override: AxisDomainOverride,
): [number, number] {
  const min = Number(override.min);
  const max = Number(override.max);
  const hasMin = override.min.trim() !== "" && Number.isFinite(min);
  const hasMax = override.max.trim() !== "" && Number.isFinite(max);
  if (hasMin && hasMax && min < max) return [min, max];
  if (hasMin && min < autoDomain[1]) return [min, autoDomain[1]];
  if (hasMax && autoDomain[0] < max) return [autoDomain[0], max];
  return autoDomain;
}

export function ChartPanelSettings({ title, value, onChange, onReset }: Props) {
  const [draft, setDraft] = useState<AxisDomainOverride>(value);

  useEffect(() => {
    setDraft({ min: value.min, max: value.max });
  }, [value]);

  const apply = () => {
    onChange(draft);
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={`${title} settings`}
          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-accent/50 hover:text-foreground transition-colors"
        >
          <Settings2 className="h-3.5 w-3.5" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-64 border-border p-3 shadow-elevated">
        <div className="flex items-start justify-between gap-3 border-b border-border pb-2">
          <div>
            <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Chart settings</p>
            <h4 className="mt-1 font-serif text-[17px] leading-none">{title}</h4>
          </div>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-accent/50 hover:text-foreground"
            aria-label="Reset chart settings"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-3 space-y-2.5">
          <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
            Y-axis range
          </p>
          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span className="text-[10.5px] text-muted-foreground">Min</span>
              <Input
                value={draft.min}
                onChange={(e) => setDraft((s) => ({ ...s, min: e.target.value }))}
                onKeyDown={(e) => {
                  if (e.key === "Enter") apply();
                }}
                inputMode="decimal"
                placeholder="Auto"
                className="h-8 text-[12px]"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[10.5px] text-muted-foreground">Max</span>
              <Input
                value={draft.max}
                onChange={(e) => setDraft((s) => ({ ...s, max: e.target.value }))}
                onKeyDown={(e) => {
                  if (e.key === "Enter") apply();
                }}
                inputMode="decimal"
                placeholder="Auto"
                className="h-8 text-[12px]"
              />
            </label>
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={apply}
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-accent/50 hover:text-foreground"
              aria-label="Apply axis range"
            >
              <Check className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="text-[10.5px] leading-snug text-muted-foreground">
            Leave blank for auto. The brush still controls the visible window; this only overrides
            the vertical scale.
          </p>
        </div>
      </PopoverContent>
    </Popover>
  );
}
