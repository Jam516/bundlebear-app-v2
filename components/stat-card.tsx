import React, { ReactNode } from "react";
import { formatShort } from "@/lib/charts/format";

interface StatCardProps {
    title: string;
    content: string;
    subheader: string;
    // Accepted for compatibility; the redesign drops decorative icons.
    icon?: ReactNode;
}

/**
 * Headline number: compact value (1.4B) with the exact figure underneath, so
 * four of them fit two-up on a phone without wrapping.
 */
export function StatCard({ title, content, subheader }: StatCardProps) {
    const m = content.trim().match(/^(-?)(\$?)([\d,]+(?:\.\d+)?)$/);
    const n = m ? Number(m[3].replace(/,/g, "")) : NaN;
    const compact = m && Number.isFinite(n) && n >= 10000 ? `${m[1] ? "−" : ""}${m[2]}${formatShort(n)}` : null;
    return (
        <div className="bb-stat">
            <div className="bb-stat-l">{title}</div>
            <div className="bb-stat-v" title={compact ? content : undefined}>{compact ?? content}</div>
            <div className="bb-stat-x">{compact ? content : subheader}</div>
        </div>
    );
}
