import { TimeSeriesChart } from "@/components/charts/time-series-chart";
import { pivot } from "@/lib/charts/series";
import { configColors, configKeys, nounFor, type AnyRows, isAdditive } from "@/components/charts/legacy";
import type { LineConfig } from "@/components/line-config";

interface LineChartProps {
    data: AnyRows;
    xaxis: string;
    yaxis: string;
    segment: string;
    usd?: boolean;
    lineConfig: LineConfig[];
    subtitle?: string;
    headline?: boolean;
}

export function UnifiedLineChart({ data, xaxis, yaxis, segment, usd = false, lineConfig, subtitle, headline }: LineChartProps) {
    const series = pivot(data, { x: xaxis, y: yaxis, segment, keys: configKeys(lineConfig), unlisted: "drop", fill: null });
    return (
        <TimeSeriesChart
            series={series}
            mark="line"
            stack="none"
            format={usd ? "usd" : "number"}
            colors={configColors(lineConfig)}
            segmentNoun={nounFor(segment)}
            subtitle={subtitle} headline={headline} additive={isAdditive(yaxis)}
        />
    );
}
