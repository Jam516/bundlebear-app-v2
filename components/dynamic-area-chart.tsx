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

export function DynamicAreaChart({ data, isPercentage = false, subtitle }: Props) {
    const series = pivot(data, { x: "DATE", y: "NUM_WALLETS", segment: "AUTHORIZED_CONTRACT" });
    return (
        <TimeSeriesChart
            series={series}
            mark="area"
            stack={isPercentage ? "share" : "stack"}
            segmentNoun="contract"
            subtitle={subtitle}
        />
    );
}
