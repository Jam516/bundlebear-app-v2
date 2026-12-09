"use client";

// The plot: gridlines, marks, axes, the partial-period hatch and the hover
// layer. It is a client component so that Next sends only the compact values
// in the RSC payload; the SVG itself is still server-side rendered into the
// HTML, so the chart is visible before any JavaScript runs.

import { useMemo } from "react";
import { ChartHover } from "./chart-hover";
import { formatValueShort, monthTick, parseDay, type Period, type ValueFormat } from "@/lib/charts/format";
import { niceTicks } from "@/lib/charts/ticks";

export type PlotProps = {
    dates: string[];
    period: Period;
    partial: boolean;
    /** The partial period has ended by the calendar but is still being filled. */
    settling?: boolean;
    labels: string[];
    colors: string[];
    values: (number | null)[][];
    mark: "bar" | "line" | "area";
    stacked: boolean;
    share: boolean;
    /** Signed stack: draw an ink tick at each period's net. */
    net?: boolean;
    showTotal?: boolean;
    format: ValueFormat;
    domain?: [number, number];
    size: "md" | "lg";
    folded?: { labels: string[]; values: number[][] };
};

const H = 1000; // SVG units, stretched to the plot box (preserveAspectRatio="none")
const r = (v: number) => Math.round(v * 10) / 10;
/** " 12" or "-12": a minus sign is its own separator in SVG path data. */
const xy = (v: number) => (v < 0 ? `${v}` : ` ${v}`);

