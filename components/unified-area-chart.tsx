import { TimeSeriesChart } from "@/components/charts/time-series-chart";
import { pivot } from "@/lib/charts/series";
import { configColors, configKeys, nounFor, type AnyRows, isAdditive } from "@/components/charts/legacy";
import type { BarConfig } from "@/components/area-config";

interface AreaChartProps {
    data: AnyRows;
    xaxis: string;
    yaxis: string;
    segment: string;
    usd?: boolean;
    isPercentage?: boolean;
    areaConfig: BarConfig[];
    subtitle?: string;
    headline?: boolean;
    /** Segments left out on purpose; the subtitle must say so. */
    exclude?: string[];
}

export function UnifiedAreaChart({ data, xaxis, yaxis, segment, usd = false, isPercentage = false, areaConfig, subtitle, headline, exclude }: AreaChartProps) {
    const series = pivot(data, { x: xaxis, y: yaxis, segment, keys: configKeys(areaConfig), exclude });
    return (
        <TimeSeriesChart
            series={series}
            mark="area"
            stack={isPercentage ? "share" : "stack"}
            format={usd ? "usd" : "number"}
            colors={configColors(areaConfig)}
            segmentNoun={nounFor(segment)}
            subtitle={subtitle} headline={headline} additive={isAdditive(yaxis, segment)}
        />
    );
}
