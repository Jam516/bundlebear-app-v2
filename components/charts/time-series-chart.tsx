// One chart for every time series on BundleBear. This server part shapes the
// data, writes the subtitle, headline, legend and credit; ChartPlot draws the
// marks (server-side rendered, so the chart is in the HTML before any JS) and
// adds the hover layer.

import { cache } from "react";
import { ChartPlot } from "./chart-plot";
import { formatPeriodSpan, formatValueShort, parseDay, type ValueFormat } from "@/lib/charts/format";
import { labelFor, resolveColors, isGreyKey, ACCENT, type ColorRegistry } from "@/lib/charts/palette";

// One colour per entity across every chart on a page.
const pageColors = cache((): ColorRegistry => ({ byKey: new Map(), owner: new Map() }));
import { periodEnd, type Series } from "@/lib/charts/series";

export type Mark = "bar" | "line" | "area";
export type Stack = "none" | "stack" | "share";

export type TimeSeriesChartProps = {
    series: Series;
    mark?: Mark;
    stack?: Stack;
    format?: ValueFormat;
    colors?: Record<string, string>;
    /** Fixed y domain, e.g. [0, 100]. */
    domain?: [number, number];
    /** What the chart measures; defaults to "By chain", "Share of total, by bundler"… */
    subtitle?: string;
    /** Segment noun for the default subtitle, e.g. "chain". */
    segmentNoun?: string;
    /** Show the latest full period and its change above the chart. */
    headline?: boolean;
    /** Segments add up (UserOps, txns, USD). Distinct counts (accounts, users)
     *  don't, so a stacked chart of them gets no headline or tooltip Total. */
    additive?: boolean;
    /** Plot heights are fixed per breakpoint so loading never shifts. */
    size?: "md" | "lg";
};

export function TimeSeriesChart({
    series,
    mark = "bar",
    stack = "stack",
    format = "number",
    colors,
    domain,
    subtitle,
    segmentNoun,
    headline,
    additive = true,
    size = "md",
}: TimeSeriesChartProps) {
    const { dates, keys, values, period, partial } = series;
    const n = dates.length;
    const multi = keys.length > 1 || (keys.length === 1 && keys[0] !== "__value");
    const cmap = multi ? resolveColors(keys, colors, pageColors()) : { [keys[0]]: (colors && Object.values(colors)[0]) || ACCENT };
    const labels = keys.map(k => (k === "__value" ? "Value" : labelFor(k)));
    const share = stack === "share";
    const stacked = stack !== "none" && multi;
    const signed = values.some(col => col.some(v => (v ?? 0) < 0));
    // A single-series rate is a line; dense share charts read as 100% areas;
    // dense volumes read as areas (sub-pixel bars are noise) unless they have
    // negative values, which an area can't show.
    const rate = format === "percent" && !multi && !share;
    const effMark: Mark =
        rate && n > 52 ? "line"
            : mark === "bar" && share && n > 60 ? "area"
                : mark === "bar" && n > 180 && !signed ? "area"
                    : mark;
    const net = stacked && !share && signed && additive;
    const sub0 = subtitle ?? autoSubtitle({ share, format, segmentNoun, multi, net });
    // Stacked distinct counts: the bar height is a sum, not a count of unique wallets.
    const sub = stacked && !share && !additive && !/counts twice/.test(sub0)
        ? `${sub0} (a wallet in two ${segmentNoun ? plural(segmentNoun) : "groups"} counts twice)`
        : sub0;

    if (n === 0) {
        return (
            <figure className="bb-chart">
                <p className="bb-sub">{sub}</p>
                <div className={`bb-plot bb-plot-${size} bb-empty`}>No data for this selection yet.</div>
            </figure>
        );
    }

    // Headline: the latest full period and its change on the one before.
    let head: { value: string; change: string | null; when: string } | null = null;
    if (headline ?? (!share && format !== "percent" && (!multi || (stacked && additive)))) {
        const i = partial ? n - 2 : n - 1;
        if (i >= 0) {
            const tot = (j: number) => values.reduce<number>((a, col) => a + (col[j] ?? 0), 0);
            const v = tot(i);
            // Compare with the period just before only; a gap in the data is not a change.
            const adjacent = i > 0 && periodEnd(dates[i - 1], period) === parseDay(dates[i]).getTime();
            const prev = adjacent ? tot(i - 1) : null;
            // A % change only means something when both periods are positive.
            const ch = prev !== null && prev > 0 && v > 0 ? ((v - prev) / prev) * 100 : null;
            head = {
                value: formatValueShort(v, format),
                change: ch === null ? null : `${ch >= 0 ? "+" : "−"}${Math.abs(ch).toFixed(1)}% vs previous ${period}`,
                when: `${net ? "Net, " : ""}${formatPeriodSpan(dates[i], period)}`,
            };
        }
    }

    const aria = head
        ? `${sub}. Latest full ${period} (${head.when}): ${head.value}${head.change ? `, ${head.change}` : ""}.`
        : `${sub}.`;
    const lineSwatch = effMark === "line" || (!stacked && effMark === "area");

    return (
        <figure className="bb-chart" aria-label={aria}>
            <p className="bb-sub">{sub}</p>
            {head && (
                <div className="bb-head">
                    <span className="bb-big">{head.value}</span>
                    {head.change && <span className="bb-delta">{head.change}</span>}
                    <span className="bb-when">{head.when}</span>
                </div>
            )}
            {multi && (
                <ul className="bb-legend" aria-label="Series">
                    {/* Stacks list their colours top to bottom, like the stack; greys last. */}
                    {legendOrder(keys, stacked).map(j => (
                        <li key={keys[j]}>
                            <i style={{ background: cmap[keys[j]] }} className={lineSwatch ? "bb-sw-line" : undefined} />
                            {labels[j]}
                        </li>
                    ))}
                    {net && effMark === "bar" && (
                        <li key="__net"><i className="bb-sw-line bb-sw-net" />Net</li>
                    )}
                </ul>
            )}
            <ChartPlot
                dates={dates}
                period={period}
                partial={partial}
                settling={!!series.settling}
                labels={labels}
                colors={keys.map(k => cmap[k])}
                values={values}
                mark={effMark}
                stacked={stacked}
                share={share}
                net={net && effMark === "bar"}
                showTotal={stacked && !share && additive}
                format={format}
                domain={domain}
                size={size}
                folded={series.folded ? { labels: series.folded.keys.map(labelFor), values: series.folded.values } : undefined}
            />
            <figcaption className="bb-credit">Source: BundleBear · bundlebear.com</figcaption>
        </figure>
    );
}

function autoSubtitle({ share, format, segmentNoun, multi, net }: { share: boolean; format: ValueFormat; segmentNoun?: string; multi: boolean; net: boolean }) {
    const by = multi && segmentNoun ? `by ${segmentNoun}` : "";
    const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
    if (share) return `Share of total${by ? `, ${by}` : ""}`;
    if (format === "usd") return `${net ? "Net USD (bars below zero are losses)" : "USD"}${by ? `, ${by}` : ""}`;
    if (format === "percent") return `Percent${by ? `, ${by}` : ""}`;
    return by ? cap(by) : "Count";
}

function legendOrder(keys: string[], stacked: boolean): number[] {
    const idx = keys.map((_, j) => j);
    if (!stacked) return idx;
    const grey = idx.filter(j => isGreyKey(keys[j]));
    return [...idx.filter(j => !isGreyKey(keys[j])).reverse(), ...grey];
}

const plural = (w: string) => (/[^aeiou]y$/.test(w) ? `${w.slice(0, -1)}ies` : `${w}s`);