export function ChartPlot(p: PlotProps) {
    const { dates, period, partial, settling, labels, colors, values, mark, stacked, share, net, showTotal, format, domain, size, folded } = p;
    const n = dates.length;

    const g = useMemo(() => {
        const totals = dates.map((_, i) => values.reduce((a, col) => a + Math.max(0, col[i] ?? 0), 0));
        let lo = 0, hi = 0;
        if (share) hi = 100;
        else if (stacked) {
            for (let i = 0; i < n; i++) {
                let pos = 0, neg = 0;
                for (const col of values) { const v = col[i] ?? 0; if (v >= 0) pos += v; else neg += v; }
                hi = Math.max(hi, pos); lo = Math.min(lo, neg);
            }
        } else for (const col of values) for (const v of col) if (v !== null) { hi = Math.max(hi, v); lo = Math.min(lo, v); }
        if (domain) [lo, hi] = domain;
        let ticks = niceTicks(lo, hi || 1, 4);
        if (share || domain) ticks = ticks.filter(t => t >= lo && t <= hi);
        const y0 = ticks[0], y1 = ticks[ticks.length - 1];
        const Y = (v: number) => Math.round(H - ((v - y0) / (y1 - y0)) * H);
        const last = partial ? n - 1 : n; // the partial period is a hatched overlay
        const shareOf = (k: number, i: number) => (totals[i] ? (Math.max(0, values[k][i] ?? 0) / totals[i]) * 100 : 0);
        const paths: string[] = [];
        const sep = Math.round(H / (size === "lg" ? 300 : 250)); // ≈1 px in SVG units

        if (mark === "bar") {
            // Each bar is a vertical stroke: "m dx dy v h", relative to the end of
            // the previous bar (about half the bytes of absolute "M x y V y").
            // The stroke width is in x units, so it scales with the plot width.
            const pos = new Array(n).fill(0), neg = new Array(n).fill(0);
            values.forEach((col, k) => {
                let d = "", px = -1, py = 0;
                for (let i = 0; i < last; i++) {
                    const v = share ? shareOf(k, i) : col[i] ?? 0;
                    if (!v) continue;
                    let a: number, b: number;
                    if (stacked && v > 0) { a = pos[i]; b = pos[i] + v; pos[i] = b; }
                    else if (stacked) { a = neg[i]; b = neg[i] + v; neg[i] = b; }
                    else { a = 0; b = v; }
                    const ya = Y(a);
                    let yb = Y(b);
                    if (ya === yb) continue;
                    // A hairline gap between stacked segments, so neighbouring
                    // colours never touch (separation beyond hue alone).
                    if (stacked && values.length > 1 && Math.abs(yb - ya) > sep * 1.5) yb += yb < ya ? sep : -sep;
                    d += px < 0 ? `M${i + 0.5}${xy(ya)}v${yb - ya}` : `m${i - px}${xy(ya - py)}v${yb - ya}`;
                    px = i; py = yb;
                }
                paths.push(d);
            });
        } else if (mark === "area" && (stacked || values.length === 1)) {
            // Each layer is drawn from its cumulative top down to the baseline,
            // top layer first, so a path needs only its upper edge. Dense series
            // are resampled to the plot's resolution (~1 point per 2 px), keeping
            // the peak of each bucket; the tooltip still reads every period.
            const idx = sampleIdx(last, totals);
            const cum = values.map(() => new Array<number>(idx.length).fill(0));
            idx.forEach((i, j) => {
                let acc = 0;
                values.forEach((col, k) => {
                    acc += share ? shareOf(k, i) : Math.max(0, col[i] ?? 0);
                    cum[k][j] = acc;
                });
            });
            const yb = Y(Math.max(y0, 0));
            values.forEach((_, k) => {
                if (!idx.length) { paths.push(""); return; }
                // Relative "l dx dy" steps: dx is almost always 1.
                let d = `M${idx[0] + 0.5}${xy(yb)}`, px = idx[0], py = yb;
                idx.forEach((i, j) => { const y = Y(cum[k][j]); d += `l${i - px}${xy(y - py)}`; px = i; py = y; });
                paths.push(`${d}V${yb}z`);
            });
        } else {
            const idx = sampleIdx(last, totals);
            values.forEach(col => {
                let d = "", pen = false, px = -1, py = 0;
                for (const i of idx) {
                    const v = col[i];
                    if (v === null) { pen = false; continue; }
                    const y = Y(v);
                    d += px < 0 ? `M${i + 0.5}${xy(y)}` : `${pen ? "l" : "m"}${i - px}${xy(y - py)}`;
                    pen = true; px = i; py = y;
                }
                paths.push(d);
            });
        }
        let netPath = "";
        if (net && mark === "bar") {
            for (let i = 0; i < last; i++) {
                const s = values.reduce((a, c) => a + (c[i] ?? 0), 0);
                netPath += `M${i + 0.1} ${Y(s)}H${i + 0.9}`;
            }
        }
        // The hatch covers only what the partial period would draw: from its
        // negative extent (or zero) up to its positive extent.
        let top = 0, bottom = 0;
        if (partial && !share) {
            const col = values.map(c => c[n - 1] ?? 0);
            const hiV = stacked ? col.reduce((a, v) => a + Math.max(0, v), 0) : Math.max(0, ...col);
            const loV = stacked ? col.reduce((a, v) => a + Math.min(0, v), 0) : Math.min(0, ...col);
            const pctY = (v: number) => ((y1 - v) / (y1 - y0)) * 100;
            top = pctY(Math.min(y1, hiV));
            bottom = 100 - pctY(Math.max(y0, loV));
        }
        return { ticks, y0, y1, paths, netPath, hatchTop: top, hatchBottom: bottom };
    }, [dates, values, n, share, stacked, domain, partial, mark, net, size]);

    const xt = useMemo(() => xTicks(dates, period), [dates, period]);
    const gap = n <= 40 ? 0.24 : n <= 90 ? 0.18 : 0.12;
    const pct = (t: number) => `${(1 - (t - g.y0) / (g.y1 - g.y0)) * 100}%`;
    const lineW = labels.length > 4 ? 1.5 : 2;

    return (
        <div className={`bb-plot bb-plot-${size}`}>
            <div className="bb-yaxis" aria-hidden="true">
                {g.ticks.map(t => (
                    <span key={t} style={{ top: pct(t) }}>{share ? `${t}%` : format === "percent" ? pctTick(t, g.ticks) : formatValueShort(t, format)}</span>
                ))}
            </div>
            <div className="bb-area">
                {g.ticks.map(t => (
                    <span key={t} aria-hidden="true" className={t === 0 ? "bb-rule bb-rule-zero" : "bb-rule"} style={{ top: pct(t) }} />
                ))}
                <svg viewBox={`0 0 ${n} ${H}`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
                    {(mark === "area" && (stacked || values.length === 1) ? g.paths.map((d, k) => ({ d, k })).reverse() : g.paths.map((d, k) => ({ d, k }))).map(({ d, k }) =>
                        mark === "bar" ? (
                            <path key={k} d={d} stroke={colors[k]} strokeWidth={r(1 - gap)} fill="none" />
                        ) : mark === "area" && (stacked || values.length === 1) ? (
                            <path key={k} d={d} fill={colors[k]} stroke={values.length > 1 ? "#fff" : "none"} strokeWidth={values.length > 1 ? 1 : 0} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
                        ) : (
                            <path key={k} d={d} fill="none" stroke={colors[k]} strokeWidth={lineW} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                        )
                    )}
                    {g.netPath && (
                        <path d={g.netPath} fill="none" stroke="var(--bb-ink)" strokeWidth={2} vectorEffect="non-scaling-stroke" />
                    )}
                </svg>
                {partial && (
                    <>
                        <span
                            className="bb-partial"
                            aria-hidden="true"
                            style={{ left: `${((n - 1) / n) * 100}%`, width: `${100 / n}%`, top: `${Math.max(0, Math.min(100, g.hatchTop))}%`, bottom: `${Math.max(0, Math.min(100, g.hatchBottom))}%` }}
                        />
                        <span className="bb-partial-note">{settling ? "Still updating" : period === "day" ? "Today so far" : period === "week" ? "Partial week" : "Partial month"}</span>
                    </>
                )}
                <ChartHover
                    dates={dates}
                    period={period}
                    labels={labels}
                    colors={colors}
                    values={values}
                    format={format}
                    share={share}
                    showTotal={showTotal ?? (stacked && !share)}
                    partial={partial}
                    settling={settling}
                    folded={folded}
                />
            </div>
            <div className="bb-xaxis" aria-hidden="true">
                {xt.map(t => (
                    <span key={t.i} className={t.minor ? "bb-minor" : undefined} style={{ left: `${((t.i + 0.5) / n) * 100}%` }}>
                        {t.label}
                    </span>
                ))}
            </div>
        </div>
    );
}

/** Indexes to draw: all of them up to 360, else the peak of each bucket. */
function sampleIdx(last: number, totals: number[]): number[] {
    const max = 360;
    if (last <= max) return Array.from({ length: last }, (_, i) => i);
    const k = last / max;
    const out: number[] = [];
    for (let b = 0; b < max; b++) {
        const from = Math.floor(b * k), to = Math.min(last, Math.floor((b + 1) * k));
        let best = from;
        for (let i = from; i < to; i++) if (totals[i] > totals[best]) best = i;
        out.push(best);
    }
    if (out[out.length - 1] !== last - 1) out.push(last - 1);
    if (out[0] !== 0) out.unshift(0);
    return out;
}

function xTicks(dates: string[], period: Period) {
    const n = dates.length;
    const months = new Set(dates.map(d => d.slice(0, 7))).size;
    const step = [1, 2, 3, 6, 12, 24].find(s => months / s <= 6) ?? 24;
    const out: { i: number; label: string; minor: boolean }[] = [];
    let lastYear = -1, count = 0;
    for (let i = 0; i < n; i++) {
        const d = parseDay(dates[i]);
        const first = period === "month" ? true : d.getUTCDate() <= (period === "week" ? 7 : 1);
        if (!first) continue;
        if ((d.getUTCFullYear() * 12 + d.getUTCMonth()) % step !== 0) continue;
        if (i / n < 0.02 || i / n > 0.96) continue;
        const y = d.getUTCFullYear();
        out.push({ i, label: step >= 12 ? String(y) : monthTick(dates[i], y !== lastYear), minor: count % 2 === 1 });
        lastYear = y;
        count++;
    }
    return out;
}

/** Percent ticks with as many decimals as the step needs, so no two read alike. */
function pctTick(t: number, ticks: number[]): string {
    const step = ticks.length > 1 ? Math.abs(ticks[1] - ticks[0]) : 1;
    const dec = Math.max(0, Math.min(6, Math.ceil(-Math.log10(step) - 1e-9)));
    const x = step * 10 ** dec;
    const d = Math.abs(x - Math.round(x)) < 1e-6 ? dec : dec + 1;
    return `${t.toFixed(Math.min(6, d)).replace(/\.0+$/, "")}%`;
}
