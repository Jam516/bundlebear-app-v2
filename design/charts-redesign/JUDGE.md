---
verdict: PASS
mode: rerun
base: 553c7e4 (full judge, FAIL) -> 98050f4 (re-run 1, FAIL) -> re-run 2 (PASS)
date: 2026-12-09
---

# JUDGE: BundleBear charts and tables redesign

The reviewers were independent: data-viz-designer and editor in review mode, plus a numbers checker with its own RSC reader. None of them saw PLAN, AIM, CREW or PERF. Performance was measured with Lighthouse (mobile, simulated throttling) on the production build against the dev fixture API.

| Check | Result | Details |
| --- | --- | --- |
| AIM.md present | PASS | |
| CREW.md present | PASS | |
| Numbers | PASS | 321 checks across 12 page and period combinations plus tables. Stacked totals match the API sums, Other matches its members, headlines match the latest full period against the one before, partial flags are correct, and table values, cents and order are correct. |
| Design | PASS | 0 must-fix (re-run 2). Chain stack neighbours are ≥ 13.6 OKLab ΔE apart under protan and deutan, with hairline separators. Colour follows the entity on every page. |
| Copy | PASS | 0 must-fix (re-run 2). |
| Performance / a11y | PASS (marginal on daily) | Lighthouse perf: weekly overview 93–97, bundlers 93–94, paymasters 94–96, 7702 94–96. The daily overview scored 89–93 across 8 runs, median 90.5, against a target of 90: borderline. a11y 92 everywhere. CLS 0. HTML is 199 KB weekly (target 250) and 524 KB daily (target 600). No horizontal scroll at 375 or 1440 px on 15 routes. No text under 12 px. |

## Previous must-fixes

All fixed:
- the wrong subtitle;
- table ranks and captions;
- the factories series;
- the "Other" line on count charts;
- colour per entity;
- CVD in chain stacks;
- the research palette;
- stat tile scope;
- double-count caveats;
- the quantum card;
- tooltip cents;
- the research pie headline;
- percent ticks;
- daily-page weight (footer logos made lazy and shrunk: the Allium PNG went from 315 KB to 13 KB).

## Cannot verify

- **Factories.** The live API returns 401 for `/account_deployer`, so the factories page could only be checked on the fixture. Active accounts by factory are kept non-additive (no headline) until the API shows whether all-chain counts are deduplicated.
- **Stat tiles.** These were verified against the live API on 2026-12-09 rather than by the reviewers. Tiles are per selected chain, and the all-chain account and live-account totals are deduplicated.

## Should-fix (not blocking)

- Factory and authorized-contract tables show raw keys and full 0x addresses; use `labelFor` and shorten the addresses.
- Bundlers' Active Accounts has 8 lines, one of which dominates. A ranked bar of the latest week would read better.
- The authorized contracts table has no caption.
- The 7702 scope line wraps to 4 lines at 375 px.
- Type colours reuse chain hues on the same page (7702 overview).
