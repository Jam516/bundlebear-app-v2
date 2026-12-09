# PLAN v0: BundleBear charts and tables redesign

Kofi's brief: make the charts and tables on BundleBear cleaner, more aesthetically pleasing, load more smoothly, and fit well on desktop and mobile.

## Story

BundleBear is the reference dashboard for smart-account adoption (ERC-4337, EIP-7702, quantum-safe wallets). Its numbers are right but its charts look like defaults: 18 near-duplicate Recharts components, saturated brand colours picked per entity, wrapping legends of 12+ swatches, uppercase `DD-MMM-YY` ticks at 10 px, and tables whose sort buttons push the page sideways on a phone.

## Audit (measured on www.bundlebear.com, 2026-12-09)

Look
- 18 chart components (`components/*-chart*.tsx`), each with its own tooltip, number formatter and colours. ~90 charts across the app use them.
- Colours: hand-picked hex per entity in `bar-config.tsx` (12 chains, 16 bundlers, 17 factories), plus a hash-to-colour fallback that can generate any hue. Neighbouring colours collide (alchemy #118AB2 / coinbase #0052FF / arbitrum #3454D1); `linea` #fff069 is invisible on white.
- `barCategoryGap={0}`: bars touch, so the weekly bars read as a jagged area.
- Legends wrap to 3 rows under 12-series charts; tooltips are unstyled white boxes prefixed "Date:", listing every series including zeros, unsorted.
- Axis ticks 10 px, grey #888 (3.5:1), uppercase dates.
- The current (partial) week is drawn like a full week, so every chart ends in a false cliff (e.g. 57k Worldchain accounts in the week of 7 Dec vs 229k the week before).

Loading
- `/erc4337-overview/all` HTML is 637 KB; `/erc4337-overview/all/day` is 3.8 MB and took 3.1 s to serve; `/eip7702-overview/all` is 1.0 MB. The API returns long-format rows (`{CHAIN, DATE, NUM_ACCOUNTS, TIMEFRAME}` per point) and the page passes them straight to client components, sometimes twice (count and share charts get the same array).
- Charts are client-only (Recharts + `ResponsiveContainer`), so each card paints empty, then measures, then draws: a visible pop-in on every chart.
- `moment` ships to the client for date formatting.
- The loading skeleton is `hidden md:flex`: on mobile, navigation shows a blank page. Its blocks don't match the real layout (2 skeleton charts vs 8 real ones), so the page jumps when data arrives.

Fit
- At 1024 px the overview page is 1252 px wide (horizontal scroll). On a 375 px phone the bundlers page lays out at 700 px and the browser zooms out; the leaderboard table is cut off.
- Charts are a fixed 350 px tall at every width; on mobile the legend eats a third of it.

## Proposal

1. One chart system: `<TimeSeriesChart kind="bar|line|area" stack="none|stack|share">` + `<ChartCard>` replacing the 18 components; one formatter module; one tooltip.
2. A validated 8-slot categorical palette (CVD-checked), with fixed entity-to-slot maps; series beyond the top 7 fold into "Other" (still itemised in the tooltip).
3. Cleaner marks: 1–2 px gaps between bars, recessive grid, 12 px tabular ticks, sentence-case dates (`Dec '25`), partial last period hatched and labelled.
4. Tables: one `<LeaderboardTable>`: right-aligned tabular numbers, sticky first column, header sort affordance that doesn't change column width, share bars inline, horizontal scroll inside the card only.
5. Smooth loading: pivot the API rows to columnar arrays on the server and send each chart only what it draws; skeletons that match the final layout on every screen size; no `moment`.
6. Responsive: fluid grid with `min-width: 0` on cards, chart height by aspect ratio, legend as a single scrollable row on mobile.

## Format

Same pages, same URLs, same data. No new pages.
