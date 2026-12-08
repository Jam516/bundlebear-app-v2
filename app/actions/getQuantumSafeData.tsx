import { API_REVALIDATE_SECONDS } from "@/lib/cache";

export interface QuantumSafeCategory {
    CATEGORY: string;
    CATEGORY_LABEL: string;
    IS_SAFE: boolean;
    USD_BALANCE: number;
    NUM_WALLETS: number;
    PCT_BALANCE: number;
}

export interface QuantumSafeBucketRow {
    BALANCE_BUCKET: string;
    TOTAL_USD: number;
    SAFE_USD: number;
    EXPOSED_USD: number;
    NUM_WALLETS: number;
    NUM_SAFE_WALLETS: number;
    SAFE_PCT: number;
    EXPOSED_PCT: number;
    SHARE_OF_SAFE_PCT: number;
}

export interface QuantumSafeTopWalletRow {
    WALLET_RANK: number;
    ADDRESS: string;
    LABEL: string | null;
    USD_BALANCE: number;
    CATEGORY: string;
    CATEGORY_LABEL: string;
}

interface QuantumSafeData {
    balances_chart: QuantumSafeCategory[];
    balances_breakdown: QuantumSafeBucketRow[];
    // Missing until the API that serves it is deployed.
    top_wallets?: QuantumSafeTopWalletRow[];
}

export async function getQuantumSafeData({ chain = 'all' }: { chain?: string } = {}): Promise<QuantumSafeData> {
    const response = await fetch(`https://bundlebear-api.onrender.com/quantum-safe-overview?chain=${encodeURIComponent(chain)}`, {
        next: { revalidate: API_REVALIDATE_SECONDS },
    });
    if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status} ${response.statusText}`);
    }

    const quantumSafeData: QuantumSafeData = await response.json();

    return quantumSafeData;
}
