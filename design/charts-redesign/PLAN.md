# PLAN: BundleBear charts and tables redesign (after /aim)

Kofi's brief: make the charts and tables on BundleBear cleaner, more aesthetically pleasing, load more smoothly, and fit well on desktop and mobile. The original plan is in `PLAN.v0.md`; the audit there still stands.

## Outcome

When an account-abstraction team, analyst or journalist screenshots a BundleBear chart into a post, report or deck, the image explains itself (what, unit, period, source) and looks like it came from a graphics desk; and anyone opening BundleBear on a phone gets the chart, not a blank page and a zoomed-out table.

Why this matters: BundleBear's reach is through its charts being reused. Every reused chart today carries a wrapping 12-swatch legend, a false cliff in the last bar, and no attribution.

## What changes (scope: every chart and table on the dashboards and research pages)

### 1. One chart system, rendered on the server
- Replace the 18 Recharts components with one `TimeSeriesChart` (marks: bar, line, area; stacking: none, stack, share) and one `ChartCard`, rendered as SVG on the server. The chart is in the HTML: no empty card, no measure-then-draw pop-in, visible before any JS loads.
- A small client island (`ChartHover`) adds the crosshair and tooltip, reading a compact columnar copy of the data. Nothing else on the chart needs JS.
- Responsive by construction: the SVG uses a `viewBox` and scales to its card; text stays at real pixel sizes via CSS; height comes from an aspect ratio (wider on desktop, taller on mobile).
- Remove `recharts` and `moment` from the client bundle. (`recharts` stays only if a pie or scatter has no replacement; there is one pie, `SimplePieChart`, which becomes a ranked bar.)

### 2. Marks that read like a graphics desk
- Dense daily series (300+ points) draw as stacked areas, not sub-pixel bars; weekly and monthly keep bars with a 1 px gap.
- The incomplete current period is hatched and labelled "Partial week" / "Partial month" / "Today so far", so the last bar no longer reads as a collapse.
- Recessive grid (3 horizontal rules), 12 px tabular ticks at 4.8:1 contrast, dates as `Dec 2025` / `8 Dec`, short numbers (`1.2M`, `$45k`).
- Each card states measure, unit and period in a subtitle, carries the latest value and its change on the previous full period as a headline number, and a small "bundlebear.com" credit so screenshots carry attribution.
- Charts with 1 series: no legend. 2–8 series: a one-row legend, sorted by latest value, scrollable sideways on mobile. More than 8: the top 7 entities plus "Other"; the tooltip still itemises every entity.

### 3. Colour that is checked, not picked
- An 8-slot categorical palette validated for colour-blind separation on white (adjacent-pair CVD ΔE ≥ 8, normal-vision ΔE ≥ 15), run through the validator script, not eyeballed.
- Colour follows the entity: fixed maps (Worldchain is always the same slot, Alchemy is always the same slot) so a filter or chain switch never repaints survivors. "Other" and "Unknown" are grey.
- One accent for single-series charts.

### 4. Tables
- One `LeaderboardTable` for every table: right-aligned tabular numbers, sticky first column, the sort control as an icon that doesn't change column width, an inline share bar on the main metric, negative values in plain ink with a minus sign (no red/green for direction).
- Scrolls sideways inside its card on small screens; the page never does.
- Name and address columns truncate with the full value on hover / long-press and a copy button for addresses.

### 5. Loading
- Pivot the API's long-format rows to columnar arrays on the server, send each chart only what it draws, and share one array between a count chart and its share chart.
- Skeletons that are the real layout: the same cards with titles and fixed aspect ratios, on every screen size (today's loader is desktop-only and shows 2 of 8 charts).
- Below-the-fold hover islands load on idle.

### 6. Layout
- Fix the horizontal overflow (cards are `min-width: 0`; grid collapses to one column under 768 px). No horizontal scroll at any width from 320 px to 1920 px.
- Stat cards: 2×2 on mobile, 4 across on desktop, compact numbers with the exact value on hover.

## Targets (the bar for "done", measured before and after on the same routes)

| Measure | Today | Target |
| --- | --- | --- |
| `/erc4337-overview/all/day` HTML (decoded) | 3.8 MB | ≤ 600 KB |
| `/erc4337-overview/all` HTML (decoded) | 637 KB | ≤ 250 KB |
| Cumulative Layout Shift, overview pages, mobile | not measured (visible pop-in) | 0.00 |
| Charts visible with JavaScript disabled | no | yes |
| Horizontal scroll, 320–1920 px | at 375 and 1024 px | none |
| Lighthouse mobile Performance, `/erc4337-overview/all` | measure first | ≥ 90 |
| Chart JS shipped (gzipped) | Recharts + moment | ≤ 15 KB |
| Text in charts and tables at 375 px | 10 px ticks | ≥ 12 px |

The unreasonable one: the daily overview page served at a sixth of its size with every chart drawn before JavaScript runs.

## Claims to verify
No new data claims: the redesign shows the same API data. What must be verified is that the redesign doesn't change any number:
- Every chart's latest full-period value and its series total match the API response for that route (checked on a sample of routes by an agent that compares the rendered SVG/tooltip data with the raw API JSON).
- Share charts sum to 100% per period.
- Tables show the same rows, values and order as the API.

## Independent checks
- Before/after Lighthouse (mobile, throttled) and HTML byte counts on 6 routes, recorded in `PERF.md`.
- Screenshots at 375 px and 1440 px of every dashboard, reviewed by a designer agent that has not seen this plan.
- A data-equality check (above) by an agent that has not seen the chart code.

## Cut for budget
- No new charts, metrics or pages. No dark mode (the site has none in use).
- CSV download and "copy chart as image" are noted as follow-ups, not built.
