export type CountryCode =
  | "DE" | "FR" | "IT" | "ES" | "PT" | "GR" | "NL" | "BE" | "AT" | "IE" | "FI";

export interface Country {
  code: CountryCode;
  name: string;
  flag: string; // emoji
}

export const COUNTRIES: Country[] = [
  { code: "DE", name: "Germany",     flag: "🇩🇪" },
  { code: "FR", name: "France",      flag: "🇫🇷" },
  { code: "IT", name: "Italy",       flag: "🇮🇹" },
  { code: "ES", name: "Spain",       flag: "🇪🇸" },
  { code: "PT", name: "Portugal",    flag: "🇵🇹" },
  { code: "GR", name: "Greece",      flag: "🇬🇷" },
  { code: "NL", name: "Netherlands", flag: "🇳🇱" },
  { code: "BE", name: "Belgium",     flag: "🇧🇪" },
  { code: "AT", name: "Austria",     flag: "🇦🇹" },
  { code: "IE", name: "Ireland",     flag: "🇮🇪" },
  { code: "FI", name: "Finland",     flag: "🇫🇮" },
];

export const COUNTRY_BY_CODE: Record<CountryCode, Country> = COUNTRIES.reduce(
  (acc, c) => ({ ...acc, [c.code]: c }),
  {} as Record<CountryCode, Country>,
);
