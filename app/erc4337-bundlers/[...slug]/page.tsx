import { getBundlerData } from "@/app/actions/getBundlerData";
import { labelFor } from "@/lib/charts/palette";
import { Metadata } from "next";
import { TimeSelect } from "@/components/time-select";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { AboutBlock } from "@/components/about-block";
import { SiteFooter } from "@/components/footer";
import { UnifiedLineChart } from "@/components/unified-line-chart";
import { MultiopBarChart } from "@/components/multiop-bar-chart";
import { UnifiedBarChart } from "@/components/unified-bar-chart";
import { BUNDLER_BARS } from '@/components/bar-config';
import { BUNDLER_LINES } from '@/components/line-config';
import { bundlercolumns } from "@/components/columns";
import { DataTable } from "@/components/data-table";

// Serve cached pages and refresh them in the background (data changes daily).
export const revalidate = 3600;
// No paths are built ahead of time; each chain/timeframe page is generated on
// first visit, then cached and refreshed per `revalidate`.
export async function generateStaticParams() {
  return [];
}

type tParams = Promise<{ slug: string[] }>;

export const metadata: Metadata = {
    title: "BundleBear Bundler Metrics",
    description: "A dashboard tracking the activity of ERC-4337 Bundlers.",
};

export default async function BundlerPage({ params }: { params: tParams }) {

    const parameters = await params;
    const [chain = 'all', timeframe = 'week'] = Array.isArray(parameters.slug) ? parameters.slug : [];

    const data = await getBundlerData({ chain, timeframe });

    const titleparam =
        timeframe === 'day' ? 'Daily' :
            timeframe === 'month' ? 'Monthly' :
                'Weekly';

    const chainlabel = chain === 'all' ? "All-chain " : `${labelFor(chain)} `;

    return (
        <div className="flex min-w-0 flex-col space-y-4 p-4 md:p-8 font-[family-name:var(--font-inter-sans)]">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">ERC-4337 Bundlers</h2>
            </div>
            <div className="bb-table-card">
                <DataTable columns={bundlercolumns} data={data.leaderboard} entity={false} caption={`All-time totals, ${chain === 'all' ? 'all chains' : labelFor(chain)}, ranked by UserOps bundled. Not affected by the period switch.`} />
            </div>
            <TimeSelect />
            <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>{chainlabel + titleparam + " UserOps Bundled"}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <UnifiedBarChart data={data.userops_chart} xaxis={"DATE"} yaxis={"NUM_USEROPS"} segment={"BUNDLER_NAME"} barConfig={BUNDLER_BARS} />
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>{chainlabel + titleparam + " UserOp Marketshare"}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <UnifiedBarChart data={data.userops_chart} xaxis={"DATE"} yaxis={"NUM_USEROPS"} segment={"BUNDLER_NAME"} barConfig={BUNDLER_BARS} isPercentage={true} />
                    </CardContent>
                </Card>
            </div>
            <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>{chainlabel + titleparam + " OnChain Revenue"}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <UnifiedBarChart data={data.revenue_chart} xaxis={"DATE"} yaxis={"REVENUE"} segment={"BUNDLER_NAME"} barConfig={BUNDLER_BARS} usd={true} subtitle="Net on-chain revenue (fees received minus gas paid), USD, by bundler" />
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>{chainlabel + titleparam + " Active Accounts"}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <UnifiedLineChart data={data.accounts_chart} xaxis={"DATE"} yaxis={"NUM_ACCOUNTS"} segment={"BUNDLER_NAME"} lineConfig={BUNDLER_LINES} />
                    </CardContent>
                </Card>
            </div>
            <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>{chainlabel + titleparam + " Bundle Txns Failed due to Frontrunning"}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <UnifiedBarChart data={data.frontrun_chart} xaxis={"DATE"} yaxis={"NUM_BUNDLES"} segment={"BUNDLER_NAME"} barConfig={BUNDLER_BARS} />
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>{chainlabel + titleparam + " % Bundle Txns Frontran"}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <MultiopBarChart data={data.frontrun_pct_chart} xaxis={"DATE"} yaxis={"PCT_FRONTRUN"} subtitle="% of bundle txns that failed because they were frontrun" />
                    </CardContent>
                </Card>
            </div>
            <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>{chainlabel + titleparam + " Multi-UserOp Bundles % Share"}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <MultiopBarChart data={data.multi_userop_chart} xaxis={"DATE"} yaxis={"PCT_MULTI_USEROP"} subtitle="% of bundle txns with more than one UserOp" />
                    </CardContent>
                </Card>
                {/* <Card>
                    <CardHeader>
                        <CardTitle>{chainlabel + titleparam + " UserOp Marketshare"}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <BundlerBarChart data={data.userops_chart} xaxis={"DATE"} yaxis={"NUM_USEROPS"} segment={"BUNDLER_NAME"} isPercentage={true} />
                    </CardContent>
                </Card> */}
            </div>
            <Separator />
            <AboutBlock />
            <SiteFooter />
        </div>
    );
}

