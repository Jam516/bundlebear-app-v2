// Server-side shaping: long-format API rows -> columnar series for one chart.
// Runs in server components only, so the raw rows never reach the browser.

import { cache as requestCache } from "react";
import { dayKey, parseDay, type Period } from "./format";
import { MAX_SERIES, isGreyKey } from "./palette";

export type Row = Record<string, unknown>;

export type Series = {
    dates: string[];          // 'YYYY-MM-DD', ascending
    keys: string[];           // drawn series, in stack order (bottom first)
    values: (number | null)[][]; // values[k][i]
    period: Period;
    partial: boolean;         // last period still in progress (or still filling)
    settling?: boolean;       // ...ended by the calendar, but newer data hasn't arrived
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
    // Missing periods only lengthen steps, so the smallest step is the period.
    const step = Math.min(...diffs);
    return step <= 1.5 ? "day" : step <= 8 ? "week" : "month";
}

export function periodEnd(start: string, period: Period): number {
    const d = parseDay(start);
    if (period === "day") return d.getTime() + DAY;
    if (period === "week") return d.getTime() + 7 * DAY;
    return Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1);
}

/** Ingestion lag: the newest period in the data counts as complete only a
 *  day after it ends, so a day the pipeline is still filling never reads as a
 *  drop. Once a newer period arrives, the older one is no longer the newest. */
export const SETTLE_MS = DAY;

export function isPartial(last: string | undefined, period: Period, now = Date.now()): boolean {
    if (!last) return false;
    return periodEnd(last, period) > now - SETTLE_MS;
}

/** The newest period has ended by the calendar but may still be filling. */
export function isSettling(last: string | undefined, period: Period, now = Date.now()): boolean {
    if (!last) return false;
    const end = periodEnd(last, period);
    return end <= now && end > now - SETTLE_MS;
}

