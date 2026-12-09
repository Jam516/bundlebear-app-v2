import { API_REVALIDATE_SECONDS, API_BASE } from "@/lib/cache";

interface OverlapDataParams {
    chain: string;
    timeframe: string;
}

interface OverlapData {
    eip7702_x_erc4337_userops: any[],
    eip7702_x_erc4337_accounts: any[],
    eip7702_x_erc4337_userops_pct: any[],
    eip7702_x_erc4337_userops_gascost_pct: any[],
    eip7702_x_erc4337_actions_pct: any[],
    eip7702_x_erc4337_app_userops: any[]
}

export async function getOverlapData({ chain, timeframe }: OverlapDataParams): Promise<OverlapData> {
    const response = await fetch(`${API_BASE}/eip7702-x-erc4337?chain=${chain}&timeframe=${timeframe}`, {
        next: { revalidate: API_REVALIDATE_SECONDS },
    });
    if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status} ${response.statusText}`);
    }

    const overlapData: OverlapData = await response.json();

    return overlapData;
}
