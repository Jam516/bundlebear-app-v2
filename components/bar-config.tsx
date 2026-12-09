// Which series each chart shows (and in which stack order), with colours from
// the validated palette in lib/charts/palette.ts. Colour follows the entity.
import { CHAIN_COLORS, PROVIDER_COLORS, TYPE_COLORS, ORDINAL_BLUES, GREY_UNKNOWN } from "@/lib/charts/palette";

export type BarConfig = {
    dataKey: string;
    fill: string;
};

export const BUNDLER_BARS: BarConfig[] = [
    { dataKey: "alchemy", fill: PROVIDER_COLORS["alchemy"] ?? "" },
    { dataKey: "pimlico", fill: PROVIDER_COLORS["pimlico"] ?? "" },
    { dataKey: "coinbase", fill: PROVIDER_COLORS["coinbase"] ?? "" },
    { dataKey: "biconomy", fill: PROVIDER_COLORS["biconomy"] ?? "" },
    { dataKey: "particle", fill: PROVIDER_COLORS["particle"] ?? "" },
    { dataKey: "stackup", fill: PROVIDER_COLORS["stackup"] ?? "" },
    { dataKey: "thirdweb", fill: PROVIDER_COLORS["thirdweb"] ?? "" },
    { dataKey: "gelato", fill: PROVIDER_COLORS["gelato"] ?? "" },
    { dataKey: "Send", fill: PROVIDER_COLORS["Send"] ?? "" },
    { dataKey: "cometh", fill: PROVIDER_COLORS["cometh"] ?? "" },
    { dataKey: "candide", fill: PROVIDER_COLORS["candide"] ?? "" },
    { dataKey: "etherspot", fill: PROVIDER_COLORS["etherspot"] ?? "" },
    { dataKey: "unipass", fill: PROVIDER_COLORS["unipass"] ?? "" },
    { dataKey: "Unknown", fill: GREY_UNKNOWN },
];

export const PAYMASTER_BARS: BarConfig[] = [
    { dataKey: "pimlico", fill: PROVIDER_COLORS["pimlico"] ?? "" },
    { dataKey: "biconomy", fill: PROVIDER_COLORS["biconomy"] ?? "" },
    { dataKey: "alchemy", fill: PROVIDER_COLORS["alchemy"] ?? "" },
    { dataKey: "stackup", fill: PROVIDER_COLORS["stackup"] ?? "" },
    { dataKey: "coinbase", fill: PROVIDER_COLORS["coinbase"] ?? "" },
    { dataKey: "particle", fill: PROVIDER_COLORS["particle"] ?? "" },
    { dataKey: "circle", fill: PROVIDER_COLORS["circle"] ?? "" },
    { dataKey: "blocto", fill: PROVIDER_COLORS["blocto"] ?? "" },
    { dataKey: "thirdweb", fill: PROVIDER_COLORS["thirdweb"] ?? "" },
    { dataKey: "candide", fill: PROVIDER_COLORS["candide"] ?? "" },
    { dataKey: "send", fill: PROVIDER_COLORS["send"] ?? "" },
    { dataKey: "cometh", fill: PROVIDER_COLORS["cometh"] ?? "" },
    { dataKey: "ambire", fill: PROVIDER_COLORS["ambire"] ?? "" },
    { dataKey: "nani", fill: PROVIDER_COLORS["nani"] ?? "" },
    { dataKey: "etherspot", fill: PROVIDER_COLORS["etherspot"] ?? "" },
    { dataKey: "Unknown", fill: GREY_UNKNOWN },
];

export const PAYMASTER_TYPE_BARS: BarConfig[] = [
    { dataKey: "Sponsored", fill: TYPE_COLORS["Sponsored"] ?? "" },
    { dataKey: "ERC20", fill: TYPE_COLORS["ERC20"] ?? "" },
    { dataKey: "unlabeled", fill: GREY_UNKNOWN },
];

