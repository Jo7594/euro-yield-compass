import type { CountryCode } from "./countries";

export interface MacroEvent {
  date: string; // YYYY-MM-DD
  title: string;
  description: string;
  countries?: CountryCode[]; // optional filter
  category: "crisis" | "policy" | "political" | "shock";
}

export const EVENTS: MacroEvent[] = [
  { date: "2010-04-27", title: "Greek debt downgrade to junk", description: "S&P cuts Greece to junk; eurozone sovereign crisis intensifies.", countries: ["GR"], category: "crisis" },
  { date: "2010-11-21", title: "Ireland requests EU/IMF bailout", description: "Ireland becomes the second eurozone country to seek a rescue.", countries: ["IE"], category: "crisis" },
  { date: "2011-04-06", title: "Portugal requests bailout", description: "Lisbon formally seeks EU/IMF assistance.", countries: ["PT"], category: "crisis" },
  { date: "2011-11-09", title: "Italian yields breach 7%", description: "BTP yields hit unsustainable territory; Berlusconi resigns days later.", countries: ["IT"], category: "crisis" },
  { date: "2012-07-26", title: "Draghi: 'whatever it takes'", description: "ECB President pledges to do whatever it takes to preserve the euro.", category: "policy" },
  { date: "2015-01-22", title: "ECB launches QE", description: "Asset purchase programme expanded to sovereign bonds.", category: "policy" },
  { date: "2015-07-05", title: "Greek bailout referendum", description: "Greek voters reject creditor terms; capital controls in force.", countries: ["GR"], category: "political" },
  { date: "2016-06-14", title: "Bund yield turns negative", description: "10Y Bund yield falls below zero for the first time.", countries: ["DE"], category: "policy" },
  { date: "2016-06-23", title: "Brexit referendum", description: "UK votes to leave the EU; safe-haven bid for core European debt.", category: "shock" },
  { date: "2018-05-29", title: "Italy political stress", description: "Coalition uncertainty triggers sharp BTP-Bund spread widening.", countries: ["IT"], category: "political" },
  { date: "2020-03-18", title: "COVID shock & PEPP", description: "ECB launches the Pandemic Emergency Purchase Programme.", category: "shock" },
  { date: "2022-02-24", title: "Russia invades Ukraine", description: "Energy shock accelerates inflation across Europe.", category: "shock" },
  { date: "2022-07-21", title: "ECB ends negative rates", description: "First hike in 11 years; tightening cycle begins.", category: "policy" },
  { date: "2023-09-14", title: "ECB peak rate", description: "Deposit rate reaches 4.00% — cycle high.", category: "policy" },
  { date: "2024-06-09", title: "France snap election shock", description: "OAT-Bund spread widens sharply on political uncertainty.", countries: ["FR"], category: "political" },
  { date: "2024-06-06", title: "ECB begins cutting", description: "First rate cut of the easing cycle.", category: "policy" },
];
