// Chains covered by the Quantum Safe Wallets dashboard. Keep in sync with the
// dbt macro quantum_safe_chains() and QUANTUM_SAFE_CHAINS in bundlebear-api.
export const QUANTUM_CHAINS: { value: string; label: string; explorer?: string }[] = [
    { value: "all", label: "Cross-chain" },
    { value: "ethereum", explorer: "https://etherscan.io/address/", label: "Ethereum" },
    { value: "base", explorer: "https://basescan.org/address/", label: "Base" },
    { value: "bsc", explorer: "https://bscscan.com/address/", label: "BSC" },
    { value: "arbitrum", explorer: "https://arbiscan.io/address/", label: "Arbitrum" },
    { value: "robinhood", explorer: "https://robinhoodchain.blockscout.com/address/", label: "Robinhood" },
    { value: "polygon", explorer: "https://polygonscan.com/address/", label: "Polygon" },
    { value: "avalanche", explorer: "https://avascan.info/blockchain/dexalot/address/", label: "Avalanche" },
    { value: "optimism", explorer: "https://explorer.optimism.io/address/", label: "Optimism" },
];

/** Block explorer address URL prefix for a chain. Cross-chain balances have no
 *  single chain, so they link to Blockscan, which lists the address on every chain. */
export function explorerFor(chain: string): string {
    return QUANTUM_CHAINS.find(c => c.value === chain)?.explorer ?? "https://blockscan.com/address/"
}
