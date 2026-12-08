// Chains covered by the Quantum Safe Wallets dashboard. Keep in sync with the
// dbt macro quantum_safe_chains() and QUANTUM_SAFE_CHAINS in bundlebear-api.
export const QUANTUM_CHAINS: { value: string; label: string }[] = [
    { value: "all", label: "Cross-chain" },
    { value: "ethereum", label: "Ethereum" },
    { value: "base", label: "Base" },
    { value: "bsc", label: "BSC" },
    { value: "arbitrum", label: "Arbitrum" },
    { value: "robinhood", label: "Robinhood" },
    { value: "polygon", label: "Polygon" },
    { value: "avalanche", label: "Avalanche" },
    { value: "optimism", label: "Optimism" },
];
