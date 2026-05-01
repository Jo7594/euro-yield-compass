#!/usr/bin/env python3
"""
Validate country<->symbol mapping consistency against the CSV dataset.

Checks:
1) mapped symbols exist in CSV
2) enough observations per mapped series
3) enough overlap with Germany series
4) spread sanity (quantile-based) to catch mis-mappings (e.g. Australia vs Austria)
5) French dissolution regime-shift sanity check (around June 2024)
"""

from __future__ import annotations

import csv
import math
import re
import sys
from collections import defaultdict
from pathlib import Path
from statistics import median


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


def quantile(values: list[float], q: float) -> float:
    if not values:
        return float("nan")
    xs = sorted(values)
    if len(xs) == 1:
        return xs[0]
    pos = q * (len(xs) - 1)
    lo = int(math.floor(pos))
    hi = int(math.ceil(pos))
    if lo == hi:
        return xs[lo]
    w = pos - lo
    return xs[lo] * (1 - w) + xs[hi] * w


def fail(msg: str) -> None:
    print(f"[FAIL] {msg}")
    raise SystemExit(1)


def main() -> int:
    repo_root = Path(__file__).resolve().parents[1]
    yields_ts = repo_root / "src" / "data" / "yields.ts"
    csv_path = repo_root / "src" / "data" / "te_10y_full_dataset.csv"

    mapping = parse_mapping_from_yields_ts(yields_ts)
    reverse = {code: symbol for symbol, code in mapping.items()}

    if "DE" not in reverse:
        fail("Mapping must include DE for spread checks.")

    if not csv_path.exists():
        fail(f"CSV file not found: {csv_path}")

    # Load all selected symbols as date->value
    by_symbol_date: dict[str, dict[str, float]] = defaultdict(dict)
    seen_symbols: set[str] = set()
    selected_symbols = set(mapping.keys())

    with csv_path.open(newline="", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        expected_headers = {"Symbol", "Date", "Close"}
        if set(reader.fieldnames or []) != expected_headers:
            fail(f"Unexpected CSV headers: {reader.fieldnames}, expected {sorted(expected_headers)}")

        for row in reader:
            symbol = row["Symbol"].strip().strip('"')
            seen_symbols.add(symbol)
            if symbol not in selected_symbols:
                continue
            date = row["Date"].strip()
            try:
                value = float(row["Close"])
            except ValueError:
                continue
            by_symbol_date[symbol][date] = value

    # 1) Every mapped symbol must exist in file
    missing = sorted(s for s in selected_symbols if s not in seen_symbols)
    if missing:
        fail(f"Mapped symbols missing from CSV: {missing}")

    # 2) Coverage checks
    print("[INFO] Row counts by country:")
    for code in sorted(reverse):
        symbol = reverse[code]
        n = len(by_symbol_date[symbol])
        print(f"  {code}: {symbol} -> {n} rows")
        if n < 3000:
            fail(f"Too few rows for {code} ({symbol}): {n}")

    de_symbol = reverse["DE"]
    de_dates = set(by_symbol_date[de_symbol].keys())
    if len(de_dates) < 3000:
        fail("DE series too short.")

    # 3) Overlap and spread sanity checks
    spreads_by_code: dict[str, list[float]] = {}
    print("[INFO] Spread sanity vs DE:")
    for code in sorted(reverse):
        if code == "DE":
            continue
        symbol = reverse[code]
        overlap = sorted(de_dates.intersection(by_symbol_date[symbol].keys()))
        if len(overlap) < 2500:
            fail(f"Low overlap with DE for {code}: {len(overlap)}")

        spreads = [(by_symbol_date[symbol][d] - by_symbol_date[de_symbol][d]) * 100.0 for d in overlap]
        spreads_by_code[code] = spreads
        med = median(spreads)
        q95_abs = quantile([abs(x) for x in spreads], 0.95)
        print(f"  {code}: overlap={len(overlap)} median={med:.1f}bp q95|spread|={q95_abs:.1f}bp")

        # Country-specific conservative upper bounds (historical crises included).
        max_abs_by_code = {
            "GR": 2800.0,
            "IE": 1200.0,
            "PT": 1500.0,
            "ES": 900.0,
            "IT": 900.0,
        }
        max_abs_ok = max_abs_by_code.get(code, 550.0)
        if q95_abs > max_abs_ok:
            fail(
                f"Suspicious spread magnitude for {code}: q95 abs spread {q95_abs:.1f}bp > {max_abs_ok:.0f}bp"
            )

    # 4) Dissolution event sanity check for FR spread path (matches known market behavior)
    fr_symbol = reverse.get("FR")
    if not fr_symbol:
        fail("Mapping must include FR for dissolution sanity check.")

    checkpoints = ["2024-05-15", "2024-06-28"]
    for d in checkpoints:
        if d not in by_symbol_date[fr_symbol] or d not in by_symbol_date[de_symbol]:
            fail(f"Missing FR/DE values on checkpoint date {d}.")

    fr_pre = (by_symbol_date[fr_symbol]["2024-05-15"] - by_symbol_date[de_symbol]["2024-05-15"]) * 100.0
    fr_post = (by_symbol_date[fr_symbol]["2024-06-28"] - by_symbol_date[de_symbol]["2024-06-28"]) * 100.0
    print(f"[INFO] FR-DE spread checkpoints: 2024-05-15={fr_pre:.1f}bp, 2024-06-28={fr_post:.1f}bp")

    if not (30.0 <= fr_pre <= 70.0):
        fail(f"FR pre-dissolution spread out of expected range: {fr_pre:.1f}bp")
    if not (60.0 <= fr_post <= 100.0):
        fail(f"FR post-dissolution spread out of expected range: {fr_post:.1f}bp")
    if (fr_post - fr_pre) < 15.0:
        fail(
            f"FR spread regime shift too small around dissolution: delta={(fr_post - fr_pre):.1f}bp (expected >= 15bp)"
        )

    print("[PASS] Symbol mapping validation succeeded.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
