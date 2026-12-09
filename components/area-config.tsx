// Which series each chart shows (and in which stack order), with colours from
// the validated palette in lib/charts/palette.ts. Colour follows the entity.
import { CHAIN_COLORS, PROVIDER_COLORS, GREY_UNKNOWN } from "@/lib/charts/palette";

export type BarConfig = {
    dataKey: string;
    fill: string;
    stroke: string;
};

export const CHAIN_AREAS_7702: BarConfig[] = [
    { dataKey: "ethereum", fill: CHAIN_COLORS["ethereum"] ?? "", stroke: CHAIN_COLORS["ethereum"] ?? "" },
    { dataKey: "bsc", fill: CHAIN_COLORS["bsc"] ?? "", stroke: CHAIN_COLORS["bsc"] ?? "" },
    { dataKey: "base", fill: CHAIN_COLORS["base"] ?? "", stroke: CHAIN_COLORS["base"] ?? "" },
    { dataKey: "optimism", fill: CHAIN_COLORS["optimism"] ?? "", stroke: CHAIN_COLORS["optimism"] ?? "" },
    { dataKey: "arbitrum", fill: CHAIN_COLORS["arbitrum"] ?? "", stroke: CHAIN_COLORS["arbitrum"] ?? "" },
    { dataKey: "unichain", fill: CHAIN_COLORS["unichain"] ?? "", stroke: CHAIN_COLORS["unichain"] ?? "" },
    { dataKey: "polygon", fill: CHAIN_COLORS["polygon"] ?? "", stroke: CHAIN_COLORS["polygon"] ?? "" },
    { dataKey: "gnosis", fill: CHAIN_COLORS["gnosis"] ?? "", stroke: CHAIN_COLORS["gnosis"] ?? "" },
];
