import { Languages } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import type { AppLocale } from "@/i18n/locale";
import { useT } from "@/i18n/useT";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export function LanguageSwitch() {
  const locale = useAppStore((s) => s.locale);
  const setLocale = useAppStore((s) => s.setLocale);
  const t = useT();

  const set = (l: AppLocale) => setLocale(l);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={t("lang.switch")}
          title={t("lang.switch")}
          className={cn(
            "h-9 rounded-md border border-border bg-background/80 px-2.5 text-[11px] font-medium uppercase tracking-[0.1em]",
            "text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors",
            "inline-flex items-center gap-1.5",
          )}
        >
          <Languages className="h-3.5 w-3.5" />
          <span className="tabular">{locale === "fr" ? "FR" : "EN"}</span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-[140px]">
        <DropdownMenuItem onClick={() => set("en")} className={locale === "en" ? "font-semibold" : ""}>
          {t("lang.en")}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => set("fr")} className={locale === "fr" ? "font-semibold" : ""}>
          {t("lang.fr")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
