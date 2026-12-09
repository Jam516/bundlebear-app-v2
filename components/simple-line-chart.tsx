import { TimeSeriesChart } from "@/components/charts/time-series-chart";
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
}

export function SimpleLineChart({ data, xaxis, yaxis, usd = false, percent = false, subtitle }: SimpleLineChartProps) {
    const series = pivot(data, { x: xaxis, y: yaxis, fill: null });
    return (
        <TimeSeriesChart
            series={series}
            mark="line"
            stack="none"
            format={percent ? "percent" : usd ? "usd" : "number"}
            subtitle={subtitle}
        />
    );
}
