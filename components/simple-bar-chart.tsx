import { TimeSeriesChart } from "@/components/charts/time-series-chart";
import { pivot } from "@/lib/charts/series";
import type { AnyRows } from "@/components/charts/legacy";

interface SimpleBarChartProps {
    data: AnyRows;
    xaxis: string;
    yaxis: string;
    usd?: boolean;
    subtitle?: string;
}

export function SimpleBarChart({ data, xaxis, yaxis, usd = false, subtitle }: SimpleBarChartProps) {
    const series = pivot(data, { x: xaxis, y: yaxis });
    return <TimeSeriesChart series={series} mark="bar" stack="none" format={usd ? "usd" : "number"} subtitle={subtitle} />;
}
