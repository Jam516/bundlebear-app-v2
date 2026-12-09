import { getQuantumSafeData } from "@/app/actions/getQuantumSafeData";
import { Metadata } from "next";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { AboutBlockQuantum } from "@/components/about-block-quantum";
import { SiteFooter } from "@/components/footer";
import { SimplePieChart } from "@/components/simple-pie-chart";
import { quantumsafebucketcolumns, quantumsafetopwalletcolumns } from "@/components/columns";
import { DataTable } from "@/components/data-table";
import { QUANTUM_CHAINS, explorerFor } from "@/lib/quantum-chains";
import { notFound } from "next/navigation";

type tParams = Promise<{ slug: string[] }>;

// Serve cached pages and refresh them in the background (data changes daily).
export const revalidate = 3600;
// No paths are built ahead of time; the page is generated on first visit,
// then cached and refreshed per `revalidate`. The slug is the chain (e.g. /all,
// /ethereum), picked with the chain tabs in the layout.
export async function generateStaticParams() {
  return [];
}

export const metadata: Metadata = {
    title: "BundleBear Quantum Safe Wallet Metrics",
    description: "A dashboard tracking how much EVM wallet balance would be safe if elliptic curve cryptography was broken.",
};

// Colors per wallet category. Exposed is always red; safe categories get their
// own color, with a fallback palette for categories added later.
const CATEGORY_COLORS: Record<string, string> = {
    exposed: "#EF4444",
    bunker: "#22C55E",
};
const FALLBACK_COLORS = ["#3B82F6", "#A855F7", "#F59E0B", "#14B8A6"];

export default async function QuantumSafeOverviewPage({ params }: { params: tParams }) {

    const parameters = await params;
    const [chain = 'all'] = Array.isArray(parameters.slug) ? parameters.slug : [];
    const chainInfo = QUANTUM_CHAINS.find((c) => c.value === chain);
    if (!chainInfo) {
        notFound();
    }

    const data = await getQuantumSafeData({ chain });

    const pieData = data.balances_chart.map((entry, index) => ({
        name: entry.CATEGORY_LABEL,
        value: Number(entry.USD_BALANCE ?? 0),
        fill: CATEGORY_COLORS[entry.CATEGORY] ?? FALLBACK_COLORS[index % FALLBACK_COLORS.length],
    }));

    return (
        <div className="flex min-w-0 flex-col space-y-4 p-4 md:p-8 font-[family-name:var(--font-inter-sans)]">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">Quantum Safe Wallets</h2>
            </div>
            <p className="text-muted-foreground text-m">
                {chain === 'all'
                    ? "This page tracks how much EVM wallet balance would be safe if elliptic curve cryptography was broken"
                    : `This page tracks how much wallet balance on ${chainInfo.label} would be safe if elliptic curve cryptography was broken. A wallet counts as a Bunker only if it has never revealed its public key on any chain we cover.`}
            </p>
            <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Wallet Balances by Quantum Exposure</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <SimplePieChart data={pieData} valueType="usd" highlight="Bunker" subtitle="Share of total balance, USD. Bunker: wallets that never revealed a public key on any chain covered" />
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Quantum Safe Wallet Balances Breakdown</CardTitle>
                        <p className="text-sm text-muted-foreground">Percentages are of USD balance in each bucket</p>
                    </CardHeader>
                    <CardContent className="flex justify-center">
                        <DataTable columns={quantumsafebucketcolumns} data={data.balances_breakdown} entity={false} />
                    </CardContent>
                </Card>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>Top 10 Quantum Safe Wallets</CardTitle>
                    <p className="text-sm text-muted-foreground">
                        {chain === 'all'
                            ? "Bunker wallets with the largest balance, summed across the chains we cover"
                            : `Bunker wallets with the largest balance on ${chainInfo.label}`}
                    </p>
                </CardHeader>
                <CardContent>
                    <DataTable columns={quantumsafetopwalletcolumns} data={data.top_wallets ?? []} entity={false} rank={false} linkBase={explorerFor(chain)} />
                </CardContent>
            </Card>
            <Separator />
            <AboutBlockQuantum />
            <SiteFooter />
        </div>
    );
}
