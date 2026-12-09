import { TimeSeriesChart } from "@/components/charts/time-series-chart";
import { pivot } from "@/lib/charts/series";
import type { AnyRows } from "@/components/charts/legacy";

interface MultiopBarChartProps {
    data: AnyRows;
    xaxis: string;
    yaxis: string;
    subtitle?: string;
}

/** A single percentage series (values already in 0–100). */
export function MultiopBarChart({ data, xaxis, yaxis, subtitle }: MultiopBarChartProps) {
    const series = pivot(data, { x: xaxis, y: yaxis });
    return <TimeSeriesChart series={series} mark="bar" stack="none" format="percent" subtitle={subtitle} />;
}
