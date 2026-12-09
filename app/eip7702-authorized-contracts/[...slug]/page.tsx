import { getAuthContractData } from "@/app/actions/getAuthContractData";
import { labelFor, isGreyKey } from "@/lib/charts/palette";
import { Metadata } from "next";
// import { TimeSelect } from "@/components/time-select";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { AboutBlock } from "@/components/about-block-7702";
import { SiteFooter } from "@/components/footer";
import { DynamicAreaChart } from "@/components/dynamic-area-chart";
// import { SimpleBarChart } from "@/components/simple-bar-chart";
// import { FACTORY_BARS } from '@/components/bar-config';
import { authcontractcolumns } from "@/components/columns";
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
    title: "BundleBear Authorized Contract Metrics",
    description: "A dashboard tracking the usage of EIP-7702 Authorized Contracts.",
};

export default async function AuthContractPage({ params }: { params: tParams }) {

    const parameters = await params;
    const [chain = 'all', timeframe = 'day'] = Array.isArray(parameters.slug) ? parameters.slug : [];

    const data = await getAuthContractData({ chain, timeframe });

    // const titleparam =
    //     timeframe === 'day' ? 'Daily' :
    //         timeframe === 'month' ? 'Monthly' :
    //             'Weekly';

    const chainlabel = chain === 'all' ? "All-chain " : `${labelFor(chain)} `;

    return (
        <div className="flex min-w-0 flex-col space-y-4 p-4 md:p-8 font-[family-name:var(--font-inter-sans)]">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">EIP-7702 Authorized Contracts</h2>
            </div>
            <div className="flex justify-center mt-5">
                <h2 className="text-xl font-bold tracking-tight">{`Top ${data.leaderboard.filter((r: { AUTHORIZED_CONTRACT?: string }) => !isGreyKey(String(r.AUTHORIZED_CONTRACT ?? ""))).length} Authorized Contracts`}</h2>
            </div>
            <div className="bb-table-card">
                <DataTable columns={authcontractcolumns} data={data.leaderboard} entity={false} />
            </div>
            <div className="grid grid-cols-1">
                <Card>
                    <CardHeader>
                        <CardTitle>{chainlabel + " Live Smart Accounts by Authorized Contract"}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <DynamicAreaChart data={data.live_smart_wallets_chart} />
                    </CardContent>
                </Card>

            </div>
            {/* <TimeSelect />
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
            </div> */}
            <Separator />
            <AboutBlock />
            <SiteFooter />
        </div>
    );
}

