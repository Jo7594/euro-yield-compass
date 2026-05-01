import type { AppLocale } from "@/i18n/locale";

export const enMessages = {
  "lang.en": "English",
  "lang.fr": "Français",
  "lang.switch": "Language",

  "topbar.tagline": "Sovereign yields · ranking dynamics · 2010 → today",
  "topbar.activeDate": "Active date",
  "topbar.method": "Method",

  "nav.prev": "Previous view",
  "nav.next": "Next view",
  "nav.goPage": "Go to page {n}",
  "nav.pageOf": "Page {n} / {total}",

  "splash.badge": "Euro Yield Compass",
  "splash.title": "Discover European sovereign bond yields.",
  "splash.subtitle":
    "Country rankings, spreads, and historical charts are preparing in the background so the experience is ready when you enter.",
  "splash.loadingTitle": "Loading workspace",
  "splash.ready": "Ready to explore.",
  "splash.preparing": "Preparing charts and yield history…",
  "splash.footer": "Built for a moving story: rates, spreads, repricing, and regime shifts.",
  "splash.start": "Start",
  "splash.panelLoad": "Preparing view…",

  "index.heroTiny": "Live ranking · 10 year sovereign yields",
  "index.heroTitle.before": "The race for sovereign ",
  "index.heroTitle.italic": "risk premia",
  "index.heroTitle.after": ".",
  "index.heroBody":
    "Eleven European sovereigns, ordered by their 10 year yield on the selected date. Spreads are computed against the chosen benchmark. Press ",
  "index.heroPlay": "play",
  "index.heroBody2": " to watch the order shift through fifteen years of macro history. Use the ",
  "index.heroArrows": "arrows",
  "index.heroBody3": " to navigate analysis views.",
  "index.welcomeTiny": "Quick read",
  "index.welcomeBody":
    "On this page, you get the live sovereign ranking, the key market snapshot, and the timeline to travel through the data. Use the settings button in the top bar to choose which ranking columns appear; the Bench menu changes the reference used for spreads.",

  "ranking.colRank": "#",
  "ranking.colCountry": "Country",
  "ranking.colYield": "10Y yield",
  "ranking.colSpread": "Spread",
  "ranking.col1d": "1d · bp",
  "ranking.col1m": "1m · bp",
  "ranking.col1y": "1y · bp",
  "ranking.colVol": "σ 30d",
  "ranking.colSpark": "90d trend",
  "ranking.footer": "{count} sovereigns · ranked by ",
  "ranking.footerYield": "10Y yield",
  "ranking.footerHint": "Click a row for full history",

  "bench.label": "Bench",
  "bench.de": "Germany · Bund",
  "bench.fr": "France · OAT",
  "bench.it": "Italy · BTP",
  "bench.es": "Spain · Bonos",
  "bench.avg": "Euro area average",

  "metric.aria": "Customize metrics",
  "metric.display": "Display",
  "metric.rowTitle": "Row metrics",
  "metric.core": "Core",
  "metric.momentum": "Momentum",
  "metric.risk": "Risk",
  "metric.yield": "10Y yield",
  "metric.yieldSub": "Annualized %",
  "metric.spread": "Spread",
  "metric.spreadSub": "vs benchmark, bp",
  "metric.c1d": "1 day change",
  "metric.c1dSub": "bp",
  "metric.c1m": "1 month change",
  "metric.c1mSub": "bp",
  "metric.c1y": "1 year change",
  "metric.c1ySub": "bp",
  "metric.vol": "30 day volatility",
  "metric.volSub": "σ of daily Δy",
  "metric.spark": "Sparkline",
  "metric.sparkSub": "last 90 trading days",

  "stats.snapshot": "Market snapshot",
  "stats.aggregate": "Aggregate",
  "stats.vs": "vs {b}",
  "stats.avgYield": "Average yield",
  "stats.median": "Median",
  "stats.max": "Maximum",
  "stats.min": "Minimum",
  "stats.avgSpread": "Avg spread",
  "stats.dispersion": "Dispersion σ",
  "stats.dispersionSub": "cross section",
  "stats.largest1d": "Largest 1d move",

  "events.context": "Historical context",
  "events.nearest": "Nearest events",
  "events.clickHint": "Click an event to jump the timeline to that date.",
  "events.upcoming": "Upcoming",
  "events.thatDayLabel": "That day",
  "events.cat.crisis": "Crisis",
  "events.cat.policy": "Policy",
  "events.cat.political": "Political",
  "events.cat.shock": "Shock",

  "timeline.play": "Play",
  "timeline.pause": "Pause",
  "timeline.reset": "Reset to start",
  "timeline.asOf": "As of",
  "timeline.preset.euroCrisis": "Euro Crisis",
  "timeline.preset.draghi": "Draghi Era",
  "timeline.preset.covid": "COVID",
  "timeline.preset.tightening": "Tightening",
  "timeline.preset.today": "Today",
  "timeline.episodeOnDate": "Episode at this date",
  "timeline.episodeNearest": "Closest episode on the timeline",
  "timeline.episodeDistance": "~{n} trading days from the active date",
  "timeline.markerHint": "Tap a dot for details · hover on desktop",

  "chart.all.titleTiny": "Historical view",
  "chart.all.title": "All sovereigns, one timeline",
  "chart.all.subtitle":
    "Daily data · display optimized for fast long timelines · vertical line = active date (timeline below).",
  "chart.all.rankHeader": "{date} · descending order",
  "chart.all.compactTimelineAria":
    "Choose the active date — updates the ranking above and the vertical line on the charts (same timeline as the main workspace).",
  "chart.all.symlogTitle": "Complementary view · signed log axis",
  "chart.all.symlogBody":
    "Symlog scale keeps negative values and improves reading of relative moves.",
  "chart.all.spreadTitle": "Complementary view · spread vs Germany",
  "chart.all.spreadBody": "Each country’s yield minus the German 10Y Bund, in basis points.",
  "chart.all.spreadLogTitle": "Complementary view · spread vs Germany (signed log)",
  "chart.all.spreadLogBody": "Signed logarithmic (symlog) scale to see small moves around zero.",
  "chart.all.convergenceTitle": "Reading the convergence",
  "chart.all.convergenceBody":
    "In the latest years of this sample, euro area sovereign spreads often look compressed by post-2010 standards — something the charts above let you verify by scrolling the brush to the right tail. Pre-2008 is out of range here, so any parallel with that era stays speculative. The open question: how much country risk remains priced when the currency is shared, inflation is broadly common, and the ECB runs a single monetary regime?",
  "chart.tooltip.yieldRank": " · yield",
  "chart.tooltip.spreadVsDE": " · spread vs Germany",
  "chart.tooltip.spreadVsDELog": " · spread vs Germany (signed log)",
  "chart.tooltip.yieldSymlog": " · yield (signed log)",

  "chart.dissol.eventTiny": "Event zoom",
  "chart.dissol.title": "French dissolution · June 2024",
  "chart.dissol.subtitle":
    "All sovereign spreads vs Germany, from one month before to one month after the shock. Vertical line = last daily close on or before the Sunday 9 June 2024 announcement (evening news; no weekend prints).",
  "chart.dissol.spreadPanel": "1) Spread vs Germany (bp)",
  "chart.dissol.spreadPanelLinear": "1A) Linear scale",
  "chart.dissol.spreadVsFrancePanel": "1B) Spread vs France (bp)",
  "chart.dissol.spreadVsFranceBody":
    "Same dissolution window, but France is the zero line. Germany is included, so the chart shows which sovereigns traded richer or cheaper than France around the shock.",
  "chart.dissol.spreadVsFranceBasePanel": "1C) Spread vs France, rebased to 0 on 7 Jun",
  "chart.dissol.spreadVsFranceBaseBody":
    "Each line starts at 0 on the last close before the announcement. Positive values mean the country’s spread widened versus France after the dissolution; negative values mean it tightened versus France.",
  "chart.dissol.spreadPanelLog": "1B) Log style scale (20, 40, 80, 160 bp)",
  "chart.dissol.spreadLogBody":
    "Compressed spacing by doubling bands (20 to 40, 40 to 80, 80 to 160) to compare relative moves.",
  "chart.dissol.marketReaction": "Market reaction",
  "chart.dissol.yieldPanel": "2) Raw 10Y yields (%)",
  "chart.dissol.yieldBody":
    "Same window, no spread: see whether the shock is specific to France or part of a broader rate move.",
  "chart.dissol.spreadReadTitle": "Why the spread view matters",
  "chart.dissol.spreadReadBody":
    "This is where the Germany spread becomes useful: the French dissolution does widen France’s spread, but it also lifts the spreads of other sovereigns — sometimes by almost as much as France itself. The shock is domestic in origin, yet the repricing is not purely domestic. And the France benchmark adds the twist: some of the safer countries also widen versus Germany at the moment of the dissolution, while tightening versus France. In other words, everything gets riskier against the Bund, but France gets riskier faster. Hard to reduce that to one clean interpretation, which is exactly why the chart is interesting: was this a France trade, or a broader repricing of euro area political risk?",
  "chart.dissol.tooltipSpread": " · spread vs Germany",
  "chart.dissol.tooltipSpreadVsFrance": " · spread vs France",
  "chart.dissol.tooltipSpreadVsFranceBase": " · change vs France since 7 Jun",
  "chart.dissol.tooltipYield": " · 10Y yield",

  "chart.repricing.titleTiny": "Dedicated analysis",
  "chart.repricing.title": "French repricing since the ECB pivot (July 2022)",
  "chart.repricing.subtitle":
    "Focus on the OAT Bund gap: France stayed close to peers for a long time, then widened sharply in 2024.",
  "chart.repricing.kpiOatBundPivot": "OAT Bund at pivot",
  "chart.repricing.kpiOatBundToday": "OAT Bund today",
  "chart.repricing.kpiDelta": "Δ {v} bp",
  "chart.repricing.kpiFranceVsPeers": "France vs peer average",
  "chart.repricing.kpiSincePivot": "since pivot: {v} bp",
  "chart.repricing.kpiRank": "France rank (spread)",
  "chart.repricing.kpiRankSub": "at pivot: {r} / 10",
  "chart.repricing.panel1": "1) Spread level: France vs peers",
  "chart.repricing.lineFr": "France (OAT Bund)",
  "chart.repricing.linePeerAvg": "Peer average (ex FR/DE)",
  "chart.repricing.lineGap": "France minus peer average",
  "chart.repricing.panel2": "2) Relative repricing since ECB pivot (0 at 21 Jul 2022)",
  "chart.repricing.panel3":
    "3) Same repricing lens, from one year before the ECB pivot (shaded band ≈ meeting week)",
  "chart.repricing.panel3Body":
    "Each line is still spread vs Bund minus its level on 21 Jul 2022. Before that date, values show how wide spreads were versus where they would be on pivot day — so the chart lines up at zero on the vertical marker when policy turned.",
  "chart.repricing.panel4": "4) Change in 10Y yield since pivot (0 at 21 Jul 2022), all countries",
  "chart.repricing.pivotLineLabel": "ECB pivot · 21 Jul 2022",
  "chart.repricing.bottomReadTitle": "Political shock, not just monetary repricing",
  "chart.repricing.bottomReadBody":
    "It is hard to prove causality from one chart, but the break is striking: the ECB pivot matters, yet the French dissolution and the political instability that follows appear to be the moment when France really detaches from the group. On the last date in this dataset, France’s 10Y yield sits above the simple average of the eleven sovereigns shown — a rare configuration for a core borrower, and consistent with the market repricing France as carrying more political risk, not only more rate risk. Panels 2–3 are spreads vs Bund rebased at the pivot; panel 4 is the change in raw yields since that same day.",

  "chart.oneYear.tiny": "Annual change · signed log",
  "chart.oneYear.title": "10Y yield change over one year",
  "chart.oneYear.subtitle":
    "Each point is the change in 10Y yield from about one year earlier, in basis points. The symlog scale keeps negative moves readable.",
  "chart.oneYear.noteTitle": "Each line = one country · value = yield at date minus yield one year earlier",
  "chart.oneYear.noteBody":
    "Example: a point on 21 Jan 2020 measures the rise or fall since about 21 Jan 2019.",
  "chart.oneYear.tooltipSuffix": " · 1 year change",
  "chart.oneYear.highlightLabel": "Emphasize",
  "chart.oneYear.allLines": "All",
  "chart.oneYear.readTitle": "A messy chart, but a clear signal on hover",
  "chart.oneYear.readBody":
    "Yes, this chart can feel like a migraine at first glance. But when you hover a date — especially toward the right of the sample — you often see stressed sovereigns with negative changes (yields down) and core names with positive changes (yields up). That pattern is a tendency across many recent observations, not a rule on every day; the brush and tooltip are there to check it on the dates you care about.",

  "chart.oneYear.hofTiny": "Hall of fame",
  "chart.oneYear.hofTitle": "Extreme one-year yield moves",
  "chart.oneYear.hofSubtitle":
    "Same definition as the chart: 10Y yield at date D minus yield at the last trading day on or before D minus one calendar year, in basis points. A rise means borrowing got more expensive vs a year earlier; a fall means it got cheaper.",
  "chart.oneYear.hofMaxRise": "Largest rise · all countries & dates",
  "chart.oneYear.hofMaxFall": "Largest fall · all countries & dates",
  "chart.oneYear.hofBp": "bp",
  "chart.oneYear.hofAsOfEnd": "At {date}",
  "chart.oneYear.hofVsOneYearAgo": "vs anchor {date}",
  "chart.oneYear.hofPerCountry": "Records by country",
  "chart.oneYear.hofPerCountryNote":
    "Same one-year definition as the chart: 10Y yield at D minus yield at the last trading day on or before D minus one calendar year (bp). Rows sorted by largest recorded rise (descending).",
  "chart.oneYear.hofColCountry": "Country",
  "chart.oneYear.hofColBestRise": "Largest rise",
  "chart.oneYear.hofColBestFall": "Largest fall",
  "chart.oneYear.hofFootnote": "Full sample through {date}.",

  "chart.franceRank.tiny": "Sovereign ranks · 10Y yields",
  "chart.franceRank.title": "Rank in the 10Y yield league table",
  "chart.franceRank.subtitle":
    "Ranks are always computed among all eleven sovereigns by 10 year yield on each date. Use the toggles to choose which countries to draw: each visible line is that country’s rank on the same 1–11 scale (higher on the chart = higher yield vs the full panel).",
  "chart.franceRank.countriesLabel": "Countries shown",
  "chart.franceRank.selectAllCountries": "All",
  "chart.franceRank.cadenceLabel": "Sampling",
  "chart.franceRank.cadenceDaily": "Daily",
  "chart.franceRank.cadenceWeekly": "Weekly",
  "chart.franceRank.cadenceMonthly": "Monthly",
  "chart.franceRank.cadenceQuarterly": "Quarterly",
  "chart.franceRank.cadenceSemester": "Half year",
  "chart.franceRank.note":
    "Non daily modes keep the last trading observation in each calendar bucket (ISO week, month, quarter, or half year) so the line stays readable.",
  "chart.franceRank.yLabel": "Rank vs all 11 (yield)",
  "chart.franceRank.lineName": "France · rank",
  "chart.franceRank.tooltipRank": "Rank {rank} / {n} (by 10Y yield)",
  "chart.franceRank.readBody":
    "This is a mechanical ordering of yield levels across the full workspace panel, not a credit rating. Add or remove lines to compare trajectories; the ranking reference stays the same eleven countries. Use the sampling buttons to compare a smooth macro view with the full daily path.",

  "lab.eyebrow": "Lab space",
  "lab.title": "Open the advanced analysis workspace.",
  "lab.body":
    "Build your own sovereign analysis views with custom country baskets, scales, and transformations.",
  "lab.cardTitle": "Espace Lab",
  "lab.cardBody": "Dedicated page for custom analysis and advanced comparisons.",
  "lab.enter": "Enter lab mode",

  "funStats.tiny": "One-day moves",
  "funStats.title": "Nice figures",
  "funStats.subtitle":
    "Largest moves from one trading print to the next: 10Y yield and spread vs the benchmark you pick in the top bar.",
  "funStats.method":
    "Each row compares two consecutive sessions in this dataset (last available daily print). The “previous print” is the prior trading day in the series — not always the previous calendar day. When several calendar days sit between the two prints, that usually reflects weekends or days without a daily fixing; the last column states how many calendar days elapsed.",
  "funStats.methodScope":
    "Shock type uses the full panel on the same two prints. Global: about four-fifths or more of the other sovereigns move in the same direction with meaningful size (at least ~22% of this row’s absolute move, floor 1.2 bp). Regional: a smaller set co-moves (names in the cell). Local: no other country clears that bar. The yield and spread tables apply the same rule to yield changes and spread changes respectively.",
  "funStats.methodHorizon":
    "Comparison window: Print to print uses consecutive rows in this daily series. ~1 week uses the last available print on or before the end date minus seven calendar days (so you get roughly a week in the calendar, not a fixed weekday). ~1 month uses the last print on or before the same calendar day one month earlier (e.g. 12 Apr vs 12 Mar, with month-length rules), then nearest trading day when that day has no fixing.",
  "funStats.moveContextNote":
    "Macro column: when this session matches a site milestone you see its headline and exact calendar wording; otherwise you see an editorial euro‑area bond backdrop from dated ranges maintained offline (not a live internet lookup row‑by‑row). Tail‑period dates fall back to a generic ECB‑markets checklist.",
  "funStats.benchHint": "Spread column uses the benchmark selected above (Bench): {bench}.",
  "funStats.rankingNote":
    "Top {n} per country, ranked by largest absolute move (bp). Sign shows direction on that session.",
  "funStats.topLabel": "Rows per table",
  "funStats.horizonLabel": "Window",
  "funStats.horizonSession": "Print to print",
  "funStats.horizonWeek": "~1 week",
  "funStats.horizonMonth": "~1 month",
  "funStats.colRank": "#",
  "funStats.colEndDate": "End session",
  "funStats.colMacroThatDay": "Macro context",
  "funStats.colContextBackdrop": "Backdrop",
  "funStats.colDelta": "Δ bp",
  "funStats.colPrevPrint": "Previous print",
  "funStats.colCalendar": "Calendar",
  "funStats.colShock": "Shock",
  "funStats.scopeGlobal": "Global",
  "funStats.scopeRegional": "Regional",
  "funStats.scopeLocal": "Local",
  "funStats.scopeTooltipGlobal":
    "Most sovereigns in the panel moved in the same direction with comparable magnitude on this session.",
  "funStats.scopeTooltipRegional": "Same-direction co-move on this session: {list}.",
  "funStats.scopeTooltipLocal":
    "Little or no other sovereign shows a same-direction move of similar scale on this session.",
  "funStats.gapConsecutive": "Next trading day (1 calendar day).",
  "funStats.gapMulti":
    "{n} calendar days since the previous print (e.g. weekend or consecutive non-trading days — no daily fixing in this series on those dates).",
  "funStats.yieldSection": "10Y yield — largest day-to-day moves",
  "funStats.spreadSection": "Spread vs {bench} — largest day-to-day moves",
  "funStats.spreadNA": "Spread versus the selected benchmark is always zero for this country.",

  "labPage.title": "Analysis lab",
  "labPage.subtitle": "Pick countries, a window in time, then reshape the series — spreads, yield changes, z scores, and scales.",
  "labPage.back": "Main workspace",
  "labPage.countries": "Countries",
  "labPage.timeRange": "Time range",
  "labPage.quickRange": "Quick range",
  "labPage.range5y": "Last 5 years",
  "labPage.range10y": "Last 10 years",
  "labPage.rangeFull": "Full history",
  "labPage.series": "Series",
  "labPage.modeYield": "10Y yield",
  "labPage.modeSpread": "Spread vs benchmark",
  "labPage.modeChange": "Yield change vs first date",
  "labPage.modeZscore": "Z score (this window)",
  "labPage.modeChangeHelp":
    "Each line is the change in yield from the first trading day in your range, in basis points (0.01%).",
  "labPage.benchmark": "Benchmark",
  "labPage.benchmarkHelp": "Used for spread mode only.",
  "labPage.scale": "Vertical scale",
  "labPage.scaleLinear": "Linear",
  "labPage.scaleLog": "Log₁₀ (positive only)",
  "labPage.scaleSignedLog": "Signed log",
  "labPage.scaleIndex": "Index (100 = first date)",
  "labPage.scaleHint":
    "Log drops non positive points. Signed log keeps direction. Index rebases the raw yield or spread level to 100 at the start of the window.",
  "labPage.presetCore": "Core",
  "labPage.presetPeriphery": "Periphery",
  "labPage.presetAll": "All",
  "labPage.selectedCount": "{n} selected",
  "labPage.chartEmpty": "No data for this range or country selection.",
  "labPage.chartMeta": "{points} days in view · Drag the brush to zoom · Vertical axis fits the visible window",
  "labPage.tooltipYield": "{v}%",
  "labPage.tooltipSpread": "{v} bp",
  "labPage.tooltipZ": "{v} σ",
  "labPage.tooltipIndex": "{v}",
  "labPage.dateStart": "Start",
  "labPage.dateEnd": "End",
  "labPage.pickDay": "Day",
  "labPage.pickMonth": "Month",
  "labPage.pickYear": "Year",
  "labPage.periodCompact": "Day, month, year for each bound.",
  "labPage.dataBounds": "Available data · {from} → {to}",

  "why.eyebrow": "Why this site",
  "why.hero": "A bond chart is not a picture. It is a market memory.",
  "why.intro":
    "A static chart can tell you where yields are. An interactive timeline shows something more interesting: when the market changes its mind, who moves first, who follows, and which story only appears once countries are put on the same clock.",
  "why.r1.label": "The intuition",
  "why.r1.title": "The ranking is the story.",
  "why.r1.body":
    "A yield level alone is useful, but the order of countries is often more revealing. When the ranking changes, the market is quietly rewriting its view of risk.",
  "why.r2.label": "The problem",
  "why.r2.title": "Spreads need motion.",
  "why.r2.body":
    "Euro area sovereign risk is relative by design: same currency, shared central bank, different fiscal and political realities. A spread only becomes intuitive when you can watch it open, close, and contaminate its neighbors.",
  "why.r3.label": "The bet",
  "why.r3.title": "Interaction beats explanation.",
  "why.r3.body":
    "Instead of asking the reader to accept a paragraph, this format lets the reader test the paragraph: move the date, switch the benchmark, hover the lines, and see whether the claim survives the data.",
  "why.thesisTiny": "The thesis of the format",
  "why.thesisLead":
    "The point is not to decorate a macro argument. It is to make the argument inspectable.",
  "why.thesisBody":
    "This works because the interesting questions are not fixed date questions. They are sequence questions: when did France detach, when did periphery risk compress, when did the ECB regime matter, and when did political risk start to look tradable again? A website is the right format because the answer is easier to see than to summarize.",

  "meth.about": "About the data",
  "meth.title": "Methodology",
  "meth.what.title": "What is a 10 year sovereign yield?",
  "meth.what.body":
    "The 10 year sovereign yield is the annualized return an investor would earn by holding a country’s 10 year government bond to maturity at current prices. It is the most watched gauge of long term borrowing costs and a core input into mortgages, corporate financing, and macro policy.",
  "meth.spread.title": "What is a spread?",
  "meth.spread.body":
    "A spread is the yield difference between a country and a chosen benchmark, expressed in basis points (1 bp = 0.01%). It approximates the additional risk premium the market requires for holding that country’s debt instead of the benchmark.",
  "meth.bench.title": "Why is Germany the standard benchmark?",
  "meth.bench.body":
    "The German Bund is widely treated as the eurozone risk free reference: deep liquidity, AAA rating, and safe haven flows during stress. Spreads vs the Bund are the canonical measure of intra eurozone sovereign risk. You can switch benchmark using the selector in the top bar.",
  "meth.rank.title": "Ranking by yield vs by spread",
  "meth.rank.body":
    "Ranking by yield orders countries by absolute borrowing cost — useful to compare regimes. Ranking by spread orders by relative risk vs the benchmark — useful to isolate idiosyncratic stress from euro wide moves in rates.",
  "meth.data.title": "Data and disclaimer",
  "meth.data.body":
    "This version is powered by an imported Trading Economics 10Y sovereign yield dataset (CSV, delayed snapshots), mapped to the 11 countries shown in the app. The data layer uses date, country_code, country_name, and yield_10y fields, with validation checks for symbol and country consistency. For analytical and educational purposes only — not investment advice.",

  "drawer.detail": "Country detail",
  "drawer.sub": "10 year sovereign · {code}",
  "drawer.asOf": "As of {date}",
  "drawer.yield10": "10Y yield",
  "drawer.spreadVs": "Spread vs {b}",
  "drawer.bpsSub": "basis points",
  "drawer.range15": "15 year range",
  "drawer.rangeSub": "since 2010",
  "drawer.yieldVsBench": "Yield vs benchmark",
  "drawer.benchmark": "Benchmark",
  "drawer.spreadTime": "Spread over time (bp)",
  "drawer.spreadLabel": "Spread",
  "drawer.events": "Country events",
  "drawer.footer":
    "Active marker reflects the date set on the main timeline · Last available: {last}",

  "notfound.title": "Oops! Page not found",
  "notfound.home": "Return to Home",

  "aprilLeague.tiny": "15 April · season snapshot",
  "aprilLeague.title": "End-of-season league table",
  "aprilLeague.subtitle":
    "Each year, on the last trading day on or before 15 April, all eleven sovereigns are sorted by 10 year yield: the highest borrowing cost leads the table, like a final league ladder. Spread vs Germany (basis points), with year-on-year moves in parentheses next to rank and spread.",
  "aprilLeague.season": "Season {year}",
  "aprilLeague.pickYear": "Season",
  "aprilLeague.colRank": "Rank",
  "aprilLeague.colCountry": "Country",
  "aprilLeague.colSpread": "vs Bund (bp)",
  "aprilLeague.colYield": "10Y yield",
  "aprilLeague.asOf": "Observation · {date}",
  "aprilLeague.rankHelp": "Rank 1 = highest 10Y yield in the panel · Parentheses: change vs previous 15 April snapshot",
  "aprilLeague.readTitle": "A fixed fixture date",
  "aprilLeague.readBody":
    "The same calendar anchor each year makes cross-year comparison fair: identical ordering rule, identical spread definition (vs German 10Y), and the bracketed deltas summarise how each sovereign climbed or fell in the standings and how its Bund spread shifted over twelve months.",
  "aprilLeague.bp": "bp",
  "aprilLeague.empty": "No April snapshots available for this dataset.",

  "avg.short": "Avg",
} as const;

