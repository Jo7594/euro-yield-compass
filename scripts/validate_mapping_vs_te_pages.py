#!/usr/bin/env python3
"""
Cross-check symbol->country mapping against TradingEconomics country bond pages.

Method:
- Read SYMBOL_TO_COUNTRY mapping from src/data/yields.ts
- For each country, fetch https://tradingeconomics.com/{slug}/government-bond-yield
- Parse latest quoted 10Y yield + date from page text
- Compare to mapped CSV series on latest date <= page date

This catches naming mistakes (wrong symbol assigned to country) with a live external reference.
"""

from __future__ import annotations

import csv
import datetime as dt
import re
import sys
import urllib.request
from bisect import bisect_right
from pathlib import Path


COUNTRY_SLUGS = {
    "DE": "germany",
    "FR": "france",
    "IT": "italy",
    "ES": "spain",
    "PT": "portugal",
    "GR": "greece",
    "NL": "netherlands",
    "BE": "belgium",
    "AT": "austria",
    "IE": "ireland",
    "FI": "finland",
}


def parse_mapping_from_yields_ts(yields_ts_path: Path) -> dict[str, str]:
    content = yields_ts_path.read_text(encoding="utf-8")
    m = re.search(
        r"const\s+SYMBOL_TO_COUNTRY:\s*Record<string,\s*CountryCode>\s*=\s*\{(?P<body>.*?)\};",
        content,
        flags=re.S,
    )
    if not m:
        raise RuntimeError("Could not find SYMBOL_TO_COUNTRY mapping in yields.ts")

    body = m.group("body")
    pairs = re.findall(r'"([^"]+)"\s*:\s*"([A-Z]{2})"', body)
    mapping: dict[str, str] = {symbol: code for symbol, code in pairs}
    if not mapping:
        raise RuntimeError("No mapping entries parsed from yields.ts")
    return mapping


def parse_page_value_and_date(text: str) -> tuple[float, str]:
    patterns = [
        r"(?:rose to|eased to|was at|held steady at)\s+([0-9]+(?:\.[0-9]+)?)%\s+on\s+([A-Za-z]+\s+[0-9]{1,2},\s+[0-9]{4})",
    ]
    for pat in patterns:
        m = re.search(pat, text)
        if m:
            value = float(m.group(1))
            date_iso = dt.datetime.strptime(m.group(2), "%B %d, %Y").date().isoformat()
            return value, date_iso
    raise RuntimeError("Could not parse page yield/date.")


def main() -> int:
    repo_root = Path(__file__).resolve().parents[1]
    yields_ts = repo_root / "src" / "data" / "yields.ts"
    csv_path = repo_root / "src" / "data" / "te_10y_full_dataset.csv"

    symbol_to_country = parse_mapping_from_yields_ts(yields_ts)
    country_to_symbol = {country: symbol for symbol, country in symbol_to_country.items()}

    # Load CSV values per mapped symbol
    by_symbol_date: dict[str, dict[str, float]] = {s: {} for s in country_to_symbol.values()}
    with csv_path.open(newline="", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for row in reader:
            symbol = row["Symbol"].strip().strip('"')
            if symbol not in by_symbol_date:
                continue
            try:
                by_symbol_date[symbol][row["Date"].strip()] = float(row["Close"])
            except ValueError:
                continue

    print("[INFO] TE page cross-check by country:")
    ua = {"User-Agent": "Mozilla/5.0 (mapping-validation-bot)"}
    failures: list[str] = []

    for code, slug in COUNTRY_SLUGS.items():
        symbol = country_to_symbol.get(code)
        if not symbol:
            failures.append(f"{code}: missing mapping symbol.")
            continue
        if not by_symbol_date.get(symbol):
            failures.append(f"{code}: no CSV series for mapped symbol {symbol}.")
            continue

        url = f"https://tradingeconomics.com/{slug}/government-bond-yield"
        req = urllib.request.Request(url, headers=ua)
        try:
            text = urllib.request.urlopen(req, timeout=35).read().decode("utf-8", errors="ignore")
            page_value, page_date = parse_page_value_and_date(text)
        except Exception as exc:
            failures.append(f"{code}: fetch/parse error for {url}: {exc}")
            continue

        dates = sorted(by_symbol_date[symbol].keys())
        i = bisect_right(dates, page_date) - 1
        if i < 0:
            failures.append(f"{code}: no CSV date <= {page_date} for symbol {symbol}.")
            continue
        csv_date = dates[i]
        csv_value = by_symbol_date[symbol][csv_date]
        diff = csv_value - page_value

        # Allow modest deviation (CSV may lag page by a few sessions).
        if abs(diff) > 0.60:
            failures.append(
                f"{code}: suspicious mismatch page={page_value:.3f}% ({page_date}) "
                f"vs csv[{symbol}]={csv_value:.3f}% ({csv_date}) diff={diff:+.3f}"
            )

        print(
            f"  {code}: page={page_value:.3f}% ({page_date}) | "
            f"csv[{symbol}]={csv_value:.3f}% ({csv_date}) | diff={diff:+.3f}"
        )

    if failures:
        print("[FAIL] Mapping/page cross-check failed:")
        for f in failures:
            print(f"  - {f}")
        return 1

    print("[PASS] Mapping aligns with TradingEconomics country pages.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
