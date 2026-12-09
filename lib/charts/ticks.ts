// Axis ticks; shared by the server (series) and the client plot.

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
