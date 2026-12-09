// Number and date formatting for charts, tables and stat cards.
// No moment: dates from the API are plain 'YYYY-MM-DD' (or ISO) strings.

export type ValueFormat = "number" | "usd" | "percent";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function trim(n: number, digits: number) {
    return n.toFixed(digits).replace(/\.0+$/, "").replace(/(\.\d*[1-9])0+$/, "$1");
}

/** 1.2M, 45k, 980, 3.4B. Keeps one decimal below 10 of a unit, none above. */
export function formatShort(value: number): string {
    if (!Number.isFinite(value)) return "–";
    const a = Math.abs(value);
    const sign = value < 0 ? "−" : "";
    let s: string;
    if (a >= 1e12) s = trim(a / 1e12, a / 1e12 < 10 ? 1 : 0) + "T";
    else if (a >= 1e9) s = trim(a / 1e9, a / 1e9 < 10 ? 1 : 0) + "B";
    else if (a >= 1e6) s = trim(a / 1e6, a / 1e6 < 10 ? 1 : 0) + "M";
    else if (a >= 1e3) s = trim(a / 1e3, a / 1e3 < 10 ? 1 : 0) + "k";
    else if (a >= 10 || a === 0) s = String(Math.round(a));
    else s = trim(a, 1);
    return sign + s;
}

export function formatFull(value: number, decimals = 0): string {
    if (!Number.isFinite(value)) return "–";
    const s = Math.abs(value).toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
    return (value < 0 ? "−" : "") + s;
}

/** Axis / headline style value in the given format. */
export function formatValueShort(value: number, format: ValueFormat): string {
    if (format === "percent") return `${trim(value, Math.abs(value) < 10 ? 1 : 0)}%`;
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

export function monthTick(key: string, withYear: boolean): string {
    const d = parseDay(key);
    const m = MONTHS[d.getUTCMonth()];
    return withYear ? `${m} ’${String(d.getUTCFullYear()).slice(2)}` : m;
}

export type Period = "day" | "week" | "month";

export const PERIOD_WORD: Record<Period, string> = { day: "day", week: "week", month: "month" };
