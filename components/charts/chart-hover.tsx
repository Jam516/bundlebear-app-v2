"use client";

// The only client code a chart needs: crosshair band + tooltip on hover, tap
// or keyboard (arrow keys). The chart itself is already drawn by the server.

import { useCallback, useRef, useState } from "react";
import { formatDateLabel, formatValueFull, type Period, type ValueFormat } from "@/lib/charts/format";

type Props = {
    dates: string[];
    period: Period;
    labels: string[];
    colors: string[];
    values: (number | null)[][];
    format: ValueFormat;
    share: boolean;
    showTotal: boolean;
    partial: boolean;
    settling?: boolean;
    folded?: { labels: string[]; values: number[][] };
};

export function ChartHover({ dates, period, labels, colors, values, format, share, showTotal, partial, settling, folded }: Props) {
    const ref = useRef<HTMLDivElement>(null);
    const [idx, setIdx] = useState<number | null>(null);
    const n = dates.length;

    const fromEvent = useCallback(
        (clientX: number) => {
            const el = ref.current;
            if (!el) return;
            const r = el.getBoundingClientRect();
            const i = Math.floor(((clientX - r.left) / r.width) * n);
            setIdx(Math.max(0, Math.min(n - 1, i)));
        },
        [n]
    );

    const onKey = (e: React.KeyboardEvent) => {
        if (e.key === "ArrowLeft") { setIdx(i => Math.max(0, (i ?? n) - 1)); e.preventDefault(); }
        else if (e.key === "ArrowRight") { setIdx(i => Math.min(n - 1, (i ?? -1) + 1)); e.preventDefault(); }
        else if (e.key === "Home") { setIdx(0); e.preventDefault(); }
        else if (e.key === "End") { setIdx(n - 1); e.preventDefault(); }
        else if (e.key === "Escape") setIdx(null);
    };

    let tip: React.ReactNode = null;
    let summary = "";
    if (idx !== null) {
        const total = values.reduce((a, col) => a + Math.max(0, col[idx] ?? 0), 0);
        const rows = labels
            .map((label, k) => ({ label, color: colors[k], v: values[k][idx] }))
            .filter(r => r.v !== null && r.v !== 0)
            // Other stays last, so its members print right under it.
            .sort((a, b) => Number(a.label === "Other") - Number(b.label === "Other") || (b.v ?? 0) - (a.v ?? 0));
        const fmt = (v: number) => (share ? `${total ? ((Math.max(0, v) / total) * 100).toFixed(1) : "0.0"}%` : formatValueFull(v, format));
        const otherMembers = folded
            ? folded.labels.map((label, j) => ({ label, v: folded.values[j][idx] })).filter(m => m.v).sort((a, b) => b.v - a.v)
            : [];
        const isLast = idx === n - 1;
        const when = formatDateLabel(dates[idx], period);
        summary = `${when}${isLast && partial ? (settling ? " (still updating)" : " (partial)") : ""}: ` + rows.map(r => `${r.label} ${fmt(r.v ?? 0)}`).join(", ");
        const right = idx / n > 0.55;
        tip = (
            <div
                className="bb-tip"
                style={right ? { right: `calc(${100 - (idx / n) * 100}% + 8px)` } : { left: `calc(${((idx + 1) / n) * 100}% + 8px)` }}
            >
                <div className="bb-tip-h">
                    {when}
                    {isLast && partial && <span className="bb-tip-partial"> · {settling ? "still updating" : "in progress"}</span>}
                </div>
                {rows.length === 0 && <div className="bb-tip-r"><span>No activity</span></div>}
                {rows.map(r => (
                    <div key={r.label} className="bb-tip-r">
                        {labels.length > 1 && <i style={{ background: r.color }} />}
                        <span>{labels.length > 1 ? r.label : "Value"}</span>
                        <b>{fmt(r.v ?? 0)}</b>
                    </div>
                ))}
                {otherMembers.length > 0 && rows.some(r => r.label === "Other") && (
                    <div className="bb-tip-other">
                        {otherMembers.slice(0, 6).map(m => (
                            <div key={m.label} className="bb-tip-r">
                                <span>{m.label}</span>
                                <b>{fmt(m.v)}</b>
                            </div>
                        ))}
                        {otherMembers.length > 6 && <div className="bb-tip-more">+{otherMembers.length - 6} more in Other</div>}
                    </div>
                )}
                {showTotal && rows.length > 1 && (
                    <div className="bb-tip-r bb-tip-total">
                        <span>{rows.some(r => (r.v ?? 0) < 0) ? "Net" : "Total"}</span>
                        <b>{formatValueFull(values.reduce((a, col) => a + (col[idx] ?? 0), 0), format)}</b>
                    </div>
                )}
            </div>
        );
    }

    return (
        <div
            ref={ref}
            className="bb-hover"
            tabIndex={0}
            role="group"
            aria-label="Chart data: use the left and right arrow keys to read each period"
            onPointerMove={e => fromEvent(e.clientX)}
            onPointerDown={e => fromEvent(e.clientX)}
            onPointerLeave={e => { if (e.pointerType === "mouse") setIdx(null); }}
            onKeyDown={onKey}
            onFocus={() => setIdx(i => i ?? n - 1)}
            onBlur={() => setIdx(null)}
        >
            {idx !== null && <span className="bb-band" style={{ width: `${100 / n}%`, transform: `translateX(${idx * 100}%)` }} />}
            {tip}
            <span className="sr-only" aria-live="polite">{summary}</span>
        </div>
    );
}
