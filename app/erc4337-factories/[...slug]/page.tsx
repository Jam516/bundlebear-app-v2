import { getDeployerData } from "@/app/actions/getDeployerData";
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
import { UnifiedBarChart } from "@/components/unified-bar-chart";
import { FACTORY_BARS } from '@/components/bar-config';
import { deployercolumns } from "@/components/columns";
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
    title: "BundleBear Factory Metrics",
    description: "A dashboard tracking the activity of ERC-4337 Factories.",
};

export default async function FactoryPage({ params }: { params: tParams }) {

    const parameters = await params;
    const [chain = 'all', timeframe = 'week'] = Array.isArray(parameters.slug) ? parameters.slug : [];

    const data = await getDeployerData({ chain, timeframe });

    const titleparam =
        timeframe === 'day' ? 'Daily' :
            timeframe === 'month' ? 'Monthly' :
                'Weekly';

    const chainlabel = chain === 'all' ? "All-chain " : `${labelFor(chain)} `;

    return (
        <div className="flex min-w-0 flex-col space-y-4 p-4 md:p-8 font-[family-name:var(--font-inter-sans)]">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">ERC-4337 Account Factories</h2>
            </div>
            <div className="bb-table-card">
                <DataTable columns={deployercolumns} data={data.leaderboard} entity={false} caption={`${chain === 'all' ? 'All chains' : labelFor(chain)}, ranked by accounts deployed. Totals do not change with the period switch.`} />
            </div>
            <TimeSelect />
            <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>{chainlabel + titleparam + " Accounts Deployed"}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <UnifiedBarChart data={data.deployments_chart} xaxis={"DATE"} yaxis={"NUM_ACCOUNTS"} segment={"DEPLOYER_NAME"} barConfig={FACTORY_BARS} />
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>{chainlabel + titleparam + " Account Deployment Market Share"}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <UnifiedBarChart data={data.deployments_chart} xaxis={"DATE"} yaxis={"NUM_ACCOUNTS"} segment={"DEPLOYER_NAME"} barConfig={FACTORY_BARS} isPercentage={true} />
                    </CardContent>
                </Card>
            </div>
            <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>{chainlabel + titleparam + " Active Accounts"}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <UnifiedBarChart data={data.accounts_chart} xaxis={"DATE"} yaxis={"NUM_ACCOUNTS"} segment={"FACTORY_NAME"} barConfig={FACTORY_BARS} />
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>{chainlabel + titleparam + " Active Accounts Market Share"}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <UnifiedBarChart data={data.accounts_chart} xaxis={"DATE"} yaxis={"NUM_ACCOUNTS"} segment={"FACTORY_NAME"} barConfig={FACTORY_BARS} isPercentage={true} />
                    </CardContent>
                </Card>
            </div>
            <Separator />
            <AboutBlock />
            <SiteFooter />
        </div>
    );
}

