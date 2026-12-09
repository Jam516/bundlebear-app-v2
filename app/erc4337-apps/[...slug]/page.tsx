import { getAppData } from "@/app/actions/getAppData";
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
import { appcolumns } from "@/components/columns";
import { DataTable } from "@/components/data-table";
import { DynamicBarChart } from "@/components/dynamic-bar-chart";
import { DynamicBarChart2 } from "@/components/dynamic-bar-chart2";

// Serve cached pages and refresh them in the background (data changes daily).
export const revalidate = 3600;
// No paths are built ahead of time; each chain/timeframe page is generated on
// first visit, then cached and refreshed per `revalidate`.
export async function generateStaticParams() {
  return [];
}

type tParams = Promise<{ slug: string[] }>;

export const metadata: Metadata = {
    title: "BundleBear App Metrics",
    description: "A dashboard tracking the activity of ERC-4337 Apps.",
};

export default async function AppPage({ params }: { params: tParams }) {

    const parameters = await params;
    const [chain = 'all', timeframe = 'week'] = Array.isArray(parameters.slug) ? parameters.slug : [];

    const data = await getAppData({ chain, timeframe });

    const titleparam =
        timeframe === 'day' ? 'Daily' :
            timeframe === 'month' ? 'Monthly' :
                'Weekly';

    const chainlabel = chain === 'all' ? "All-chain " : `${labelFor(chain)} `;

    return (
        <div className="flex min-w-0 flex-col space-y-4 p-4 md:p-8 font-[family-name:var(--font-inter-sans)]">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">ERC-4337 Apps</h2>
            </div>
            <div className="bb-table-card">
                <DataTable columns={appcolumns} data={data.leaderboard} entity={false} caption={`${chain === 'all' ? 'All chains' : labelFor(chain)}, ranked by users. Totals do not change with the period switch.`} />
            </div>
            <TimeSelect />
            <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>{chainlabel + titleparam + " Active Accounts"}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <DynamicBarChart data={data.usage_chart} />
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>{chainlabel + titleparam + " Account Market Share"}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <DynamicBarChart data={data.usage_chart} isPercentage={true} />
                    </CardContent>
                </Card>
            </div>
            <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>{chainlabel + titleparam + " UserOps"}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <DynamicBarChart2 data={data.ops_chart} />
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>{chainlabel + titleparam + " UserOps Market Share"}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <DynamicBarChart2 data={data.ops_chart} isPercentage={true} />
                    </CardContent>
                </Card>
            </div>
            <Separator />
            <AboutBlock />
            <SiteFooter />
        </div>
    );
}

