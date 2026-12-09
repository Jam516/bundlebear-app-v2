import { TimeSeriesChart } from "@/components/charts/time-series-chart";
import { isAdditive } from "@/components/charts/legacy";
import { pivot } from "@/lib/charts/series";
import type { AnyRows } from "@/components/charts/legacy";

interface Props {
    data: AnyRows;
    isPercentage?: boolean;
    subtitle?: string;
    headline?: boolean;
    // Accepted for compatibility; colours now come from the validated palette.
    colorMap?: Record<string, string>;
    dateFormat?: string;
    height?: number;
}

export function DynamicBarChart({ data, isPercentage = false, subtitle, headline }: Props) {
    const series = pivot(data, { x: "DATE", y: "NUM_UNIQUE_SENDERS", segment: "PROJECT" });
    return (
        <TimeSeriesChart
            series={series}
            mark="bar"
            stack={isPercentage ? "share" : "stack"}
            segmentNoun="app"
            subtitle={subtitle} headline={headline} additive={isAdditive("NUM_UNIQUE_SENDERS")}
        />
    );
}