const frMessages: { [K in keyof typeof enMessages]: string } = {
  "lang.en": "English",
  "lang.fr": "Français",
  "lang.switch": "Langue",

  "topbar.tagline": "Rendements souverains · dynamique des classements · 2010 → aujourd’hui",
  "topbar.activeDate": "Date active",
  "topbar.method": "Méthode",

  "nav.prev": "Vue précédente",
  "nav.next": "Vue suivante",
  "nav.goPage": "Aller à la page {n}",
  "nav.pageOf": "Page {n} / {total}",

  "splash.badge": "Euro Yield Compass",
  "splash.title": "Découvrez les rendements des obligations souveraines européennes.",
  "splash.subtitle":
    "Classements, spreads et graphiques historiques se préparent en arrière-plan pour que l’expérience soit prête à l’entrée.",
  "splash.loadingTitle": "Chargement de l’espace de travail",
  "splash.ready": "Prêt à explorer.",
  "splash.preparing": "Préparation des graphiques et de l’historique des taux…",
  "splash.footer":
    "Pensé pour une histoire en mouvement : taux, spreads, repricing et changements de régime.",
  "splash.start": "Commencer",
  "splash.panelLoad": "Préparation de la vue…",

  "index.heroTiny": "Classement en direct · rendements souverains à 10 ans",
  "index.heroTitle.before": "La course aux ",
  "index.heroTitle.italic": "primes de risque",
  "index.heroTitle.after": " souveraines.",
  "index.heroBody":
    "Onze pays européens, classés par leur rendement à 10 ans à la date choisie. Les spreads sont calculés par rapport au benchmark sélectionné. Appuyez sur ",
  "index.heroPlay": "lecture",
  "index.heroBody2": " pour voir l’ordre évoluer sur quinze ans d’histoire macro. Utilisez les ",
  "index.heroArrows": "flèches",
  "index.heroBody3": " pour naviguer entre les vues d’analyse.",
  "index.welcomeTiny": "Lecture rapide",
  "index.welcomeBody":
    "Sur cette page, tu vois le classement des souverains en direct, le snapshot du marché et la frise pour voyager dans les dates. Clique sur le bouton réglages en haut à droite pour choisir les colonnes qui apparaissent ; le menu Bench change la référence utilisée pour les spreads.",

  "ranking.colRank": "#",
  "ranking.colCountry": "Pays",
  "ranking.colYield": "Rend. 10 ans",
  "ranking.colSpread": "Spread",
  "ranking.col1d": "1j · pb",
  "ranking.col1m": "1m · pb",
  "ranking.col1y": "1a · pb",
  "ranking.colVol": "σ 30j",
  "ranking.colSpark": "Tendance 90j",
  "ranking.footer": "{count} souverains · classés par ",
  "ranking.footerYield": "rendement 10 ans",
  "ranking.footerHint": "Cliquez une ligne pour l’historique complet",

  "bench.label": "Bench",
  "bench.de": "Allemagne · Bund",
  "bench.fr": "France · OAT",
  "bench.it": "Italie · BTP",
  "bench.es": "Espagne · Bonos",
  "bench.avg": "Moyenne zone euro",

  "metric.aria": "Personnaliser les colonnes",
  "metric.display": "Affichage",
  "metric.rowTitle": "Colonnes du classement",
  "metric.core": "Cœur",
  "metric.momentum": "Momentum",
  "metric.risk": "Risque",
  "metric.yield": "Rendement 10 ans",
  "metric.yieldSub": "% annualisé",
  "metric.spread": "Spread",
  "metric.spreadSub": "vs benchmark, pb",
  "metric.c1d": "Variation 1 jour",
  "metric.c1dSub": "pb",
  "metric.c1m": "Variation 1 mois",
  "metric.c1mSub": "pb",
  "metric.c1y": "Variation 1 an",
  "metric.c1ySub": "pb",
  "metric.vol": "Volatilité 30 jours",
  "metric.volSub": "σ des Δy quotidiens",
  "metric.spark": "Mini graphique",
  "metric.sparkSub": "90 derniers jours ouvrés",

  "stats.snapshot": "Instantané du marché",
  "stats.aggregate": "Agrégat",
  "stats.vs": "vs {b}",
  "stats.avgYield": "Rendement moyen",
  "stats.median": "Médiane",
  "stats.max": "Maximum",
  "stats.min": "Minimum",
  "stats.avgSpread": "Spread moyen",
  "stats.dispersion": "Dispersion σ",
  "stats.dispersionSub": "en coupe",
  "stats.largest1d": "Plus grand mouvement 1j",

  "events.context": "Contexte historique",
  "events.nearest": "Événements proches",
  "events.clickHint": "Cliquez un événement pour placer la timeline sur cette date.",
  "events.upcoming": "À venir",
  "events.thatDayLabel": "Ce jour-là",
  "events.cat.crisis": "Crise",
  "events.cat.policy": "Politique monétaire",
  "events.cat.political": "Politique",
  "events.cat.shock": "Choc",

  "timeline.play": "Lecture",
  "timeline.pause": "Pause",
  "timeline.reset": "Revenir au début",
  "timeline.asOf": "Au",
  "timeline.preset.euroCrisis": "Crise euro",
  "timeline.preset.draghi": "Ère Draghi",
  "timeline.preset.covid": "COVID",
  "timeline.preset.tightening": "Durcissement",
  "timeline.preset.today": "Aujourd’hui",
  "timeline.episodeOnDate": "Épisode à cette date",
  "timeline.episodeNearest": "Épisode le plus proche sur la frise",
  "timeline.episodeDistance": "~{n} jours ouvrés par rapport à la date active",
  "timeline.markerHint": "Touchez un point pour le détail · survol sur ordinateur",

  "chart.all.titleTiny": "Vue historique",
  "chart.all.title": "Tous les souverains, une seule timeline",
  "chart.all.subtitle":
    "Données quotidiennes · affichage optimisé pour les longues séries · ligne verticale = date active (timeline ci-dessous).",
  "chart.all.rankHeader": "{date} · ordre décroissant",
  "chart.all.compactTimelineAria":
    "Choisir la date active — met à jour le classement ci-dessus et la ligne verticale sur les graphiques (même frise que l’espace principal).",
  "chart.all.symlogTitle": "Vue complémentaire · axe log signé",
  "chart.all.symlogBody":
    "Échelle symlog pour garder les valeurs négatives et mieux lire les variations relatives.",
  "chart.all.spreadTitle": "Vue complémentaire · spread vs Allemagne",
  "chart.all.spreadBody": "Écart de rendement vs Bund allemand à 10 ans, en points de base.",
  "chart.all.spreadLogTitle": "Vue complémentaire · spread vs Allemagne (log signé)",
  "chart.all.spreadLogBody":
    "Échelle logarithmique signée (symlog) pour mieux voir les petites variations autour de 0.",
  "chart.all.convergenceTitle": "Lecture de la convergence",
  "chart.all.convergenceBody":
    "Sur la fin de cette série, les spreads souverains de la zone euro paraissent souvent comprimés par rapport à la période post-2010 — ce que les graphiques ci-dessus permettent de vérifier en poussant la fenêtre (brush) vers la droite. L’avant-2008 n’est pas dans l’échantillon : toute analogie reste indicative. La question ouverte : quel risque pays le marché price-t-il encore quand la monnaie est partagée, que l’inflation converge largement et que la BCE tient un régime monétaire unique ?",
  "chart.tooltip.yieldRank": " · rendement",
  "chart.tooltip.spreadVsDE": " · spread vs Allemagne",
  "chart.tooltip.spreadVsDELog": " · spread vs Allemagne (log signé)",
  "chart.tooltip.yieldSymlog": " · rendement (log signé)",

  "chart.dissol.eventTiny": "Zoom événement",
  "chart.dissol.title": "Dissolution française · juin 2024",
  "chart.dissol.subtitle":
    "Tous les spreads souverains vs l’Allemagne, d’un mois avant à un mois après le choc. Ligne verticale = dernière clôture quotidienne au plus tard le dimanche 9 juin 2024 (annonce en soirée ; pas de cotation le samedi ni le dimanche sur la série).",
  "chart.dissol.spreadPanel": "1) Spread vs Allemagne (pb)",
  "chart.dissol.spreadPanelLinear": "1A) Échelle linéaire",
  "chart.dissol.spreadVsFrancePanel": "1B) Spread vs France (pb)",
  "chart.dissol.spreadVsFranceBody":
    "Même fenêtre autour de la dissolution, mais avec la France comme ligne zéro. L’Allemagne est incluse : on voit quels souverains traitent plus cher ou moins cher que la France autour du choc.",
  "chart.dissol.spreadVsFranceBasePanel": "1C) Spread vs France, base 0 au 7 juin",
  "chart.dissol.spreadVsFranceBaseBody":
    "Chaque ligne part de 0 à la dernière clôture avant l’annonce. Une valeur positive signifie que le pays s’écarte davantage de la France après la dissolution ; une valeur négative signifie qu’il se resserre face à la France.",
  "chart.dissol.spreadPanelLog": "1B) Échelle type log (20, 40, 80, 160 pb)",
  "chart.dissol.spreadLogBody":
    "Espacement compressé par paliers doublants (20 à 40, 40 à 80, 80 à 160) pour comparer les mouvements relatifs.",
  "chart.dissol.marketReaction": "Réaction marché",
  "chart.dissol.yieldPanel": "2) Rendements 10 ans bruts (%)",
  "chart.dissol.yieldBody":
    "Même fenêtre, sans spread : voir si le choc est propre à la France ou porté par le niveau général des taux.",
  "chart.dissol.spreadReadTitle": "Pourquoi le spread vs Allemagne compte",
  "chart.dissol.spreadReadBody":
    "C’est ici que la lecture en spread devient vraiment intéressante : la dissolution française élargit bien le spread de la France, mais elle fait aussi monter celui d’autres souverains — parfois presque autant que la France. Le choc est français au départ, mais le repricing ne reste pas strictement français. Et le graphique vs France ajoute une nuance assez folle : certains pays plus « safe » voient aussi leur spread augmenter vs Allemagne au moment de la dissolution, tout en baissant vs France. Autrement dit, tout devient plus risqué face au Bund, mais la France devient risquée plus vite. Difficile d’en tirer une interprétation parfaitement propre, et c’est justement ce qui est passionnant : simple risque France, ou contagion plus large du risque politique en zone euro ?",
  "chart.dissol.tooltipSpread": " · spread vs Allemagne",
  "chart.dissol.tooltipSpreadVsFrance": " · spread vs France",
  "chart.dissol.tooltipSpreadVsFranceBase": " · variation vs France depuis le 7 juin",
  "chart.dissol.tooltipYield": " · rendement 10 ans",

  "chart.repricing.titleTiny": "Analyse dédiée",
  "chart.repricing.title": "Repricing de la France depuis le pivot BCE (juillet 2022)",
  "chart.repricing.subtitle":
    "Focus sur l’écart OAT Bund : la France reste longtemps proche des pairs, puis décroche nettement en 2024.",
  "chart.repricing.kpiOatBundPivot": "OAT Bund au pivot",
  "chart.repricing.kpiOatBundToday": "OAT Bund aujourd’hui",
  "chart.repricing.kpiDelta": "Δ {v} pb",
  "chart.repricing.kpiFranceVsPeers": "France vs moyenne des pairs",
  "chart.repricing.kpiSincePivot": "depuis pivot : {v} pb",
  "chart.repricing.kpiRank": "Rang France (spread)",
  "chart.repricing.kpiRankSub": "au pivot : {r} / 10",
  "chart.repricing.panel1": "1) Niveau de spread : France vs pairs",
  "chart.repricing.lineFr": "France (OAT Bund)",
  "chart.repricing.linePeerAvg": "Moyenne pairs (hors FR/DE)",
  "chart.repricing.lineGap": "France moins moyenne pairs",
  "chart.repricing.panel2": "2) Repricing relatif depuis le pivot BCE (base 0 au 21/07/2022)",
  "chart.repricing.panel3":
    "3) Même lecture, depuis un an avant le pivot BCE (zone ombrée ≈ semaine du Conseil)",
  "chart.repricing.panel3Body":
    "Chaque ligne reste spread vs Bund moins sa valeur au 21/07/2022. Avant cette date, la série montre l’écart des spreads par rapport au niveau qu’ils auront au jour du pivot — toutes les courbes se rejoignent à zéro sur la ligne verticale au tournant de politique monétaire.",
  "chart.repricing.panel4": "4) Variation du rendement 10 ans depuis le pivot (base 0 au 21/07/2022), tous pays",
  "chart.repricing.pivotLineLabel": "Pivot BCE · 21 juil. 2022",
  "chart.repricing.bottomReadTitle": "Choc politique, pas seulement repricing monétaire",
  "chart.repricing.bottomReadBody":
    "Difficile d’affirmer une causalité nette avec un seul graphique, mais la rupture est frappante : le pivot BCE compte, certes, mais la dissolution et l’instabilité politique semblent être le vrai moment où la France bascule hors du groupe. À la dernière date de ce jeu de données, le taux français à 10 ans dépasse la moyenne simple des onze souverains affichés — configuration rare pour un emprunteur « cœur », cohérente avec une prime de risque politique plus qu’un simple mouvement de taux. Les panneaux 2–3 sont des spreads vs Bund recentrés sur le pivot ; le panneau 4 montre la variation des rendements bruts depuis ce même jour.",

  "chart.oneYear.tiny": "Variation annuelle · log signé",
  "chart.oneYear.title": "Hausse ou baisse du taux 10 ans sur 1 an",
  "chart.oneYear.subtitle":
    "Chaque point montre la variation du rendement 10 ans depuis environ un an avant, en points de base. L’échelle symlog garde les baisses négatives lisibles.",
  "chart.oneYear.noteTitle": "Chaque ligne = un pays · valeur = taux à la date moins taux un an avant",
  "chart.oneYear.noteBody":
    "Exemple : un point au 21 janvier 2020 mesure la hausse ou la baisse depuis environ le 21 janvier 2019.",
  "chart.oneYear.tooltipSuffix": " · variation sur 1 an",
  "chart.oneYear.highlightLabel": "Mettre en avant",
  "chart.oneYear.allLines": "Tous",
  "chart.oneYear.readTitle": "Un graphique un peu migraineux, mais un signal net au survol",
  "chart.oneYear.readBody":
    "Oui, le graphique est chargé au premier regard. Mais en survolant une date — surtout vers la droite de l’échantillon — on voit souvent les pays les plus stressés avec des variations négatives (taux qui baissent) et les pays « cœur » avec des variations positives (taux qui montent). C’est une tendance sur beaucoup de dates récentes, pas une règle à chaque jour ; le brush et l’infobulle servent à la vérifier sur les dates qui t’intéressent.",

  "chart.oneYear.hofTiny": "Hall of fame",
  "chart.oneYear.hofTitle": "Extrêmes de variation du taux 10 ans sur 1 an",
  "chart.oneYear.hofSubtitle":
    "Même définition que le graphique : rendement à la date D moins rendement au dernier jour de bourse au plus tard D moins un an calendaire, en points de base. Une hausse = emprunt plus cher qu’il y a un an ; une baisse = emprunt moins cher.",
  "chart.oneYear.hofMaxRise": "Plus forte hausse · tous pays & toutes dates",
  "chart.oneYear.hofMaxFall": "Plus forte baisse · tous pays & toutes dates",
  "chart.oneYear.hofBp": "pb",
  "chart.oneYear.hofAsOfEnd": "Au {date}",
  "chart.oneYear.hofVsOneYearAgo": "vs repère {date}",
  "chart.oneYear.hofPerCountry": "Records par pays",
  "chart.oneYear.hofPerCountryNote":
    "Toujours sur 1 an calendaire comme le graphique : rendement 10Y à D moins rendement au dernier jour de bourse au plus tard D − 1 an (pb). Lignes triées par plus forte hausse enregistrée (décroissant).",
  "chart.oneYear.hofColCountry": "Pays",
  "chart.oneYear.hofColBestRise": "Plus forte hausse",
  "chart.oneYear.hofColBestFall": "Plus forte baisse",
  "chart.oneYear.hofFootnote": "Série complète jusqu’au {date}.",

  "chart.franceRank.tiny": "Rangs souverains · taux 10 ans",
  "chart.franceRank.title": "Rang dans le classement des taux 10 ans",
  "chart.franceRank.subtitle":
    "Le rang est toujours calculé parmi les onze souverains de cet espace, selon le rendement à 10 ans à chaque date. Choisissez les pays à afficher : chaque courbe suit le rang de ce pays sur la même échelle 1–11 (plus haut sur le graphique = taux plus élevé vs tout le panel).",
  "chart.franceRank.countriesLabel": "Pays affichés",
  "chart.franceRank.selectAllCountries": "Tous",
  "chart.franceRank.cadenceLabel": "Échantillonnage",
  "chart.franceRank.cadenceDaily": "Journalier",
  "chart.franceRank.cadenceWeekly": "Hebdomadaire",
  "chart.franceRank.cadenceMonthly": "Mensuel",
  "chart.franceRank.cadenceQuarterly": "Trimestriel",
  "chart.franceRank.cadenceSemester": "Semestriel",
  "chart.franceRank.note":
    "En dehors du mode journalier, on conserve la dernière date de bourse de chaque fenêtre calendaire (semaine ISO, mois, trimestre ou semestre) pour garder une courbe lisible.",
  "chart.franceRank.yLabel": "Rang vs les 11 (rendement)",
  "chart.franceRank.lineName": "France · rang",
  "chart.franceRank.tooltipRank": "Rang {rank} / {n} (par rendement 10 ans)",
  "chart.franceRank.readBody":
    "C’est un ordre mécanique des niveaux de taux sur tout le panel affiché dans l’app, pas une notation de crédit. Ajoutez ou retirez des courbes pour comparer des trajectoires ; la référence de classement reste les onze pays. Les boutons d’échantillonnage permettent de passer d’une vue macro lissée au chemin journalier complet.",

  "lab.eyebrow": "Espace lab",
  "lab.title": "Ouvrir l’espace d’analyse avancée.",
  "lab.body":
    "Construisez vos propres vues d’analyse souveraine avec paniers de pays, échelles et transformations personnalisés.",
  "lab.cardTitle": "Espace Lab",
  "lab.cardBody": "Page dédiée à l’analyse personnalisée et aux comparaisons avancées.",
  "lab.enter": "Entrer en mode Espace Lab",

  "funStats.tiny": "Mouvements jour à jour",
  "funStats.title": "Chiffres sympa",
  "funStats.subtitle":
    "Les plus forts écarts d’une cotation de bourse à la suivante : rendement 10 ans et spread vs le benchmark choisi dans la barre du haut.",
  "funStats.method":
    "Chaque ligne compare deux séances consécutives dans ce jeu de données (dernier print journalier disponible). La « cotation précédente » est le jour de bourse précédent dans la série — pas forcément la veille calendaire. Quand plusieurs jours calendaires s’écoulent entre les deux dates, c’est en général le week-end ou des jours sans fixing quotidien ; la dernière colonne indique combien de jours calendaires se sont écoulés.",
  "funStats.methodScope":
    "Le type de choc s’appuie sur tout le panel pour les mêmes deux cotations. Choc global : environ les quatre cinquièmes des autres pays bougent dans le même sens avec une taille non négligeable (au moins ~22 % du |Δ| de cette ligne, plancher 1,2 pb). Choc régional : un sous-ensemble co-bouge (noms dans la cellule). Choc local : aucun autre pays ne franchit ce seuil. Les tableaux rendement et spread appliquent la même règle aux variations de taux et de spread.",
  "funStats.methodHorizon":
    "Fenêtre de comparaison : cotation à cotation enchaîne deux lignes consécutives de cette série journalière. ~1 semaine prend la dernière cotation disponible au plus tard à « date de fin − 7 jours calendaires » (environ une semaine dans le calendrier, pas une semaine de bourse figée). ~1 mois prend la dernière cotation au plus tard le même jour calendaire un mois avant (ex. 12 avr. vs 12 mars, avec les règles de longueur de mois), puis le jour de bourse le plus proche si ce jour n’a pas de fixing.",
  "funStats.moveContextNote":
    "Colonne macro : si la séance coïncide avec un jalon du site, vous voyez son titre et le libellé calendaire ; sinon un arrière‑plan rédigé (plages de dates euro obligations), entretenu hors ligne — pas une recherche web en direct ligne par ligne. Les dates en fin d’échantillon renvoient à une consigne générique (BCE / marchés).",
  "funStats.benchHint": "Le spread utilise le benchmark sélectionné ci-dessus (Bench) : {bench}.",
  "funStats.rankingNote":
    "Top {n} par pays, classés par plus grand écart absolu (pb). Le signe indique le sens du mouvement ce jour-là.",
  "funStats.topLabel": "Lignes par tableau",
  "funStats.horizonLabel": "Fenêtre",
  "funStats.horizonSession": "Cotation à cotation",
  "funStats.horizonWeek": "~1 semaine",
  "funStats.horizonMonth": "~1 mois",
  "funStats.colRank": "#",
  "funStats.colEndDate": "Date fin",
  "funStats.colMacroThatDay": "Contexte macro",
  "funStats.colContextBackdrop": "Arrière-plan",
  "funStats.colDelta": "Δ pb",
  "funStats.colPrevPrint": "Cotation précédente",
  "funStats.colCalendar": "Écart calendaire",
  "funStats.colShock": "Choc",
  "funStats.scopeGlobal": "Choc global",
  "funStats.scopeRegional": "Choc régional",
  "funStats.scopeLocal": "Choc local",
  "funStats.scopeTooltipGlobal":
    "La quasi-totalité du panel bouge dans le même sens avec une ampleur comparable sur cette séance.",
  "funStats.scopeTooltipRegional": "Co-mouvement même sens sur cette séance : {list}.",
  "funStats.scopeTooltipLocal":
    "Peu ou pas d’autres pays ne montrent un mouvement de même sens et d’ampleur comparable sur cette séance.",
  "funStats.gapConsecutive": "Séance de bourse suivante (1 jour calendaire).",
  "funStats.gapMulti":
    "{n} jours calendaires depuis la cotation précédente (ex. week-end ou suite de jours sans fixing — pas de donnée quotidienne ces jours-là dans cette série).",
  "funStats.yieldSection": "Rendement 10 ans — plus forts mouvements jour à jour",
  "funStats.spreadSection": "Spread vs {bench} — plus forts mouvements jour à jour",
  "funStats.spreadNA": "Le spread vs le benchmark sélectionné est toujours nul pour ce pays.",

  "labPage.title": "Espace d’analyse",
  "labPage.subtitle":
    "Choisissez des pays, une fenêtre temporelle, puis la transformation : spreads, variations de taux, z scores, échelles.",
  "labPage.back": "Espace principal",
  "labPage.countries": "Pays",
  "labPage.timeRange": "Période",
  "labPage.quickRange": "Raccourcis",
  "labPage.range5y": "5 ans",
  "labPage.range10y": "10 ans",
  "labPage.rangeFull": "Historique complet",
  "labPage.series": "Série",
  "labPage.modeYield": "Rendement 10 ans",
  "labPage.modeSpread": "Spread vs benchmark",
  "labPage.modeChange": "Variation du taux vs 1ʳᵉ date",
  "labPage.modeZscore": "Z score (fenêtre affichée)",
  "labPage.modeChangeHelp":
    "Chaque courbe mesure l’écart de rendement par rapport au premier jour ouvré de la plage, en points de base (0,01 %).",
  "labPage.benchmark": "Benchmark",
  "labPage.benchmarkHelp": "Utilisé uniquement en mode spread.",
  "labPage.scale": "Échelle verticale",
  "labPage.scaleLinear": "Linéaire",
  "labPage.scaleLog": "Log₁₀ (positifs seulement)",
  "labPage.scaleSignedLog": "Log signé",
  "labPage.scaleIndex": "Indice (100 = 1ʳᵉ date)",
  "labPage.scaleHint":
    "Le log masque les valeurs non positives. Le log signé garde le signe. L’indice rebase le niveau (taux ou spread) à 100 au début de la fenêtre.",
  "labPage.presetCore": "Cœur",
  "labPage.presetPeriphery": "Périphérie",
  "labPage.presetAll": "Tous",
  "labPage.selectedCount": "{n} sélection",
  "labPage.chartEmpty": "Aucune donnée pour cette plage ou cette sélection.",
  "labPage.chartMeta":
    "{points} jours affichés · Glissez le brush pour zoomer · L’axe Y suit la fenêtre visible",
  "labPage.tooltipYield": "{v} %",
  "labPage.tooltipSpread": "{v} pb",
  "labPage.tooltipZ": "{v} σ",
  "labPage.tooltipIndex": "{v}",
  "labPage.dateStart": "Début",
  "labPage.dateEnd": "Fin",
  "labPage.pickDay": "Jour",
  "labPage.pickMonth": "Mois",
  "labPage.pickYear": "Année",
  "labPage.periodCompact": "Jour, mois et année pour chaque borne.",
  "labPage.dataBounds": "Données dispo · {from} → {to}",

  "why.eyebrow": "Pourquoi ce site",
  "why.hero": "Un graphique de taux n’est pas une image. C’est une mémoire de marché.",
  "why.intro":
    "Un graphique statique dit où sont les taux. Une timeline interactive montre quelque chose de plus intéressant : quand le marché change d’avis, qui bouge en premier, qui suit, et quelle histoire n’apparaît que quand tous les pays sont mis sur la même horloge.",
  "why.r1.label": "L’intuition",
  "why.r1.title": "Le classement raconte déjà une histoire.",
  "why.r1.body":
    "Un niveau de taux est utile, mais l’ordre des pays l’est souvent davantage. Quand le classement change, le marché est en train de réécrire sa lecture du risque.",
  "why.r2.label": "Le problème",
  "why.r2.title": "Les spreads ont besoin de mouvement.",
  "why.r2.body":
    "Le risque souverain en zone euro est relatif par nature : même monnaie, même banque centrale, mais réalités fiscales et politiques différentes. Un spread devient vraiment lisible quand on le voit s’ouvrir, se refermer, ou contaminer les voisins.",
  "why.r3.label": "Le pari",
  "why.r3.title": "L’interaction vaut mieux qu’une longue explication.",
  "why.r3.body":
    "Plutôt que de demander au lecteur de croire une phrase, ce format lui permet de la tester : changer la date, changer le benchmark, survoler les courbes, et voir si l’idée tient face aux données.",
  "why.thesisTiny": "La thèse du format",
  "why.thesisLead":
    "Le but n’est pas de décorer un argument macro. C’est de le rendre inspectable.",
  "why.thesisBody":
    "Ce format marche parce que les vraies questions ne sont pas des questions de niveau à une date fixe. Ce sont des questions de séquence : quand la France décroche-t-elle, quand le risque périphérique se compresse-t-il, quand le régime BCE compte-t-il vraiment, et quand le risque politique redevient-il pricé ? Une page interactive est le bon support parce que la réponse se voit mieux qu’elle ne se résume.",

  "meth.about": "À propos des données",
  "meth.title": "Méthodologie",
  "meth.what.title": "Qu’est-ce qu’un rendement souverain à 10 ans ?",
  "meth.what.body":
    "Le rendement à 10 ans est le rendement annualisé qu’un investisseur obtiendrait en détenant l’obligation d’État à 10 ans du pays jusqu’à l’échéance aux prix actuels. C’est l’indicateur le plus suivi du coût d’emprunt à long terme et un levier des politiques macro et du financement.",
  "meth.spread.title": "Qu’est-ce qu’un spread ?",
  "meth.spread.body":
    "Un spread est l’écart de rendement entre un pays et un benchmark choisi, en points de base (1 pb = 0,01 %). Il approxime la prime de risque supplémentaire exigée pour détenir la dette de ce pays plutôt que le benchmark.",
  "meth.bench.title": "Pourquoi l’Allemagne comme benchmark ?",
  "meth.bench.body":
    "Le Bund allemand sert souvent de référence quasi sans risque dans la zone euro : liquidité profonde, notation AAA, flux refuge en période de stress. Les spreads vs Bund mesurent le risque souverain intra zone. Vous pouvez changer de benchmark dans la barre du haut.",
  "meth.rank.title": "Classement par rendement vs par spread",
  "meth.rank.body":
    "Le classement par rendement ordonne par coût d’emprunt absolu — utile pour comparer des régimes. Le classement par spread ordonne par risque relatif au benchmark — utile pour isoler le stress idiosyncratique des mouvements communs des taux.",
  "meth.data.title": "Données et avertissement",
  "meth.data.body":
    "Cette version s’appuie sur un jeu de données Trading Economics (CSV, instantanés différés) des rendements souverains à 10 ans, mappé sur les 11 pays affichés. Le schéma utilise les champs date, country_code, country_name et yield_10y, avec des contrôles de cohérence entre symbole et pays. À visée analytique et pédagogique uniquement — pas un conseil en investissement.",

  "drawer.detail": "Fiche pays",
  "drawer.sub": "Souverain 10 ans · {code}",
  "drawer.asOf": "Au {date}",
  "drawer.yield10": "Rendement 10 ans",
  "drawer.spreadVs": "Spread vs {b}",
  "drawer.bpsSub": "points de base",
  "drawer.range15": "Fourchette 15 ans",
  "drawer.rangeSub": "depuis 2010",
  "drawer.yieldVsBench": "Rendement vs benchmark",
  "drawer.benchmark": "Benchmark",
  "drawer.spreadTime": "Spread dans le temps (pb)",
  "drawer.spreadLabel": "Spread",
  "drawer.events": "Événements liés au pays",
  "drawer.footer":
    "Le repère actif suit la date de la timeline principale · Dernière donnée : {last}",

  "notfound.title": "Page introuvable",
  "notfound.home": "Retour à l’accueil",

  "aprilLeague.tiny": "15 avril · tableau de saison",
  "aprilLeague.title": "Classement de « fin de saison »",
  "aprilLeague.subtitle":
    "Chaque année, au dernier jour de bourse au plus tard le 15 avril, les onze souverains sont triés par rendement à 10 ans : le coût d’emprunt le plus élevé mène le tableau, comme un classement sportif final. Spread vs Allemagne (points de base), avec sur un an entre parenthèses à côté du rang et du spread.",
  "aprilLeague.season": "Saison {year}",
  "aprilLeague.pickYear": "Saison",
  "aprilLeague.colRank": "Rang",
  "aprilLeague.colCountry": "Pays",
  "aprilLeague.colSpread": "vs Bund (pb)",
  "aprilLeague.colYield": "Rend. 10 ans",
  "aprilLeague.asOf": "Observation · {date}",
  "aprilLeague.rankHelp":
    "Rang 1 = rendement 10 ans le plus élevé du panel · Parenthèses : évolution vs le snapshot du 15 avril précédent",
  "aprilLeague.readTitle": "Une date fixe, des saisons comparables",
  "aprilLeague.readBody":
    "Le même repère calendaire chaque année permet de comparer équitablement : même règle de classement, même définition du spread (vs Bund 10 ans), et les écarts entre parenthèses résument qui monte ou descend au classement et comment la prime vs l’Allemagne a bougé en douze mois.",
  "aprilLeague.bp": "pb",
  "aprilLeague.empty": "Aucun instantané d’avril disponible pour ce jeu de données.",

  "avg.short": "Moy",
};

export type MessageKey = keyof typeof enMessages;

export const messages: Record<AppLocale, Record<MessageKey, string>> = {
  en: enMessages,
  fr: frMessages,
};

export function translate(locale: AppLocale, key: MessageKey, vars?: Record<string, string | number>): string {
  let s = messages[locale][key] ?? messages.en[key] ?? String(key);
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      s = s.replaceAll(`{${k}}`, String(v));
    }
  }
  return s;
}
