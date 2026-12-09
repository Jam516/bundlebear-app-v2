# CREW: BundleBear charts and tables redesign

Run 2026-12-09 on branch `claude/project-thread-wx53gj` (preview https://bundlebear-app-v2-h1vqr2jde-burnt-oak.vercel.app). Specialists worked on the dev fixture (real segment names, generated values). The main findings were then checked on the preview against the live API.

## Crew

- **investigative-journalist**: checks whether a screenshot of a chart, quoted out of context, would survive someone hostile reading it, and finds the entity that would dispute the numbers.
- **data-viz-designer**: does a graphics-desk review of the chart form, legends, tooltips and tables from screenshots at 1440 and 390 px, and simulates colour-blind vision.
- **forensic-accountant**: reconciled the totals, shares, headlines and tables of 63 charts and 7 tables against the API, and probed edge cases such as gaps, negative values and empty whitelists.
- **performance engineer** (the fourth, unexpected field): checked bytes, RSC payload, hydration, interaction latency and Lighthouse against the PLAN targets, and rebuilt a copy with fixes to measure them.

## Live check (preview, real API)

| Route | HTML | Target |
|---|---|---|
| /erc4337-overview/all | 224 KB | ≤ 250 KB |
| /erc4337-overview/all/day | 577 KB | ≤ 600 KB |
| /eip7702-overview/all | 430 KB | none set (was 1.0 MB) |
| /erc4337-bundlers/all | 225 KB | none set |
| /erc4337-paymasters/all | 235 KB | none set |

Both targets are met, but daily is within 4% of its limit. The bundlers leaderboard shows TokenPocket at #8 (3.24M UserOps), Send at #10 and defi.app at #15, and none of them appear in any bundler chart.

## Headline risks

1. **Totals that leave out named entities.** The config whitelists (inherited from the old build) drop TokenPocket, Send, defi.app and safe, plus "No paymaster", which is about 21% of UserOps. Before the redesign this was hidden. Now a headline prints a total and a "% share" chart, and both are off with no note saying so.
2. **Headlines that add up things that can't be added.** Active accounts summed across chains and users summed across apps count the same wallet twice. Real data on the 7702 2025 year-in-review shows 1.6M against the true 1.5M, a 10% overcount, which contradicts the post's own text.
3. **Signed revenue charts.** Daily revenue switches to area marks, which hide 24% of the gross (the negatives). The partial-period hatch runs down to the axis minimum. The headline quotes a net figure that the chart never draws.

## Ranked changes

| # | Change | From | Impact | Effort |
|---|---|---|---|---|
| 1 | Honest totals: fold unlisted segments into "Other" (no silent drops); exclude "No paymaster" by name with the subtitle "UserOps that used a paymaster"; show the headline and tooltip Total only on additive measures; no headlines on research posts; an empty whitelist renders "no data", not 0 | journalist H1, H2, H4; forensic 1, 3 | High | S |
| 2 | Signed charts: keep bars when there are negatives; hatch only the drawn extent; net tick plus a "Net" legend entry; subtitle "Net on-chain revenue: fees minus gas" | forensic 2; designer M1, M2; journalist H5 | High | M |
| 3 | Labels that stand alone: "+5.7% vs previous week"; date range "30 Nov – 6 Dec 2026"; 3 significant figures; "All chains" scope in titles; "BNB Chain" not "Bsc"; percent subtitles say "% of what"; a leaderboard caption naming the window (all time) and the scope; "Unknown" not ranked and shown in grey; tables keep cents; "1000k" becomes "1M"; percent ticks with enough decimals | journalist H3; designer T1, T4; forensic 4, 5, 7 | High | S |
| 4 | Legend and tooltip that fit: the legend wraps (no hidden series) in stack order; "Other" last in the tooltip; the tooltip is capped at 390 px; Unichain gets its own colour; a scroll shadow on wide tables | designer L1, L2, M3, M4, T3 | Medium | S |
| 5 | Speed headroom: relative SVG path commands; shared arrays sent once; faster tooltip number formatting; compositor-only hover; a pending state when switching period or chain; drop the loading skeletons that never show | perf A, B, C, D, F, G | Medium | S |
| 6 | Chart form: share charts with more than 60 periods drawn as 100% areas; single-series rates drawn as lines; Live Smart Accounts drawn as a stacked area; daily series on the weekly tab labelled "Daily" | designer F1, F2, F3, M5 | Medium | S |
| 7 | Data freshness: "Data to {date}" plus a deep link in the credit line; partial-period detection from the API's latest date, not the server clock | journalist; forensic | Medium | M (needs `data_through` from the API) |

Out of scope, noted: footer logos (315 KB Allium PNG, perf E); `/eip7702-x-erc4337/all/week` 404 (folder `[slug...]`, already broken before); `/account_deployer` returns 401 from the live API.

## Conflicts

- **Whitelists: fold or drop.** The journalist and the forensic accountant both say fold, since totals should match the API. Keeping the old lists makes the charts match the old site visually. Recommended: fold, because the redesign now prints totals.
- **Lazy hydration (PLAN §5):** the perf engineer built it and it made the main thread slower (335–524 ms tasks). Cut it from the plan.
- **Revenue form:** the designer proposed a net tick on bars, and the forensic accountant proposed keeping bars when values are negative. They are compatible; do both.
