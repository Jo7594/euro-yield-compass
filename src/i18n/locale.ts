export type AppLocale = "en" | "fr";

export const LOCALE_STORAGE_KEY = "euro-yield-locale";

export function readStoredLocale(): AppLocale {
  if (typeof window === "undefined") return "en";
  return window.localStorage.getItem(LOCALE_STORAGE_KEY) === "fr" ? "fr" : "en";
}
