import { useCallback } from "react";
import { useAppStore } from "@/store/useAppStore";
import type { MessageKey } from "@/i18n/messages";
import { translate } from "@/i18n/messages";

export function useT() {
  const locale = useAppStore((s) => s.locale);
  return useCallback(
    (key: MessageKey, vars?: Record<string, string | number>) => translate(locale, key, vars),
    [locale],
  );
}
