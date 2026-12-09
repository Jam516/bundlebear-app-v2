import { TimeSeriesChart } from "@/components/charts/time-series-chart";
import { pivot } from "@/lib/charts/series";
import { configColors, configKeys, nounFor, type AnyRows } from "@/components/charts/legacy";
import type { BarConfig } from "@/components/bar-config";

interface BarChartProps {
    data: AnyRows;
    xaxis: string;
    yaxis: string;
    segment: string;
    usd?: boolean;
    isPercentage?: boolean;
    barConfig: BarConfig[];
    subtitle?: string;
}

export function UnifiedBarChart({ data, xaxis, yaxis, segment, usd = false, isPercentage = false, barConfig, subtitle }: BarChartProps) {
    const series = pivot(data, { x: xaxis, y: yaxis, segment, keys: configKeys(barConfig) });
    return (
        <TimeSeriesChart
            series={series}
            mark="bar"
            stack={isPercentage ? "share" : "stack"}
            format={usd ? "usd" : "number"}
            colors={configColors(barConfig)}
            segmentNoun={nounFor(segment)}
            subtitle={subtitle}
        />
    );
}
