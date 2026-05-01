#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const CSV_PATH = resolve(__dirname, "..", "src", "data", "te_10y_full_dataset.csv");
const JSON_PATH = resolve(__dirname, "..", "src", "data", "te_10y_precomputed.json");

const SYMBOL_TO_COUNTRY = {
  "GDBR10:IND": "DE",
  "GFRN10:IND": "FR",
  "GBTPGR10:IND": "IT",
  "GSPG10YR:IND": "ES",
  "GSPT10YR:IND": "PT",
  "GGGB10YR:IND": "GR",
  "GNTH10YR:IND": "NL",
  "GBGB10YR:GOV": "BE",
  "GAGB10YR:GOV": "AT",
  "GIGB10YR:GOV": "IE",
  "GFIN10YR:GOV": "FI",
};

const COUNTRY_CODES = Object.values(SYMBOL_TO_COUNTRY);

function parseCsv(csv) {
  const lines = csv.split(/\r?\n/).filter(Boolean);
  const out = [];
  for (let i = 1; i < lines.length; i++) {
    const [symbolRaw, dateRaw, closeRaw] = lines[i].split(",");
    if (!symbolRaw || !dateRaw || !closeRaw) continue;
    const symbol = symbolRaw.replace(/^"|"$/g, "");
    const code = SYMBOL_TO_COUNTRY[symbol];
    if (!code) continue;
    const value = Number(closeRaw);
    if (!Number.isFinite(value)) continue;
    out.push({ date: dateRaw.trim(), code, value });
  }
  return out;
}

function buildPrecomputed(rows) {
  const byDate = new Map();
  for (const r of rows) {
    let entry = byDate.get(r.date);
    if (!entry) {
      entry = {};
      byDate.set(r.date, entry);
    }
    entry[r.code] = r.value;
  }

  const sortedDates = Array.from(byDate.keys()).sort();
  const dates = sortedDates.filter((d) => {
    const entry = byDate.get(d);
    return entry && COUNTRY_CODES.every((c) => typeof entry[c] === "number");
  });

  const yieldsByCountry = {};
  for (const code of COUNTRY_CODES) {
    yieldsByCountry[code] = new Array(dates.length);
  }
  dates.forEach((date, i) => {
    const entry = byDate.get(date);
    for (const code of COUNTRY_CODES) {
      const v = entry[code];
      yieldsByCountry[code][i] = Math.round(v * 1e4) / 1e4;
    }
  });

  return { dates, yieldsByCountry };
}

function main() {
  const csv = readFileSync(CSV_PATH, "utf8");
  const rows = parseCsv(csv);
  const data = buildPrecomputed(rows);
  writeFileSync(JSON_PATH, JSON.stringify(data));
  console.log(
    `precompute_yields: ${data.dates.length} trading days, ${COUNTRY_CODES.length} countries -> ${JSON_PATH}`,
  );
}

main();
