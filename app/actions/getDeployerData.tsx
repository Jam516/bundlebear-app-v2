import { API_REVALIDATE_SECONDS, API_BASE } from "@/lib/cache";

interface DeployerDataParams {
    chain: string;
    timeframe: string;
}

interface DeployerData {
    leaderboard: any[],
    deployments_chart: any[],
    accounts_chart: any[],
}

export async function getDeployerData({ chain, timeframe }: DeployerDataParams): Promise<DeployerData> {
    const response = await fetch(`${API_BASE}/account_deployer?chain=${chain}&timeframe=${timeframe}`, {
        next: { revalidate: API_REVALIDATE_SECONDS },
        headers: {
            'X-API-Password': process.env.API_PASSWORD || ''
        }
    });
    if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status} ${response.statusText}`);
    }

    const deployerData: DeployerData = await response.json();

    return deployerData;
}