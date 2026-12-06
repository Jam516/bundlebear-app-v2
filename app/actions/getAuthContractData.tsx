import { API_REVALIDATE_SECONDS } from "@/lib/cache";

interface AuthContractDataParams {
    chain: string;
    timeframe: string;
}

interface AuthContractData {
    leaderboard: any[],
    live_smart_wallets_chart: any[]
}

export async function getAuthContractData({ chain, timeframe }: AuthContractDataParams): Promise<AuthContractData> {
    const response = await fetch(`https://bundlebear-api.onrender.com/eip7702-authorized-contracts?chain=${chain}&timeframe=${timeframe}`, {
        next: { revalidate: API_REVALIDATE_SECONDS },
    });
    if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status} ${response.statusText}`);
    }

    const authContractData: AuthContractData = await response.json();
    // console.log(authContractData);

    return authContractData;
}