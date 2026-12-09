import { TimeSeriesChart } from "@/components/charts/time-series-chart";
import { pivot } from "@/lib/charts/series";
import { configColors, configKeys, nounFor, type AnyRows, isAdditive } from "@/components/charts/legacy";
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
    headline?: boolean;
    /** Segments left out on purpose; the subtitle must say so. */
    exclude?: string[];
}

export function UnifiedBarChart({ data, xaxis, yaxis, segment, usd = false, isPercentage = false, barConfig, subtitle, headline, exclude }: BarChartProps) {
    const series = pivot(data, { x: xaxis, y: yaxis, segment, keys: configKeys(barConfig), exclude });
    return (
        <TimeSeriesChart
            series={series}
            mark="bar"
            stack={isPercentage ? "share" : "stack"}
            format={usd ? "usd" : "number"}
            colors={configColors(barConfig)}
            segmentNoun={nounFor(segment)}
            subtitle={subtitle} headline={headline} additive={isAdditive(yaxis, segment)}
        />
    );
}
