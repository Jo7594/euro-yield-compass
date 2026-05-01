import { format, parseISO } from "date-fns";
import { enUS, fr as frLocale } from "date-fns/locale";
import { useAppStore } from "@/store/useAppStore";

export function useDf() {
  const locale = useAppStore((s) => s.locale);
  const dfLocale = locale === "fr" ? frLocale : enUS;

  return (dateInput: string | Date, pattern: string) => {
    const d =
      typeof dateInput === "string"
        ? parseISO(dateInput.length >= 10 ? dateInput.slice(0, 10) : dateInput)
        : dateInput;
    return format(d, pattern, { locale: dfLocale });
  };
}