export const CHAIN_BARS: BarConfig[] = [
    { dataKey: "base", fill: CHAIN_COLORS["base"] ?? "" },
    { dataKey: "polygon", fill: CHAIN_COLORS["polygon"] ?? "" },
    { dataKey: "arbitrum", fill: CHAIN_COLORS["arbitrum"] ?? "" },
    { dataKey: "worldchain", fill: CHAIN_COLORS["worldchain"] ?? "" },
    { dataKey: "optimism", fill: CHAIN_COLORS["optimism"] ?? "" },
    { dataKey: "arbitrum_nova", fill: CHAIN_COLORS["arbitrum_nova"] ?? "" },
    { dataKey: "celo", fill: CHAIN_COLORS["celo"] ?? "" },
    { dataKey: "avalanche", fill: CHAIN_COLORS["avalanche"] ?? "" },
    { dataKey: "bsc", fill: CHAIN_COLORS["bsc"] ?? "" },
    { dataKey: "linea", fill: CHAIN_COLORS["linea"] ?? "" },
    { dataKey: "ethereum", fill: CHAIN_COLORS["ethereum"] ?? "" },
    { dataKey: "gnosis", fill: CHAIN_COLORS["gnosis"] ?? "" },
];

export const ENGAGEMENT_BARS: BarConfig[] = [
    { dataKey: "01 UserOp", fill: ORDINAL_BLUES[0] },
    { dataKey: "02-10 UserOps", fill: ORDINAL_BLUES[1] },
    { dataKey: "More than 10 UserOps", fill: ORDINAL_BLUES[2] },
];

export const FACTORY_BARS: BarConfig[] = [
    { dataKey: "alchemy", fill: PROVIDER_COLORS["alchemy"] ?? "" },
    { dataKey: "zerodev_kernel", fill: PROVIDER_COLORS["zerodev_kernel"] ?? "" },
    { dataKey: "simpleaccount", fill: PROVIDER_COLORS["simpleaccount"] ?? "" },
    { dataKey: "biconomy", fill: PROVIDER_COLORS["biconomy"] ?? "" },
    { dataKey: "lumx", fill: PROVIDER_COLORS["lumx"] ?? "" },
    { dataKey: "coinbase_smart_wallet", fill: PROVIDER_COLORS["coinbase_smart_wallet"] ?? "" },
    { dataKey: "thirdweb_managedaccount", fill: PROVIDER_COLORS["thirdweb_managedaccount"] ?? "" },
    { dataKey: "thirdweb_default", fill: PROVIDER_COLORS["thirdweb_default"] ?? "" },
    { dataKey: "circle", fill: PROVIDER_COLORS["circle"] ?? "" },
    { dataKey: "kresus_vault", fill: PROVIDER_COLORS["kresus_vault"] ?? "" },
    { dataKey: "nani", fill: PROVIDER_COLORS["nani"] ?? "" },
    { dataKey: "etherspot", fill: PROVIDER_COLORS["etherspot"] ?? "" },
    { dataKey: "candide", fill: PROVIDER_COLORS["candide"] ?? "" },
    { dataKey: "ambire", fill: PROVIDER_COLORS["ambire"] ?? "" },
    { dataKey: "banana", fill: PROVIDER_COLORS["banana"] ?? "" },
    { dataKey: "fun.xyz", fill: PROVIDER_COLORS["fun.xyz"] ?? "" },
    { dataKey: "Unknown", fill: GREY_UNKNOWN },
];

export const CHAIN_BARS_7702: BarConfig[] = [
    { dataKey: "ethereum", fill: CHAIN_COLORS["ethereum"] ?? "" },
    { dataKey: "bsc", fill: CHAIN_COLORS["bsc"] ?? "" },
    { dataKey: "base", fill: CHAIN_COLORS["base"] ?? "" },
    { dataKey: "optimism", fill: CHAIN_COLORS["optimism"] ?? "" },
    { dataKey: "arbitrum", fill: CHAIN_COLORS["arbitrum"] ?? "" },
    { dataKey: "unichain", fill: CHAIN_COLORS["unichain"] ?? "" },
    { dataKey: "polygon", fill: CHAIN_COLORS["polygon"] ?? "" },
    { dataKey: "gnosis", fill: CHAIN_COLORS["gnosis"] ?? "" },
];

export const TXN_TYPE_BARS_7702: BarConfig[] = [
    { dataKey: "relayed action", fill: TYPE_COLORS["relayed action"] ?? "" },
    { dataKey: "erc-4337 userop", fill: TYPE_COLORS["erc-4337 userop"] ?? "" },
    { dataKey: "self-initated txn", fill: TYPE_COLORS["self-initated txn"] ?? "" },
    { dataKey: "eoa txn", fill: TYPE_COLORS["eoa txn"] ?? "" },
];
