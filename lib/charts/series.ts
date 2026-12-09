// Server-side shaping: long-format API rows -> columnar series for one chart.
// Runs in server components only, so the raw rows never reach the browser.

import { dayKey, parseDay, type Period } from "./format";
import { MAX_SERIES, isGreyKey } from "./palette";

export type Row = Record<string, unknown>;

export type Series = {
    dates: string[];          // 'YYYY-MM-DD', ascending
    keys: string[];           // drawn series, in stack order (bottom first)
    values: (number | null)[][]; // values[k][i]
    period: Period;
    partial: boolean;         // last period still in progress
    folded?: { keys: string[]; values: number[][] }; // members of "Other", for the tooltip
};

const DAY = 864e5;

export function toNumber(v: unknown): number | null {
    if (v === null || v === undefined || v === "") return null;
    const n = typeof v === "number" ? v : Number(v);
    return Number.isFinite(n) ? n : null;
}

export function detectPeriod(dates: string[]): Period {
    if (dates.length < 2) return "month";
    const diffs: number[] = [];
    for (let i = 1; i < Math.min(dates.length, 40); i++) {
        diffs.push((parseDay(dates[i]).getTime() - parseDay(dates[i - 1]).getTime()) / DAY);
    }
    diffs.sort((a, b) => a - b);
    const med = diffs[Math.floor(diffs.length / 2)];
    return med <= 1.5 ? "day" : med <= 8 ? "week" : "month";
}

export function periodEnd(start: string, period: Period): number {
    const d = parseDay(start);
    if (period === "day") return d.getTime() + DAY;
    if (period === "week") return d.getTime() + 7 * DAY;
    return Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1);
}

export function isPartial(last: string | undefined, period: Period, now = Date.now()): boolean {
    if (!last) return false;
    return periodEnd(last, period) > now;
}

type PivotOptions = {
    x?: string;
    y: string;
    segment?: string;
    /** Only these segment values, in this order (the old *_BARS configs). */
    keys?: string[];
    /** Fold the tail into "Other" when there are more series than this. */
    maxSeries?: number;
    /** Missing values: 0 for stacks, null (gap) for lines. */
    fill?: 0 | null;
};

// The same rows often feed two charts (counts and shares). Returning the same
// Series object lets React send its arrays to the browser once.
const cache = new WeakMap<object, Map<string, Series>>();

export function pivot(rows: Row[] | undefined | null, opts: PivotOptions): Series {
    if (!rows) return pivotRaw(rows, opts);
    const key = JSON.stringify(opts);
    let m = cache.get(rows);
    if (!m) { m = new Map(); cache.set(rows, m); }
    let s = m.get(key);
    if (!s) { s = pivotRaw(rows, opts); m.set(key, s); }
    return s;
}

const round = (v: number | null) => (v === null ? null : Number.isInteger(v) ? v : Math.round(v * 100) / 100);

function pivotRaw(rows: Row[] | undefined | null, opts: PivotOptions): Series {
    const x = opts.x ?? "DATE";
    const fill = opts.fill === undefined ? 0 : opts.fill;
    const byDate = new Map<string, Map<string, number>>();
    const seen: string[] = [];
    const seenSet = new Set<string>();
    for (const r of rows ?? []) {
        const rawDate = r[x];
        if (rawDate === undefined || rawDate === null) continue;
        const d = dayKey(rawDate as string);
        const seg = opts.segment ? String(r[opts.segment]) : "__value";
        const v = toNumber(r[opts.y]);
        if (v === null) continue;
        if (!byDate.has(d)) byDate.set(d, new Map());
        const m = byDate.get(d)!;
        m.set(seg, (m.get(seg) ?? 0) + v);
        if (!seenSet.has(seg)) { seenSet.add(seg); seen.push(seg); }
    }
    const dates = [...byDate.keys()].sort();
    let keys = opts.segment ? (opts.keys ? opts.keys.filter(k => seenSet.has(k)) : seen) : ["__value"];
    const col = (k: string) => dates.map(d => byDate.get(d)!.get(k) ?? fill);
    let values = keys.map(col);
    const period = detectPeriod(dates);
    const partial = isPartial(dates[dates.length - 1], period);

    let folded: Series["folded"];
    const max = opts.maxSeries ?? MAX_SERIES;
    if (keys.length > max) {
        // Rank by volume over the most recent 12 full periods, so the chart shows
        // who matters now. Grey keys (Unknown) stay visible if they rank.
        const end = partial ? dates.length - 1 : dates.length;
        const start = Math.max(0, end - 12);
        const score = (vals: (number | null)[]) => vals.slice(start, end).reduce<number>((a, v) => a + Math.abs(v ?? 0), 0);
        const ranked = keys.map((k, i) => ({ k, i, s: score(values[i]) }))
            .sort((a, b) => b.s - a.s);
        const keep = new Set(ranked.slice(0, max - 1).map(r => r.k));
        const keptKeys = keys.filter(k => keep.has(k));
        const restIdx = keys.map((k, i) => (keep.has(k) ? -1 : i)).filter(i => i >= 0);
        const other = dates.map((_, j) => restIdx.reduce((a, i) => a + (values[i][j] ?? 0), 0));
        folded = {
            keys: restIdx.map(i => keys[i]).filter((_, n) => values[restIdx[n]].some(v => (v ?? 0) !== 0)),
            values: restIdx.filter(i => values[i].some(v => (v ?? 0) !== 0)).map(i => values[i].map(v => round(v) ?? 0)),
        };
        values = [...keptKeys.map(k => values[keys.indexOf(k)]), other];
        keys = [...keptKeys, "Other"];
    }
    // Grey keys sit at the top of the stack so coloured series share a baseline.
    const order = keys.map((k, i) => i).sort((a, b) => Number(isGreyKey(keys[a])) - Number(isGreyKey(keys[b])) || a - b);
    return {
        dates,
        keys: order.map(i => keys[i]),
        values: order.map(i => values[i].map(round)),
        period,
        partial,
        folded,
    };
}

/** Ticks for [min, max] with a "nice" step and 3–5 intervals. */
export function niceTicks(min: number, max: number, target = 4): number[] {
    if (max === min) { max = min + 1; }
    const span = max - min;
    const raw = span / target;
    const p = 10 ** Math.floor(Math.log10(raw));
    const step = [1, 2, 2.5, 5, 10].map(m => m * p).find(s => s >= raw) ?? 10 * p;
    const lo = Math.floor(min / step) * step;
    const hi = Math.ceil(max / step) * step;
    const out: number[] = [];
    for (let v = lo; v <= hi + step / 1e6; v += step) out.push(Math.abs(v) < step / 1e6 ? 0 : v);
    return out;
}
