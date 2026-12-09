import { TimeSeriesChart } from "@/components/charts/time-series-chart";
import { isAdditive } from "@/components/charts/legacy";
import { pivot } from "@/lib/charts/series";
import type { AnyRows } from "@/components/charts/legacy";

interface SimpleLineChartProps {
    data: AnyRows;
    xaxis: string;
    yaxis: string;
    usd?: boolean;
    percent?: boolean;
    percentDecimals?: number;
    subtitle?: string;
    headline?: boolean;
}

export function SimpleLineChart({ data, xaxis, yaxis, usd = false, percent = false, subtitle, headline }: SimpleLineChartProps) {
    const series = pivot(data, { x: xaxis, y: yaxis, fill: null });
    return (
        <TimeSeriesChart
            series={series}
            mark="line"
            stack="none"
            format={percent ? "percent" : usd ? "usd" : "number"}
            subtitle={subtitle} headline={headline} additive={isAdditive(yaxis)}
        />
    );
}
