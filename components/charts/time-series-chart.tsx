// One chart for every time series on BundleBear. This server part shapes the
// data, writes the subtitle, headline, legend and credit; ChartPlot draws the
// marks (server-side rendered, so the chart is in the HTML before any JS) and
// adds the hover layer.

import { ChartPlot } from "./chart-plot";
import { formatDateLabel, formatValueShort, type ValueFormat } from "@/lib/charts/format";
import { labelFor, resolveColors, ACCENT } from "@/lib/charts/palette";
import type { Series } from "@/lib/charts/series";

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
    size = "md",
}: TimeSeriesChartProps) {
    const { dates, keys, values, period, partial } = series;
    const n = dates.length;
    const multi = keys.length > 1 || (keys.length === 1 && keys[0] !== "__value");
    const cmap = multi ? resolveColors(keys, colors) : { [keys[0]]: (colors && Object.values(colors)[0]) || ACCENT };
    const labels = keys.map(k => (k === "__value" ? "Value" : labelFor(k)));
    const share = stack === "share";
    const stacked = stack !== "none" && multi;
    // Dense series read as areas: sub-pixel bars are noise.
    const effMark: Mark = mark === "bar" && n > 180 ? "area" : mark;
    const sub = subtitle ?? autoSubtitle({ share, format, segmentNoun, multi });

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
    if (headline ?? (!share && format !== "percent" && (stacked || !multi))) {
        const i = partial ? n - 2 : n - 1;
        if (i >= 0) {
            const tot = (j: number) => values.reduce<number>((a, col) => a + (col[j] ?? 0), 0);
            const v = tot(i);
            const prev = i > 0 ? tot(i - 1) : null;
            // A % change only means something when both periods are positive.
            const ch = prev !== null && prev > 0 && v > 0 ? ((v - prev) / prev) * 100 : null;
            head = {
                value: formatValueShort(v, format),
                change: ch === null ? null : `${ch >= 0 ? "+" : "−"}${Math.abs(ch).toFixed(1)}%`,
                when: period === "week" ? formatDateLabel(dates[i], period).replace("Week of", "week of") : formatDateLabel(dates[i], period),
            };
        }
    }

    const aria = head
        ? `${sub}. Latest full ${period}: ${head.value}${head.change ? `, ${head.change} on the ${period} before` : ""}.`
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
                    {keys.map((k, j) => (
                        <li key={k}>
                            <i style={{ background: cmap[k] }} className={lineSwatch ? "bb-sw-line" : undefined} />
                            {labels[j]}
                        </li>
                    ))}
                </ul>
            )}
            <ChartPlot
                dates={dates}
                period={period}
                partial={partial}
                labels={labels}
                colors={keys.map(k => cmap[k])}
                values={values}
                mark={effMark}
                stacked={stacked}
                share={share}
                format={format}
                domain={domain}
                size={size}
                folded={series.folded ? { labels: series.folded.keys.map(labelFor), values: series.folded.values } : undefined}
            />
            <figcaption className="bb-credit">Source: BundleBear · bundlebear.com</figcaption>
        </figure>
    );
}

function autoSubtitle({ share, format, segmentNoun, multi }: { share: boolean; format: ValueFormat; segmentNoun?: string; multi: boolean }) {
    const by = multi && segmentNoun ? `by ${segmentNoun}` : "";
    const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
    if (share) return `Share of total${by ? `, ${by}` : ""}`;
    if (format === "usd") return `USD${by ? `, ${by}` : ""}`;
    if (format === "percent") return `Percent${by ? `, ${by}` : ""}`;
    return by ? cap(by) : "Count";
}
