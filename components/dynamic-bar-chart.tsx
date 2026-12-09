import { TimeSeriesChart } from "@/components/charts/time-series-chart";
import { pivot } from "@/lib/charts/series";
import type { AnyRows } from "@/components/charts/legacy";

interface Props {
    data: AnyRows;
    isPercentage?: boolean;
    subtitle?: string;
    // Accepted for compatibility; colours now come from the validated palette.
    colorMap?: Record<string, string>;
    dateFormat?: string;
    height?: number;
}

export function DynamicBarChart({ data, isPercentage = false, subtitle }: Props) {
    const series = pivot(data, { x: "DATE", y: "NUM_UNIQUE_SENDERS", segment: "PROJECT" });
    return (
        <TimeSeriesChart
            series={series}
            mark="bar"
            stack={isPercentage ? "share" : "stack"}
            segmentNoun="app"
            subtitle={subtitle}
        />
    );
}
