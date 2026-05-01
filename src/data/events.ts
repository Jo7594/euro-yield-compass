import type { CountryCode } from "./countries";

export interface MacroEvent {
  date: string;
  title: string;
  description: string;
  titleFr: string;
  descriptionFr: string;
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
    countries: ["GR"],
    category: "crisis",
  },
  {
    date: "2010-11-21",
    title: "Ireland requests EU/IMF bailout",
    titleFr: "L’Irlande demande un plan UE/FMI",
    description: "Ireland becomes the second eurozone country to seek a rescue.",
    descriptionFr: "L’Irlande devient le deuxième pays de la zone euro à solliciter une aide.",
    countries: ["IE"],
    category: "crisis",
  },
  {
    date: "2011-04-06",
    title: "Portugal requests bailout",
    titleFr: "Le Portugal demande une aide",
    description: "Lisbon formally seeks EU/IMF assistance.",
    descriptionFr: "Lisbonne sollicite officiellement l’aide de l’UE et du FMI.",
    countries: ["PT"],
    category: "crisis",
  },
  {
    date: "2011-11-09",
    title: "Italian yields breach 7%",
    titleFr: "Les taux italiens dépassent 7 %",
    description: "BTP yields hit unsustainable territory; Berlusconi resigns days later.",
    descriptionFr: "Les BTP atteignent des niveaux insoutenables ; Berlusconi démissionne quelques jours plus tard.",
    countries: ["IT"],
    category: "crisis",
  },
  {
    date: "2012-07-26",
    title: "Draghi: 'whatever it takes'",
    titleFr: "Draghi : « whatever it takes »",
    description: "ECB President pledges to do whatever it takes to preserve the euro.",
    descriptionFr: "Le président de la BCE promet de faire tout le nécessaire pour préserver l’euro.",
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
    countries: ["GR"],
    category: "political",
  },
  {
    date: "2016-06-14",
    title: "Bund yield turns negative",
    titleFr: "Le Bund passe en taux négatif",
    description: "10Y Bund yield falls below zero for the first time.",
    descriptionFr: "Le rendement du Bund 10 ans passe sous zéro pour la première fois.",
    countries: ["DE"],
    category: "policy",
  },
  {
    date: "2016-06-23",
    title: "Brexit referendum",
    titleFr: "Référendum sur le Brexit",
    description: "UK votes to leave the EU; safe haven bid for core European debt.",
    descriptionFr: "Le Royaume-Uni vote la sortie de l’UE ; flux refuge vers la dette européenne core.",
    category: "shock",
  },
  {
    date: "2018-05-29",
    title: "Italy political stress",
    titleFr: "Tension politique en Italie",
    description: "Coalition uncertainty triggers sharp BTP Bund spread widening.",
    descriptionFr: "L’incertitude de coalition provoque un fort élargissement du spread BTP Bund.",
    countries: ["IT"],
    category: "political",
  },
  {
    date: "2020-03-18",
    title: "COVID shock & PEPP",
    titleFr: "Choc COVID et PEPP",
    description: "ECB launches the Pandemic Emergency Purchase Programme.",
    descriptionFr: "La BCE lance le programme d’urgence pandémique d’achats d’actifs (PEPP).",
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
    category: "policy",
  },
  {
    date: "2023-09-14",
    title: "ECB peak rate",
    titleFr: "Pic des taux de la BCE",
    description: "Deposit rate reaches 4.00% — cycle high.",
    descriptionFr: "Le taux des dépôts atteint 4,00 % — sommet du cycle.",
    category: "policy",
  },
  {
    date: "2024-06-09",
    title: "France snap election shock",
    titleFr: "Choc des législatives anticipées en France",
    description: "OAT Bund spread widens sharply on political uncertainty.",
    descriptionFr: "Le spread OAT Bund se creuse fortement sur l’incertitude politique.",
    countries: ["FR"],
    category: "political",
  },
  {
    date: "2024-06-06",
    title: "ECB begins cutting",
    titleFr: "La BCE commence à baisser ses taux",
    description: "First rate cut of the easing cycle.",
    descriptionFr: "Première baisse de taux du cycle d’assouplissement.",
    category: "policy",
  },
];

export function eventTitle(e: MacroEvent, locale: "en" | "fr"): string {
  return locale === "fr" ? e.titleFr : e.title;
}

export function eventDescription(e: MacroEvent, locale: "en" | "fr"): string {
  return locale === "fr" ? e.descriptionFr : e.description;
}
