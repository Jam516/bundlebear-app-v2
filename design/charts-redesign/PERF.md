# PERF: before and after (2026-12-09)

Same machine, same generated fixture data for both builds (`dev-api/server.mjs`), `next build && next start`, Lighthouse 12 mobile profile (simulated throttling). "Before" is `main` at 001fd73; "after" is this branch.

| Route | Lighthouse perf | Total blocking time | LCP | CLS | HTML (decoded) |
| --- | --- | --- | --- | --- | --- |
| /erc4337-overview/all | 62 → 93 | 9,738 ms → 92 ms | 2.9 s → 3.1 s | 0 → 0 | 492 KB → 229 KB |
| /erc4337-overview/all/day | 46 → 85 | 43,506 ms → 170 ms | 4.0 s → 3.9 s | 0 → 0 | 2,943 KB → 591 KB |
| /erc4337-bundlers/all | 59 → 92 | 9,264 ms → 142 ms | 3.5 s → 3.2 s | 0 → 0 | – → 249 KB |
| /erc4337-paymasters/all | 58 → 91 | 12,498 ms → 172 ms | 3.4 s → 3.2 s | 0 → 0 | – → 243 KB |
| /eip7702-overview/all | 56 → 90 | 9,807 ms → 102 ms | 3.8 s → 3.5 s | 0 → 0 | – → 452 KB |

First Load JS per dashboard (next build): 235–285 kB → 116–132 kB. `recharts` and `moment` removed.

On production data (measured on www.bundlebear.com before the change): /erc4337-overview/all 637 KB, /all/day 3.8 MB, /eip7702-overview/all 1.0 MB of HTML. After-numbers on real data need a preview deploy (not yet pushed, Kofi's call).

Not changed by this work and still limiting LCP: the 308 KB `allium-logo.png` in the footer and the web-font load for the page title. Lighthouse a11y flags that remain are pre-existing (Radix chain tabs `aria-controls`, footer `<li>` outside a list).

Horizontal overflow: none at 390 px and 1440 px on all 10 routes screenshotted (document scrollWidth = viewport).
