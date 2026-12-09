// Which series each chart shows (and in which stack order), with colours from
// the validated palette in lib/charts/palette.ts. Colour follows the entity.
import { CHAIN_COLORS, PROVIDER_COLORS, GREY_UNKNOWN } from "@/lib/charts/palette";

export type LineConfig = {
    dataKey: string;
    stroke: string;
};

export const BUNDLER_LINES: LineConfig[] = [
    { dataKey: "pimlico", stroke: PROVIDER_COLORS["pimlico"] ?? "" },
    { dataKey: "alchemy", stroke: PROVIDER_COLORS["alchemy"] ?? "" },
    { dataKey: "etherspot", stroke: PROVIDER_COLORS["etherspot"] ?? "" },
    { dataKey: "stackup", stroke: PROVIDER_COLORS["stackup"] ?? "" },
    { dataKey: "thirdweb", stroke: PROVIDER_COLORS["thirdweb"] ?? "" },
    { dataKey: "gelato", stroke: PROVIDER_COLORS["gelato"] ?? "" },
    { dataKey: "unipass", stroke: PROVIDER_COLORS["unipass"] ?? "" },
    { dataKey: "candide", stroke: PROVIDER_COLORS["candide"] ?? "" },
    { dataKey: "biconomy", stroke: PROVIDER_COLORS["biconomy"] ?? "" },
    { dataKey: "coinbase", stroke: PROVIDER_COLORS["coinbase"] ?? "" },
    { dataKey: "Unknown", stroke: GREY_UNKNOWN },
    { dataKey: "particle", stroke: PROVIDER_COLORS["particle"] ?? "" },
    { dataKey: "cometh", stroke: PROVIDER_COLORS["cometh"] ?? "" },
];

export const PAYMASTER_LINES: LineConfig[] = [
    { dataKey: "biconomy", stroke: PROVIDER_COLORS["biconomy"] ?? "" },
    { dataKey: "pimlico", stroke: PROVIDER_COLORS["pimlico"] ?? "" },
    { dataKey: "safe", stroke: PROVIDER_COLORS["safe"] ?? "" },
    { dataKey: "stackup", stroke: PROVIDER_COLORS["stackup"] ?? "" },
    { dataKey: "candide", stroke: PROVIDER_COLORS["candide"] ?? "" },
    { dataKey: "alchemy", stroke: PROVIDER_COLORS["alchemy"] ?? "" },
    { dataKey: "blocto", stroke: PROVIDER_COLORS["blocto"] ?? "" },
    { dataKey: "thirdweb", stroke: PROVIDER_COLORS["thirdweb"] ?? "" },
    { dataKey: "coinbase", stroke: PROVIDER_COLORS["coinbase"] ?? "" },
    { dataKey: "Unknown", stroke: GREY_UNKNOWN },
    { dataKey: "circle", stroke: PROVIDER_COLORS["circle"] ?? "" },
    { dataKey: "ambire", stroke: PROVIDER_COLORS["ambire"] ?? "" },
    { dataKey: "nani", stroke: PROVIDER_COLORS["nani"] ?? "" },
];

export const CHAIN_LINES_7702: LineConfig[] = [
    { dataKey: "ethereum", stroke: CHAIN_COLORS["ethereum"] ?? "" },
    { dataKey: "base", stroke: CHAIN_COLORS["base"] ?? "" },
    { dataKey: "bsc", stroke: CHAIN_COLORS["bsc"] ?? "" },
    { dataKey: "gnosis", stroke: CHAIN_COLORS["gnosis"] ?? "" },
    { dataKey: "optimism", stroke: CHAIN_COLORS["optimism"] ?? "" },
    { dataKey: "unichain", stroke: CHAIN_COLORS["unichain"] ?? "" },
    { dataKey: "polygon", stroke: CHAIN_COLORS["polygon"] ?? "" },
    { dataKey: "arbitrum", stroke: CHAIN_COLORS["arbitrum"] ?? "" },
];
