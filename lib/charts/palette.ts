// Categorical palette, validated with the dataviz validator (light surface #fff):
// adjacent-pair CVD ΔE ≥ 11.8, normal-vision ΔE ≥ 20.5. Four slots sit under 3:1
// against white, so every chart carries a legend and a tooltip (the "relief" rule).
// Colour follows the entity: each chain / provider keeps its slot on every chart.

export const PALETTE = [
    "#257de0", // 1 blue
    "#f47230", // 2 orange
    "#00b894", // 3 aqua
    "#f2a600", // 4 yellow
    "#ee7fac", // 5 magenta
    "#008a17", // 6 green
    "#6a4ce2", // 7 violet
    "#ec4647", // 8 red
] as const;

export const ACCENT = PALETTE[0];
export const GREY_OTHER = "#d1d5db";
export const GREY_UNKNOWN = "#9ca3af";

export const MAX_SERIES = 8; // more than this folds into "Other"

const GREY_KEYS = new Set(["unknown", "unlabeled", "unlabelled", "other", "others", "none"]);

export function isGreyKey(key: string) {
    return GREY_KEYS.has(key.toLowerCase());
}

export function greyFor(key: string) {
    return key.toLowerCase().startsWith("other") ? GREY_OTHER : GREY_UNKNOWN;
}

/**
 * Resolve a colour per key: an explicit map first, then the first palette slot
 * no other key in this chart uses. "Unknown"/"Other" are always grey.
 */
export function resolveColors(keys: string[], explicit: Record<string, string> = {}): Record<string, string> {
    const out: Record<string, string> = {};
    const used = new Set<string>();
    for (const k of keys) {
        if (isGreyKey(k)) out[k] = greyFor(k);
        else if (explicit[k]) { out[k] = explicit[k]; used.add(explicit[k]); }
    }
    let slot = 0;
    for (const k of keys) {
        if (out[k]) continue;
        while (slot < PALETTE.length && used.has(PALETTE[slot])) slot++;
        if (process.env.NODE_ENV !== "production" && Object.keys(explicit).length) {
            // A configured chart met a key with no colour: it may borrow another entity's.
            console.warn(`[charts] no fixed colour for "${k}"; using palette slot ${slot}`);
        }
        out[k] = slot < PALETTE.length ? PALETTE[slot] : GREY_OTHER;
        used.add(out[k]);
    }
    return out;
}

/** Display names for API keys. Anything not listed is shown as-is. */
export const LABELS: Record<string, string> = {
    all: "All chains",
    base: "Base",
    polygon: "Polygon",
    arbitrum: "Arbitrum",
    worldchain: "World Chain",
    optimism: "Optimism",
    arbitrum_nova: "Arbitrum Nova",
    celo: "Celo",
    avalanche: "Avalanche",
    bsc: "BNB Chain",
    linea: "Linea",
    ethereum: "Ethereum",
    gnosis: "Gnosis",
    unichain: "Unichain",
    Unknown: "Unknown",
    unlabeled: "Unlabeled",
    other: "Other",
    Other: "Other",
};

export function labelFor(key: string): string {
    if (LABELS[key]) return LABELS[key];
    // Unlabelled contracts: "0x845a…ce57" fits a legend on a phone.
    if (/^0x[0-9a-fA-F]{40}$/.test(key)) return `${key.slice(0, 6)}…${key.slice(-4)}`;
    return key.replace(/_/g, " ");
}

const [BLUE, ORANGE, AQUA, YELLOW, MAGENTA, GREEN, VIOLET, RED] = PALETTE;

/** Chains keep one colour on every chart (stack order follows each config). */
export const CHAIN_COLORS: Record<string, string> = {
    base: BLUE,
    worldchain: ORANGE,
    arbitrum: AQUA,
    bsc: YELLOW,
    optimism: MAGENTA,
    gnosis: GREEN,
    polygon: VIOLET,
    ethereum: RED,
    unichain: ORANGE, // EIP-7702 pages only, where World Chain is never charted
};

/** Infrastructure providers keep one colour across bundler, paymaster and factory pages. */
export const PROVIDER_COLORS: Record<string, string> = {
    alchemy: BLUE,
    pimlico: ORANGE,
    coinbase: AQUA,
    coinbase_smart_wallet: AQUA,
    biconomy: YELLOW,
    particle: MAGENTA,
    thirdweb: GREEN,
    thirdweb_managedaccount: GREEN,
    gelato: VIOLET,
    circle: VIOLET,
    zerodev_kernel: RED,
    safe: RED,
};

/** Ordered categories use one hue, light to dark (each step >= 2:1 on white). */
export const ORDINAL_BLUES = ["#84b9f3", "#257de0", "#0f4a96"];

export const TYPE_COLORS: Record<string, string> = {
    Sponsored: BLUE,
    ERC20: ORANGE,
    "relayed action": BLUE,
    "erc-4337 userop": ORANGE,
    "self-initated txn": AQUA,
    "eoa txn": YELLOW,
};