type PivotOptions = {
    x?: string;
    y: string;
    segment?: string;
    /** Named series, in this order (the old *_BARS configs). Any other segment
     *  is folded into "Other", never dropped, so totals match the API. */
    keys?: string[];
    /** Segments left out on purpose (e.g. "No paymaster"); say so in the subtitle. */
    exclude?: string[];
    /** "drop" for lines of non-additive measures, where an Other line would mean nothing. */
    unlisted?: "fold" | "drop";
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

// One table per request: equal arrays (the shared date axis of every chart on
// a page, a line and a share chart drawn from the same column) become the same
// object, which React's RSC serialiser then sends once and references after.
const internTable = requestCache(() => new Map<string, unknown[]>());
function intern<T extends string | number | null>(arr: T[]): T[] {
    const m = internTable();
    const k = arr.join(",");
    const hit = m.get(k) as T[] | undefined;
    if (hit) return hit;
    m.set(k, arr);
    return arr;
}

// Cents for anything of 1 or more (USD to the cent); 6 significant figures for
// small fractions such as 0.025047%.
const round = (v: number | null) =>
    v === null ? null : Number.isInteger(v) ? v : Math.abs(v) >= 1 ? Math.round(v * 100) / 100 : Number(v.toPrecision(6));
const isOtherKey = (k: string) => /^others?$/i.test(k);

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
        const rawSeg = opts.segment ? r[opts.segment] : "__value";
        // A row without the segment field can't be attributed: skip it rather
        // than draw a series called "undefined".
        if (rawSeg === undefined || rawSeg === null) continue;
        const seg = String(rawSeg);
        const v = toNumber(r[opts.y]);
        if (v === null) continue;
        if (!byDate.has(d)) byDate.set(d, new Map());
        const m = byDate.get(d)!;
        m.set(seg, (m.get(seg) ?? 0) + v);
        if (!seenSet.has(seg)) { seenSet.add(seg); seen.push(seg); }
    }
    const dates = [...byDate.keys()].sort();
    const excluded = new Set(opts.exclude ?? []);
    const all = opts.segment ? seen.filter(k => !excluded.has(k)) : ["__value"];
    // Configured keys first, in config order; everything else is a fold candidate.
    const named = opts.segment && opts.keys ? opts.keys.filter(k => seenSet.has(k) && !excluded.has(k)) : null;
    let keys = named ? (opts.unlisted === "drop" ? named : [...named, ...all.filter(k => !named.includes(k))]) : all;
    if (!keys.length || !dates.length) return { dates: [], keys: [], values: [], period: "month", partial: false };
    const col = (k: string) => dates.map(d => byDate.get(d)!.get(k) ?? fill);
    let values = keys.map(col);
    const period = detectPeriod(dates);
    const partial = isPartial(dates[dates.length - 1], period);
    const settling = isSettling(dates[dates.length - 1], period);

    let folded: Series["folded"];
    const max = opts.maxSeries ?? MAX_SERIES;
    // Forced into Other: segments outside the config list, and an API segment
    // literally called "Other" (so there is only ever one Other).
    const forced = new Set(keys.filter(k => (named && !named.includes(k)) || isOtherKey(k)));
    if (opts.unlisted === "drop" && keys.length > max) {
        // Lines of distinct counts: show the top entities, never an "Other" sum.
        const end = partial ? dates.length - 1 : dates.length;
        const start = Math.max(0, end - 12);
        const score = (vals: (number | null)[]) => vals.slice(start, end).reduce<number>((a, v) => a + Math.abs(v ?? 0), 0);
        const keep = new Set(keys.map((k, i) => ({ k, s: score(values[i]) })).sort((a, b) => b.s - a.s).slice(0, max).map(r => r.k));
        values = values.filter((_, i) => keep.has(keys[i]));
        keys = keys.filter(k => keep.has(k));
    } else if (keys.length > max || forced.size) {
        // Rank by volume over the most recent 12 full periods, so the chart shows
        // who matters now. Grey keys (Unknown) stay visible if they rank.
        const end = partial ? dates.length - 1 : dates.length;
        const start = Math.max(0, end - 12);
        const score = (vals: (number | null)[]) => vals.slice(start, end).reduce<number>((a, v) => a + Math.abs(v ?? 0), 0);
        const candidates = keys.filter(k => !forced.has(k));
        const room = candidates.length + (forced.size ? 1 : 0) > max ? max - 1 : candidates.length;
        const ranked = candidates.map(k => ({ k, s: score(values[keys.indexOf(k)]) })).sort((a, b) => b.s - a.s);
        const keep = new Set(ranked.slice(0, room).map(r => r.k));
        const keptKeys = keys.filter(k => keep.has(k));
        const restIdx = keys.map((k, i) => (keep.has(k) ? -1 : i)).filter(i => i >= 0);
        const nonzero = restIdx.filter(i => values[i].some(v => (v ?? 0) !== 0));
        if (nonzero.length) {
            const other = dates.map((_, j) => restIdx.reduce((a, i) => a + (values[i][j] ?? 0), 0));
            folded = {
                keys: nonzero.map(i => keys[i]),
                values: nonzero.map(i => values[i].map(v => round(v) ?? 0)),
            };
            values = [...keptKeys.map(k => values[keys.indexOf(k)]), other];
            keys = [...keptKeys, "Other"];
        } else {
            values = keptKeys.map(k => values[keys.indexOf(k)]);
            keys = keptKeys;
        }
    }
    // Grey keys sit at the top of the stack so coloured series share a baseline.
    const order = keys.map((k, i) => i).sort((a, b) => Number(isGreyKey(keys[a])) - Number(isGreyKey(keys[b])) || a - b);
    return {
        dates: intern(dates),
        keys: order.map(i => keys[i]),
        values: order.map(i => intern(values[i].map(round))),
        period,
        partial,
        settling,
        folded,
    };
}

export { niceTicks } from "./ticks";
