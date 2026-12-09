import { TimeSeriesChart } from "@/components/charts/time-series-chart";
import { pivot } from "@/lib/charts/series";
import { configColors, configKeys, nounFor, type AnyRows } from "@/components/charts/legacy";
import type { LineConfig } from "@/components/line-config";

interface LineChartProps {
    data: AnyRows;
    xaxis: string;
    yaxis: string;
    segment: string;
    usd?: boolean;
    lineConfig: LineConfig[];
    subtitle?: string;
}

export function UnifiedLineChart({ data, xaxis, yaxis, segment, usd = false, lineConfig, subtitle }: LineChartProps) {
    const series = pivot(data, { x: xaxis, y: yaxis, segment, keys: configKeys(lineConfig), fill: null });
    return (
        <TimeSeriesChart
            series={series}
            mark="line"
            stack="none"
            format={usd ? "usd" : "number"}
            colors={configColors(lineConfig)}
            segmentNoun={nounFor(segment)}
            subtitle={subtitle}
        />
    );
}
