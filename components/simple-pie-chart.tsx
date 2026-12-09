// Part-to-whole as one proportion bar plus a ranked list (replaces the pie:
// lengths compare more accurately than angles, and labels never collide).
// Server-rendered; no client JS.

import { formatValueFull, formatValueShort } from "@/lib/charts/format";
import { resolveColors, ACCENT, GREY_UNKNOWN } from "@/lib/charts/palette";

interface PieChartData {
    name: string;
    value: number;
    // Accepted for compatibility; colours come from the validated palette.
    fill?: string;
}

interface SimplePieChartProps {
    data: PieChartData[];
    height?: number;
    valueType?: "wallets" | "usd";
    subtitle?: string;
    /** Show the total above the bar (off on research posts). */
    headline?: boolean;
    /** The one part the chart is about: accent colour, the rest grey. */
    highlight?: string;
}

export function SimplePieChart({ data, valueType = "wallets", subtitle, headline = true, highlight }: SimplePieChartProps) {
    const rows = data.map(d => ({ ...d, value: Number(d.value) || 0 })).filter(d => d.value > 0);
    const total = rows.reduce((a, d) => a + d.value, 0);
    const colors = highlight
        ? Object.fromEntries(rows.map(r => [r.name, r.name === highlight ? ACCENT : GREY_UNKNOWN]))
        : resolveColors(rows.map(r => r.name));
    const ranked = [...rows].sort((a, b) => b.value - a.value);
    const fmt = valueType === "usd" ? "usd" : "number";
    const sub = subtitle ?? (valueType === "usd" ? "Share of total balance, USD" : "Share of total wallets");

    return (
        <figure className="bb-chart" aria-label={`${sub}. ${ranked.map(r => `${r.name} ${((r.value / total) * 100).toFixed(1)}%`).join(", ")}.`}>
            <p className="bb-sub">{sub}</p>
            {headline && (
                <div className="bb-head">
                    {highlight && rows.some(r => r.name === highlight) ? (
                        <>
                            <span className="bb-big">{total ? ((rows.find(r => r.name === highlight)!.value / total) * 100).toFixed(1) : "0.0"}%</span>
                            <span className="bb-when">{highlight}, of {formatValueShort(total, fmt)} total</span>
                        </>
                    ) : (
                        <>
                            <span className="bb-big">{formatValueShort(total, fmt)}</span>
                            <span className="bb-when">total</span>
                        </>
                    )}
                </div>
            )}
            <div className="bb-propbar" aria-hidden="true">
                {rows.map(r => (
                    <span key={r.name} style={{ width: `${(r.value / total) * 100}%`, background: colors[r.name] }} />
                ))}
            </div>
            <table className="bb-parts">
                <tbody>
                    {ranked.map(r => (
                        <tr key={r.name}>
                            <th scope="row">
                                <i style={{ background: colors[r.name] }} />
                                {r.name}
                            </th>
                            <td>{formatValueFull(r.value, fmt)}</td>
                            <td className="bb-parts-pct">{total ? ((r.value / total) * 100).toFixed(1) : "0.0"}%</td>
                        </tr>
                    ))}
                </tbody>
            </table>
            <figcaption className="bb-credit">Source: BundleBear · bundlebear.com</figcaption>
        </figure>
    );
}
