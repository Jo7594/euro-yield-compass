import type { CountryCode } from "@/data/countries";
import { COUNTRY_BY_CODE } from "@/data/countries";
import type { AppLocale } from "@/i18n/locale";

const NAME_FR: Record<CountryCode, string> = {
  DE: "Allemagne",
  FR: "France",
  IT: "Italie",
  ES: "Espagne",
  PT: "Portugal",
  GR: "Grèce",
  NL: "Pays-Bas",
  BE: "Belgique",
  AT: "Autriche",
  IE: "Irlande",
  FI: "Finlande",
};

export function displayCountryName(code: CountryCode, locale: AppLocale): string {
  if (locale === "fr") return NAME_FR[code];
  return COUNTRY_BY_CODE[code].name;
}
