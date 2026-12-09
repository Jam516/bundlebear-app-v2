// Number and date formatting for charts, tables and stat cards.
// No moment: dates from the API are plain 'YYYY-MM-DD' (or ISO) strings.

export type ValueFormat = "number" | "usd" | "percent";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function trim(n: number, digits: number) {
    return n.toFixed(digits).replace(/\.0+$/, "").replace(/(\.\d*[1-9])0+$/, "$1");
}

/** 1.43M, 25.4M, 245M, 980, 3.4B: three significant figures, trailing zeros trimmed. */
export function formatShort(value: number): string {
    if (!Number.isFinite(value)) return "–";
    const sign = value < 0 ? "−" : "";
    let a = Math.abs(value);
    const units: [number, string][] = [[1e12, "T"], [1e9, "B"], [1e6, "M"], [1e3, "k"]];
    let unit = "";
    for (const [u, sfx] of units) {
        // Promote at 999.5 of the smaller unit, so 999,600 reads "1M", not "1000k".
        if (a >= u * 0.9995) { a = a / u; unit = sfx; break; }
    }
    if (!unit) return sign + (a >= 100 || a === 0 ? String(Math.round(a)) : trim(a, a >= 10 ? 1 : 2));
    return sign + trim(a, a >= 99.95 ? 0 : a >= 9.995 ? 1 : 2) + unit;
}

export function formatFull(value: number, decimals = 0): string {
    if (!Number.isFinite(value)) return "–";
    // String maths instead of toLocaleString: no Intl formatter per call (tap latency).
    const [int, frac] = Math.abs(value).toFixed(decimals).split(".");
    const s = int.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + (frac ? `.${frac}` : "");
    return (value < 0 && Number(s.replace(/,/g, "")) !== 0 ? "−" : "") + s;
}

/** Axis / headline style value in the given format. */
export function formatValueShort(value: number, format: ValueFormat): string {
    if (format === "percent") {
        const a = Math.abs(value);
        return `${trim(value, a === 0 || a >= 10 ? 0 : a >= 1 ? 1 : a >= 0.1 ? 2 : 3)}%`;
    }
    const s = formatShort(value);
    if (format === "usd") return s.startsWith("−") ? `−$${s.slice(1)}` : `$${s}`;
    return s;
}

/** Tooltip / table style value in the given format. */
export function formatValueFull(value: number, format: ValueFormat): string {
    if (format === "percent") return `${value.toFixed(2)}%`;
    if (format === "usd") {
        const a = Math.abs(value);
        const s = formatFull(a, a < 100 ? 2 : 0);
        return (value < 0 ? "−$" : "$") + s;
    }
    return formatFull(value, Number.isInteger(value) ? 0 : 2);
}

export function parseDay(d: string): Date {
    // 'YYYY-MM-DD' or ISO; always read as UTC.
    return new Date(d.length === 10 ? `${d}T00:00:00Z` : d);
}

export function dayKey(d: string | number | Date): string {
    if (typeof d === "string") return d.slice(0, 10);
    return new Date(d).toISOString().slice(0, 10);
}

export function formatDateLabel(key: string, period: Period): string {
    const d = parseDay(key);
    const m = MONTHS[d.getUTCMonth()];
    if (period === "month") return `${m} ${d.getUTCFullYear()}`;
    if (period === "week") return `Week of ${d.getUTCDate()} ${m} ${d.getUTCFullYear()}`;
    return `${d.getUTCDate()} ${m} ${d.getUTCFullYear()}`;
}

/** The span a period covers: "30 Nov – 6 Dec 2026", "Nov 2026", "8 Dec 2026". */
export function formatPeriodSpan(key: string, period: Period): string {
    if (period !== "week") return formatDateLabel(key, period);
    const a = parseDay(key), b = new Date(a.getTime() + 6 * 864e5);
    const sameYear = a.getUTCFullYear() === b.getUTCFullYear();
    const left = a.getUTCMonth() === b.getUTCMonth() && sameYear
        ? `${a.getUTCDate()}`
        : `${a.getUTCDate()} ${MONTHS[a.getUTCMonth()]}${sameYear ? "" : ` ${a.getUTCFullYear()}`}`;
    return `${left} – ${b.getUTCDate()} ${MONTHS[b.getUTCMonth()]} ${b.getUTCFullYear()}`;
}

export function monthTick(key: string, withYear: boolean): string {
    const d = parseDay(key);
    const m = MONTHS[d.getUTCMonth()];
    return withYear ? `${m} ’${String(d.getUTCFullYear()).slice(2)}` : m;
}

export type Period = "day" | "week" | "month";

export const PERIOD_WORD: Record<Period, string> = { day: "day", week: "week", month: "month" };
