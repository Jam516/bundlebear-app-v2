// Shared helpers for the chart wrappers that keep the old component names and
// props, so every page and research post moves to the new kit unchanged.
import type { Row } from "@/lib/charts/series";

export const SEGMENT_NOUNS: Record<string, string> = {
    CHAIN: "chain",
    BUNDLER_NAME: "bundler",
    PAYMASTER_NAME: "paymaster",
    PAYMASTER_TYPE: "type",
    FACTORY_NAME: "factory",
    DEPLOYER_NAME: "factory",
    CATEGORY: "UserOps made",
    PROJECT: "app",
    PROVIDER: "provider",
    AUTHORIZED_CONTRACT: "contract",
    TYPE: "type",
    TXN_TYPE: "type",
};

export function nounFor(segment?: string) {
    if (!segment) return undefined;
    return SEGMENT_NOUNS[segment] ?? segment.toLowerCase().replace(/_name$/, "").replace(/_/g, " ");
}

/** Named keys of a config: only entries with a fixed colour. The rest fold into
 *  "Other", so an entity never borrows another entity's colour. */
export function configKeys(config?: { dataKey: string; fill?: string; stroke?: string }[]) {
    if (!config || !config.length) return undefined;
    const named = config.filter(c => c.fill || c.stroke).map(c => c.dataKey);
    return named.length ? named : config.map(c => c.dataKey);
}

export function configColors(config?: { dataKey: string; fill?: string; stroke?: string }[]) {
    const out: Record<string, string> = {};
    for (const c of config ?? []) {
        const col = c.fill || c.stroke;
        if (col) out[c.dataKey] = col;
    }
    return out;
}

export type AnyRows = Row[] | undefined | null;

/** Counts of distinct things (accounts, senders, users, contracts) can't be
 *  summed across chains or apps: the same wallet would count more than once.
 *  Volumes (UserOps, txns, USD) can. */
export function isAdditive(measure?: string, segment?: string) {
    // Engagement buckets (1 UserOp, 2-10, more than 10) don't overlap, so they add up.
    // So do deployments by factory: every account is deployed once, by one factory.
    // (Active accounts by factory are left non-additive: a wallet active on two
    // chains may count once per chain in the all-chain series.)
    if (segment === "CATEGORY" || segment === "DEPLOYER_NAME") return true;
    return !/ACCOUNT|SENDER|ACTIVE|WALLET|USER(?!OP)|UNIQUE|CONTRACT/i.test(measure ?? "");
}
