import { TimeSeriesChart } from "@/components/charts/time-series-chart";
import { isAdditive } from "@/components/charts/legacy";
import { pivot } from "@/lib/charts/series";
import type { AnyRows } from "@/components/charts/legacy";

interface SimpleAreaChartProps {
    data: AnyRows;
    xaxis: string;
    yaxis: string;
    usd?: boolean;
    subtitle?: string;
    headline?: boolean;
}

export function SimpleAreaChart({ data, xaxis, yaxis, usd = false, subtitle, headline }: SimpleAreaChartProps) {
    const series = pivot(data, { x: xaxis, y: yaxis });
    return <TimeSeriesChart series={series} mark="area" stack="none" format={usd ? "usd" : "number"} subtitle={subtitle} headline={headline} additive={isAdditive(yaxis)} />;
}
