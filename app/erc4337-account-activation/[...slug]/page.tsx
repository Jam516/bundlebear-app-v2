import { getActivationData } from "@/app/actions/getAccountActivationData";
import { labelFor } from "@/lib/charts/palette";
import { Metadata } from "next";
import { TimeSelect } from "@/components/time-select";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { SimpleBarChart } from "@/components/simple-bar-chart";
import { CHAIN_BARS } from '@/components/bar-config';
import { UnifiedBarChart } from "@/components/unified-bar-chart";
import { Separator } from "@/components/ui/separator";
import { AboutBlock } from "@/components/about-block-7702";
import { SiteFooter } from "@/components/footer";
import { DynamicBarChart } from "@/components/dynamic-bar-chart-providers";

// Serve cached pages and refresh them in the background (data changes daily).
export const revalidate = 3600;
// No paths are built ahead of time; each chain/timeframe page is generated on
// first visit, then cached and refreshed per `revalidate`.
export async function generateStaticParams() {
  return [];
}

type tParams = Promise<{ slug: string[] }>;

export const metadata: Metadata = {
    title: "BundleBear ERC-4337 Account Activation Metrics",
    description: "A dashboard tracking the activation of ERC-4337 Accounts.",
};

export default async function ActivationPage({ params }: { params: tParams }) {

    const parameters = await params;
    const [chain = 'all', timeframe = 'week'] = Array.isArray(parameters.slug) ? parameters.slug : [];

    const data = await getActivationData({ chain, timeframe });

    const titleparam =
        timeframe === 'day' ? 'Daily' :
            timeframe === 'month' ? 'Monthly' :
                'Weekly';

    const chainlabel = chain === 'all' ? "All-chain " : `${labelFor(chain)} `;

    return (
        <div className="flex min-w-0 flex-col space-y-4 p-4 md:p-8 font-[family-name:var(--font-inter-sans)]">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">ERC-4337 Account Activation</h2>
            </div>
            <Separator />
            <p className="text-sm">This page tracks account activations .ie the first time each account makes a UserOp. These new accounts are created in three main ways:</p>
            <li className="text-sm"><strong>Factory:</strong> Account deployed by factory contract.</li>
            <li className="text-sm"><strong>Safe4337Module:</strong> Safe accounts make UserOps using the 4337 plugin.</li>
            <li className="text-sm"><strong>EIP-7702:</strong> EOAs upgraded into ERC-4337 accounts using an EIP-7702 authorization.</li>
            <Separator />
            <TimeSelect />
            <div className="grid gap-4 grid-cols-1">
                <Card>
                    <CardHeader>
                        <CardTitle>{chainlabel + titleparam + " New Accounts by Provider"}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <DynamicBarChart data={data.new_users_provider_chart} />
                    </CardContent>
                </Card>
            </div>
            <div className="grid gap-4 grid-cols-1">
                <Card>
                    <CardHeader>
                        <CardTitle>{chainlabel + titleparam + " New Accounts Market Share by Provider"}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <DynamicBarChart data={data.new_users_provider_chart} isPercentage={true} />
                    </CardContent>
                </Card>
            </div>
            <div className="grid gap-4 grid-cols-1">
                <Card>
                    <CardHeader>
                        <CardTitle>{chainlabel + titleparam + " New Accounts"}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {chain != 'all' ? <SimpleBarChart data={data.new_users_chain_chart} xaxis={"DATE"} yaxis={"NUM_ACCOUNTS"} /> : <UnifiedBarChart data={data.new_users_chain_chart} xaxis={"DATE"} yaxis={"NUM_ACCOUNTS"} segment={"CHAIN"} barConfig={CHAIN_BARS} />}
                    </CardContent>
                </Card>
            </div>
            <Separator />
            <AboutBlock />
            <SiteFooter />
        </div>
    );
}

