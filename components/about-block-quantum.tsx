export function AboutBlockQuantum() {
    return (
        <div className="grid gap-6 text-sm grid-cols-1 md:grid-cols-2">
            <div className="flex flex-col items-left">
                <h2 className="font-bold ">What is a quantum safe wallet?</h2>
                <p>EVM wallets are secured by elliptic curve cryptography (ECDSA over secp256k1). A large enough quantum computer could derive a wallet&apos;s private key from its public key. A wallet is quantum safe if its funds would stay protected even if elliptic curve cryptography was broken.</p>
                <p>- </p>
                <h2 className="font-bold ">What is a Bunker?</h2>
                <p>A wallet&apos;s public key is revealed onchain the first time it signs a transaction or an EIP-7702 authorization. Bunkers are wallets that have never done either on any of the EVM chains we cover (Ethereum, Base, BSC, Arbitrum, Robinhood Chain, Polygon, Avalanche and Optimism), so their public key is most likely not exposed. Exposed wallets have revealed their public key and have no protection if elliptic curve cryptography is broken.</p>
            </div>
            <div className="flex flex-col items-left">
                <h2 className="font-bold ">Methodology</h2>
                <p>* Balances are the latest USD balances of each wallet. The Cross-chain view sums them across the chains above and buckets wallets by that total; a single-chain view only counts, and buckets by, the balance held on that chain.</p>
                <p>* Only tokens with reliable, realizable prices are counted. Tokens with poor price data are excluded.</p>
                <p>* Smart contracts and burn addresses are excluded because they are not controlled by a private key.</p>
                <p>* A wallet may still have exposed its public key offchain (e.g. by signing messages) or on chains we don&apos;t cover, so Bunker balances are an upper bound.</p>
                <p>- </p>
                <h2 className="font-bold ">What&apos;s next?</h2>
                <p>As post-quantum migration paths go live, such as post-quantum signatures via EIP-8141 and ML-DSA, SLH-DSA and FN-DSA precompiles on Ethereum mainnet, wallets protected by them will be added as new quantum safe categories.</p>
            </div>
        </div>
    )
}
