# AIM: BundleBear charts and tables redesign

**Outcome:** BundleBear charts get reused as-is in posts, reports and decks because each one explains itself and looks finished, and phone readers see charts, not a blank loader and a zoomed-out page.
**Durable leftover:** one server-rendered chart kit (`TimeSeriesChart`, `ChartCard`, `LeaderboardTable`, a validated palette and formatters) that every current page and every future BundleBear dashboard or research post uses.

## Changes to the plan
| Change | Lever | Why a top practitioner would do this | Effort |
| --- | --- | --- | --- |
| Restyle Recharts → render charts as server SVG with a small hover island | depth | "Loads smoother" is a rendering problem, not a styling one: client-only charts paint empty, measure, then draw. Performance engineers remove the work from the client rather than animate it. | L |
| Pivot long-format API rows to columnar arrays server-side; dedupe shared arrays | depth | The daily overview is 3.8 MB of HTML because every point repeats its keys and some arrays are sent twice. Shape data for the view, at the server. | M |
| Stacked areas for daily series, bars for weekly/monthly | depth | 700+ sub-pixel bars are noise; graphics desks switch to area/line when marks are narrower than a few px. | S |
| Mark the partial current period | depth | Every chart currently ends in a false collapse (Worldchain: 57k in the partial week vs 229k the week before). Standard in analytics products; omitting it misleads. | S |
| Validate the palette for colour-blindness and fix entity→colour maps | depth | Today's hues are picked per brand, several neighbours are indistinguishable for CVD readers, `linea` is near-invisible on white. Colour is computable, so compute it. | S |
| Top 7 + Other with full tooltip | depth | Beyond ~8 hues no palette stays distinguishable; information designers fold the tail rather than invent hues. | S |
| Subtitle (measure, unit, period), headline latest value + change, source credit on each card | altitude | Reused screenshots are BundleBear's distribution; a chart that loses its context when cropped is a chart that gets misquoted. | S |
| Numeric targets (bytes, CLS, Lighthouse, no h-scroll 320–1920) measured before/after | depth | "Smoother" and "fits well" become checkable, and the checks are run by CI/an independent agent, not by the builder. | S |
| Data-equality check on the rendered output | depth | A redesign that silently changes a number is worse than no redesign. | S |
| Pie → ranked bar | depth | Part-to-whole across 10 slices reads better as sorted bars. | S |

## Considered and rejected
- Swap Recharts for another client chart library (visx, ECharts, Chart.js): still client-rendered, still pops in; ECharts is far heavier.
- Canvas rendering for daily charts: fast but not in the HTML, not crisp in screenshots without extra work, not accessible.
- Dark mode: no toggle or usage on the site today; would double the palette validation work. Deeper, not bigger.
- CSV download per chart: high value for reuse but new feature; listed as follow-up.
- Changing the default time window (e.g. last 12 months): changes what the dashboard says; Kofi's call, not a design fix.

## Unverified
- Lighthouse mobile baseline for `/erc4337-overview/all`: measure on the current build before building; the ≥ 90 target may need revising after the first try (report what was tried).
- Exact gzipped bundle saving from removing `recharts` + `moment`: measure with `next build` output before and after.
- Whether `/erc4337-overview/all/day` can reach ≤ 600 KB decoded with daily stacked areas for 6 charts; first estimate from the data shape (≈ 900 days × ≤ 8 series) says yes.
