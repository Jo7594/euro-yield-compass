import type { CountryCode } from "./countries";
import { nearestDate } from "./yields";

export interface MacroEvent {
  date: string;
  title: string;
  description: string;
  titleFr: string;
  descriptionFr: string;
  /** Concrete calendar fact for this date (what happened that day). */
  thatDay: string;
  thatDayFr: string;
  countries?: CountryCode[];
  category: "crisis" | "policy" | "political" | "shock";
}

export const EVENTS: MacroEvent[] = [
  {
    date: "2010-04-27",
    title: "Greek debt downgrade to junk",
    titleFr: "La dette grecque rétrogradée en « junk »",
    description: "S&P cuts Greece to junk; eurozone sovereign crisis intensifies.",
    descriptionFr: "S&P dégrade la Grèce en « junk » ; la crise souveraine de la zone euro s’intensifie.",
    thatDay: "S&P cuts Greece’s long-term rating to BB+, its first sub-investment-grade sovereign in the euro area.",
    thatDayFr:
      "S&P abaisse la note long terme de la Grèce à BB+, premier État de la zone euro classé « junk » par l’agence.",
    countries: ["GR"],
    category: "crisis",
  },
  {
    date: "2010-11-21",
    title: "Ireland requests EU/IMF bailout",
    titleFr: "L’Irlande demande un plan UE/FMI",
    description: "Ireland becomes the second eurozone country to seek a rescue.",
    descriptionFr: "L’Irlande devient le deuxième pays de la zone euro à solliciter une aide.",
    thatDay: "Ireland formally applies for external financial assistance from the EU and IMF.",
    thatDayFr: "L’Irlande sollicite officiellement une aide financière extérieure auprès de l’UE et du FMI.",
    countries: ["IE"],
    category: "crisis",
  },
  {
    date: "2011-04-06",
    title: "Portugal requests bailout",
    titleFr: "Le Portugal demande une aide",
    description: "Lisbon formally seeks EU/IMF assistance.",
    descriptionFr: "Lisbonne sollicite officiellement l’aide de l’UE et du FMI.",
    thatDay: "Portugal’s government asks the EU for a financial rescue, opening a bailout programme.",
    thatDayFr: "Le gouvernement portugais demande à l’UE un sauvetage financier, ouvrant un programme d’aide.",
    countries: ["PT"],
    category: "crisis",
  },
  {
    date: "2011-11-09",
    title: "Italian yields breach 7%",
    titleFr: "Les taux italiens dépassent 7 %",
    description: "BTP yields hit unsustainable territory; Berlusconi resigns days later.",
    descriptionFr: "Les BTP atteignent des niveaux insoutenables ; Berlusconi démissionne quelques jours plus tard.",
    thatDay: "Italy’s 10-year bond yield closes above 7%, a level associated with earlier euro-area rescues.",
    thatDayFr:
      "Le rendement à 10 ans de l’Italie clôture au-dessus de 7 %, niveau associé aux précédents sauvetages dans la zone euro.",
    countries: ["IT"],
    category: "crisis",
  },
  {
    date: "2012-07-26",
    title: "Draghi: 'whatever it takes'",
    titleFr: "Draghi : « whatever it takes »",
    description: "ECB President pledges to do whatever it takes to preserve the euro.",
    descriptionFr: "Le président de la BCE promet de faire tout le nécessaire pour préserver l’euro.",
    thatDay:
      "In London, ECB President Draghi says the bank is ready to do “whatever it takes” within its mandate to preserve the euro.",
    thatDayFr:
      "À Londres, le président de la BCE Draghi affirme que la banque est prête à faire « tout ce qu’il faut » dans son mandat pour préserver l’euro.",
    category: "policy",
  },
  {
    date: "2015-01-22",
    title: "ECB launches QE",
    titleFr: "La BCE lance le QE",
    description: "Asset purchase programme expanded to sovereign bonds.",
    descriptionFr: "Le programme d’achats d’actifs est étendu aux obligations souveraines.",
    category: "policy",
  },
  {
    date: "2015-07-05",
    title: "Greek bailout referendum",
    titleFr: "Référendum grec sur le plan d’aide",
    description: "Greek voters reject creditor terms; capital controls in force.",
    descriptionFr: "Les Grecs rejettent les conditions des créanciers ; contrôles des capitaux.",
    thatDay: "Greeks vote in a referendum on creditor bailout terms; the “no” side wins by a wide margin.",
    thatDayFr:
      "Les Grecs votent à un référendum sur les conditions du plan d’aide ; le « non » l’emporte largement.",
    countries: ["GR"],
    category: "political",
  },
  {
    date: "2016-06-14",
    title: "Bund yield turns negative",
    titleFr: "Le Bund passe en taux négatif",
    description: "10Y Bund yield falls below zero for the first time.",
    descriptionFr: "Le rendement du Bund 10 ans passe sous zéro pour la première fois.",
    thatDay: "Germany’s 10-year Bund yield falls below zero in trading — a first for benchmark German paper.",
    thatDayFr:
      "Le rendement du Bund allemand à 10 ans passe sous zéro en séance — une première pour la référence allemande.",
    countries: ["DE"],
    category: "policy",
  },
  {
    date: "2016-06-23",
    title: "Brexit referendum",
    titleFr: "Référendum sur le Brexit",
    description: "UK votes to leave the EU; safe haven bid for core European debt.",
    descriptionFr: "Le Royaume-Uni vote la sortie de l’UE ; flux refuge vers la dette européenne core.",
    thatDay: "The UK holds its EU membership referendum; voters choose to leave the European Union.",
    thatDayFr: "Le Royaume-Uni organise son référendum sur l’appartenance à l’UE ; les électeurs choisissent la sortie.",
    category: "shock",
  },
  {
    date: "2018-05-29",
    title: "Italy political stress",
    titleFr: "Tension politique en Italie",
    description: "Coalition uncertainty triggers sharp BTP Bund spread widening.",
    descriptionFr: "L’incertitude de coalition provoque un fort élargissement du spread BTP Bund.",
    thatDay:
      "Italian bond prices tumble and BTP–Bund spreads jump as investors fear a new vote and euro-sceptic government.",
    thatDayFr:
      "Les obligations italiennes chutent et le spread BTP–Bund bondit alors que le marché craint de nouvelles élections et un exécutif eurosceptique.",
    countries: ["IT"],
    category: "political",
  },
  {
    date: "2020-03-18",
    title: "COVID shock & PEPP",
    titleFr: "Choc COVID et PEPP",
    description: "ECB launches the Pandemic Emergency Purchase Programme.",
    descriptionFr: "La BCE lance le programme d’urgence pandémique d’achats d’actifs (PEPP).",
    thatDay:
      "The ECB announces the €750bn Pandemic Emergency Purchase Programme (PEPP) to stabilise markets amid COVID-19.",
    thatDayFr:
      "La BCE annonce le programme PEPP (750 Md€) d’achats d’urgence pour stabiliser les marchés face au COVID-19.",
    category: "shock",
  },
  {
    date: "2022-02-24",
    title: "Russia invades Ukraine",
    titleFr: "La Russie envahit l’Ukraine",
    description: "Energy shock accelerates inflation across Europe.",
    descriptionFr: "Le choc énergétique accélère l’inflation en Europe.",
    category: "shock",
  },
  {
    date: "2022-07-21",
    title: "ECB ends negative rates",
    titleFr: "La BCE sort des taux négatifs",
    description: "First hike in 11 years; tightening cycle begins.",
    descriptionFr: "Première hausse en 11 ans ; début du cycle de durcissement.",
    thatDay: "The ECB raises its three key interest rates by 50 bp — the first increase since 2011.",
    thatDayFr: "La BCE relève ses trois taux directeurs de 50 pb — première hausse depuis 2011.",
    category: "policy",
  },
  {
    date: "2023-09-14",
    title: "ECB peak rate",
    titleFr: "Pic des taux de la BCE",
    description: "Deposit rate reaches 4.00% — cycle high.",
    descriptionFr: "Le taux des dépôts atteint 4,00 % — sommet du cycle.",
    thatDay: "After its meeting, the ECB sets the deposit facility rate at 4.00%, the top of this hiking cycle.",
    thatDayFr:
      "À l’issue de sa réunion, la BCE fixe le taux de la facilité de dépôt à 4,00 %, sommet de ce cycle de hausses.",
    category: "policy",
  },
  {
    date: "2024-06-06",
    title: "ECB begins cutting",
    titleFr: "La BCE commence à baisser ses taux",
    description: "First rate cut of the easing cycle.",
    descriptionFr: "Première baisse de taux du cycle d’assouplissement.",
    thatDay: "The ECB Governing Council cuts all three key rates, starting its post-peak easing phase.",
    thatDayFr: "Le conseil des gouverneurs de la BCE abaisse ses trois taux directeurs, entamant l’assouplissement après le pic.",
    category: "policy",
  },
  {
    date: "2024-06-09",
    title: "France snap election shock",
    titleFr: "Choc des législatives anticipées en France",
    description: "OAT Bund spread widens sharply on political uncertainty.",
    descriptionFr: "Le spread OAT Bund se creuse fortement sur l’incertitude politique.",
    thatDay:
      "After European Parliament election results, President Macron dissolves the National Assembly and calls snap legislative elections.",
    thatDayFr:
      "Après les résultats des européennes, le président Macron dissout l’Assemblée nationale et convoque des législatives anticipées.",
    countries: ["FR"],
    category: "political",
  },
];

/** Episodes whose anchored calendar date maps to this trading-day print (same rule as the timeline markers). */
export function macroEventsOnTradingDate(tradingDateIso: string): MacroEvent[] {
  return EVENTS.filter((e) => nearestDate(e.date) === tradingDateIso);
}

export function eventTitle(e: MacroEvent, locale: "en" | "fr"): string {
  return locale === "fr" ? e.titleFr : e.title;
}

export function eventDescription(e: MacroEvent, locale: "en" | "fr"): string {
  return locale === "fr" ? e.descriptionFr : e.description;
}

export function eventThatDay(e: MacroEvent, locale: "en" | "fr"): string {
  return locale === "fr" ? e.thatDayFr : e.thatDay;
}
