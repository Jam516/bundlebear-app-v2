// DEV ONLY. A fixture server shaped like bundlebear-api, for rendering every
// page locally when the real API is unreachable (e.g. a sandbox).
// Shapes, segment names, date ranges and rough magnitudes come from the real
// API (sampled 2026-12-09); the values are generated and are NOT real data.
// Never point production at this. Usage:
//   node design/charts-redesign/dev-api/server.mjs   (port 4010)
//   BUNDLEBEAR_API_URL=http://localhost:4010 pnpm dev
import http from "node:http";

const DAY = 864e5;
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

const CHAINS = { worldchain: .446, base: .261, polygon: .162, bsc: .06, arbitrum: .026, ethereum: .019, optimism: .008, celo: .007, gnosis: .004, arbitrum_nova: .004, linea: .002, avalanche: .002 };
const CHAINS_7702 = { bsc: .5, ethereum: .14, base: .13, polygon: .1, arbitrum: .05, optimism: .03, gnosis: .02, unichain: .01 };
const BUNDLERS = { alchemy: .53, Unknown: .16, pimlico: .12, coinbase: .09, thirdweb: .03, biconomy: .01, particle: .006, TokenPocket: .004, gelato: .003, Send: .002, cometh: .002, stackup: .001, candide: .001, etherspot: .0005, "defi.app": .0002, unipass: .0001 };
const PAYMASTERS = { alchemy: .45, "No paymaster": .22, Unknown: .14, coinbase: .09, pimlico: .07, thirdweb: .02, biconomy: .008, circle: .004, particle: .002, send: .001, cometh: .001, candide: .0005, ambire: .0005, stackup: .0003, blocto: .0002, nani: .0001, etherspot: .0001 };
const PM_TYPES = { unlabeled: .69, Sponsored: .23, ERC20: .08 };
const ENGAGE = { "01 UserOp": .54, "02-10 UserOps": .38, "More than 10 UserOps": .08 };
const APPS = { Safe4337Module: .4, Other: .3, $USDC: .08, "$BSC-USD": .05, $USDT: .03, "0x845adb2c711129d4f3966735ed98a9f09fc4ce57": .06, Lifi: .01, "Zora Coin Factory": .02, Blocklords: .02, Piggybox: .01 };
const AUTH = { "Simple 7702Account": .3, "Coinbase Wallet": .1, Zerodev: .1, TokenPocket: .1, other: .15, Trustwallet: .05, Alchemy: .03, "MetaMask Delegator": .07, "0x6c35fbcf24e57e5aa2e3aa2ca82e052499d02cf8": .05, "0x8da00456ffc3a0ba1a69d359ad1447b88a4285b0": .03, Crime: .02 };
const PROVIDERS = { "factory - coinbase_smart_wallet": .25, "eip7702 - Simple 7702Account": .2, "eip7702 - Trustwallet": .15, "factory - alchemy": .12, "factory - safe": .08, "eip7702 - MetaMask": .07, "factory - thirdweb": .05, "factory - zerodev_kernel": .04, "eip7702 - Coinbase": .02, "factory - biconomy": .02 };
const TXN_TYPES = { "relayed action": .56, "eoa txn": .36, "self-initated txn": .06, "erc-4337 userop": .02 };
const FACTORIES = { alchemy: .3, coinbase_smart_wallet: .2, simpleaccount: .12, zerodev_kernel: .1, biconomy: .08, thirdweb_managedaccount: .06, circle: .04, safe: .04, Unknown: .06 };

function dates(start, timeframe, end = "2026-12-07") {
    const out = [];
    let d = new Date(start + "T00:00:00Z");
    const e = new Date((timeframe === "day" ? "2026-12-09" : end) + "T00:00:00Z");
    if (timeframe === "month") d = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1));
    while (d <= e) {
        out.push(d.toISOString().slice(0, 10));
        if (timeframe === "day") d = new Date(d.getTime() + DAY);
        else if (timeframe === "week") d = new Date(d.getTime() + 7 * DAY);
        else d = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1));
    }
    return out;
}

function scaleFor(tf) { return tf === "day" ? 1 / 7 : tf === "month" ? 4.3 : 1; }

// A smooth random walk so charts have a believable shape.
function walk(n, peak) {
    const v = []; let x = 0.5;
    for (let i = 0; i < n; i++) { x = Math.max(0.15, Math.min(1, x + (rnd() - 0.48) * 0.08)); v.push(x * peak); }
    return v;
}

function seg(start, tf, segs, field, segCol, peak, { signed = false, extra = {}, partialLast = true, end } = {}) {
    const ds = dates(start, tf, end);
    const tot = walk(ds.length, peak * scaleFor(tf));
    const rows = [];
    ds.forEach((d, i) => {
        for (const [k, s] of Object.entries(segs)) {
            let v = tot[i] * s * (0.7 + rnd() * 0.6);
            if (signed) v = v * (rnd() < 0.35 ? -0.6 : 1);
            if (partialLast && i === ds.length - 1) v *= 0.25;
            if (Math.abs(v) < 0.5 && !signed) continue;
            rows.push({ [segCol]: k, DATE: d, [field]: signed ? Math.round(v * 100) / 100 : Math.round(v), ...extra });
        }
    });
    return rows;
}

function single(start, tf, field, peak, { pct = false, asString = false, end } = {}) {
    const ds = dates(start, tf, end);
    const v = walk(ds.length, pct ? peak : peak * scaleFor(tf));
    return ds.map((d, i) => ({ DATE: d, [field]: asString ? v[i].toFixed(6) : pct ? Math.round(v[i] * 100) / 100 : Math.round(v[i]) }));
}

function filterChain(segs, chain) {
    return chain && chain !== "all" ? null : segs;
}

const routes = {
    overview: ({ chain, timeframe: tf }) => {
        const c = filterChain(CHAINS, chain);
        const one = (field, peak, start, extra) => c ? seg(start, tf, c, field, "CHAIN", peak, extra) : single(start, tf, field, peak * 0.3).map(r => ({ ...r, CHAIN: chain }));
        return {
            accounts: [{ NUM_ACCOUNTS: 74828466 }], userops: [{ NUM_USEROPS: 1394114948 }], transactions: [{ NUM_TXNS: 928279978 }], paymaster_spend: [{ GAS_SPENT: 16047652 }],
            monthly_active_accounts: one("NUM_ACCOUNTS", 2.6e6, "2024-07-29"),
            monthly_userops: one("NUM_USEROPS", 2.0e7, "2024-11-25"),
            monthly_bundler_revenue: c ? seg("2024-12-02", tf, c, "REVENUE", "CHAIN", 9e4, { signed: true }) : single("2024-12-02", tf, "REVENUE", 3e4),
            monthly_paymaster_spend: one("GAS_SPENT", 2.2e5, "2024-12-02"),
            accounts_by_category: seg("2024-07-29", tf, ENGAGE, "NUM_ACCOUNTS", "CATEGORY", 2.4e6, { extra: { CHAIN: chain || "all", TIMEFRAME: tf } }),
        };
    },
    bundler: ({ timeframe: tf }) => ({
        leaderboard: Object.entries(BUNDLERS).map(([k, s]) => ({ BUNDLER_NAME: k, NUM_USEROPS: Math.round(1.5e9 * s), NUM_TXNS: Math.round(9e8 * s * (0.6 + rnd() * 0.5)), REVENUE: Math.round((rnd() - 0.4) * 2e6 * s * 100) / 100 })),
        userops_chart: seg("2024-04-01", tf, BUNDLERS, "NUM_USEROPS", "BUNDLER_NAME", 2.4e7),
        revenue_chart: seg("2024-04-01", tf, BUNDLERS, "REVENUE", "BUNDLER_NAME", 1.5e5, { signed: true }),
        accounts_chart: seg("2024-04-01", tf, BUNDLERS, "NUM_ACCOUNTS", "BUNDLER_NAME", 2.2e6),
        frontrun_chart: seg("2024-04-01", tf, Object.fromEntries(Object.entries(BUNDLERS).slice(0, 8)), "NUM_BUNDLES", "BUNDLER_NAME", 3.8e5),
        frontrun_pct_chart: single("2023-03-13", tf, "PCT_FRONTRUN", 4, { pct: true, asString: true }),
        multi_userop_chart: single("2024-04-01", tf, "PCT_MULTI_USEROP", 9, { pct: true, asString: true }),
    }),
    paymaster: ({ timeframe: tf }) => ({
        leaderboard: Object.entries(PAYMASTERS).filter(([k]) => k !== "No paymaster").map(([k, s]) => ({ PAYMASTER_NAME: k, NUM_USEROPS: Math.round(1.2e9 * s), GAS_SPENT: Math.round(7e6 * s * (0.5 + rnd()) * 100) / 100 })),
        userops_chart: seg("2024-04-01", tf, PAYMASTERS, "NUM_USEROPS", "PAYMASTER_NAME", 2.3e7),
        accounts_chart: seg("2024-04-01", tf, PAYMASTERS, "NUM_ACCOUNTS", "PAYMASTER_NAME", 2.2e6),
        spend_chart: seg("2024-04-01", tf, PAYMASTERS, "GAS_SPENT", "PAYMASTER_NAME", 2.8e5),
        spend_type_chart: seg("2024-04-01", tf, PM_TYPES, "GAS_SPENT", "PAYMASTER_TYPE", 2.7e5),
    }),
    apps: ({ timeframe: tf }) => ({
        leaderboard: Object.entries(APPS).filter(([k]) => k !== "Other").map(([k, s]) => ({ PROJECT: k, NUM_UNIQUE_SENDERS: Math.round(2e7 * s), NUM_OPS: Math.round(9e8 * s) })),
        usage_chart: seg("2026-06-01", tf, APPS, "NUM_UNIQUE_SENDERS", "PROJECT", 1.2e6),
        ops_chart: seg("2026-06-01", tf, APPS, "NUM_OPS", "PROJECT", 6.6e6),
    }),
    account_deployer: ({ timeframe: tf }) => ({
        leaderboard: Object.entries(FACTORIES).map(([k, s]) => ({ DEPLOYER_NAME: k, NUM_ACCOUNTS: Math.round(5e7 * s) })),
        accounts_chart: seg("2024-04-01", tf, FACTORIES, "NUM_ACCOUNTS", "FACTORY_NAME", 1.5e6),
        deployments_chart: seg("2024-04-01", tf, FACTORIES, "NUM_ACCOUNTS", "DEPLOYER_NAME", 3e5),
    }),
    "erc4337-activation": ({ timeframe: tf }) => ({
        new_users_chain_chart: seg("2025-03-31", tf, CHAINS, "NUM_ACCOUNTS", "CHAIN", 1.3e6),
        new_users_provider_chart: seg("2025-12-01", tf, PROVIDERS, "NUM_ACCOUNTS", "PROVIDER", 1e6),
    }),
    "eip7702-overview": ({ timeframe: tf }) => ({
        stat_live_smart_wallets: [{ LIVE_SMART_WALLETS: 79805059 }], stat_authorizations: [{ NUM_AUTHORIZATIONS: 291996809 }], stat_set_code_txns: [{ NUM_SET_CODE_TXNS: 125069539 }],
        live_smart_wallets_chart: seg("2025-03-20", "day", CHAINS_7702, "LIVE_SMART_WALLETS", "CHAIN", 4.7e7 * 7, { partialLast: false, end: "2026-12-06" }),
        live_authorized_contracts_chart: seg("2025-03-20", "day", CHAINS_7702, "LIVE_AUTHORIZED_CONTRACTS", "CHAIN", 6.7e3 * 7, { partialLast: false, end: "2026-12-06" }),
        active_smart_wallets_chart: seg("2025-03-17", tf, CHAINS_7702, "ACTIVE_ACCOUNTS", "CHAIN", 5e6),
        authorizations_chart: seg("2025-03-17", tf, CHAINS_7702, "NUM_AUTHORIZATIONS", "CHAIN", 5.1e6),
        set_code_chart: seg("2025-03-17", tf, CHAINS_7702, "NUM_SET_CODE_TXNS", "CHAIN", 2e6),
        smart_wallet_actions: seg("2025-03-17", tf, CHAINS_7702, "NUM_ACTIONS", "CHAIN", 3.3e8),
        smart_wallet_actions_type: seg("2025-03-17", tf, TXN_TYPES, "NUM_ACTIONS", "TYPE", 3.1e8),
    }),
    "eip7702-apps": ({ timeframe: tf }) => ({
        usage_chart: seg("2026-01-26", tf, { other: .4, "$BSC-USD": .2, ...Object.fromEntries(Object.entries(AUTH).slice(0, 10)) }, "NUM_UNIQUE_SENDERS", "PROJECT", 5.3e6),
        noncrime_usage_chart: seg("2026-01-26", tf, { "$BSC-USD": .3, ...Object.fromEntries(Object.entries(AUTH).slice(0, 9)) }, "NUM_UNIQUE_SENDERS", "PROJECT", 6e6),
    }),
    "eip7702-authorized-contracts": () => ({
        leaderboard: Object.entries(AUTH).map(([k, s]) => ({ AUTHORIZED_CONTRACT: k, NUM_WALLETS: Math.round(2.7e7 * s) })),
        live_smart_wallets_chart: seg("2025-03-20", "day", AUTH, "NUM_WALLETS", "AUTHORIZED_CONTRACT", 4.5e7 * 7, { partialLast: false, end: "2026-12-06" }),
    }),
    "eip7702-x-erc4337": ({ timeframe: tf }) => ({
        eip7702_x_erc4337_accounts: seg("2026-06-22", tf, AUTH, "NUM_ACCOUNTS", "AUTHORIZED_CONTRACT", 2.3e5),
        eip7702_x_erc4337_userops: seg("2026-06-22", tf, AUTH, "NUM_USEROPS", "AUTHORIZED_CONTRACT", 1.6e6),
        eip7702_x_erc4337_app_userops: seg("2025-05-05", tf, APPS, "NUM_USEROPS", "PROJECT", 2.8e6),
        eip7702_x_erc4337_actions_pct: single("2025-05-05", tf, "PCT_USEROP_ACTIONS", 3, { pct: true, asString: true }),
        eip7702_x_erc4337_userops_pct: single("2025-05-05", tf, "PCT_EIP7702_USEROPS", 0.05, { pct: true, asString: true }),
        eip7702_x_erc4337_userops_gascost_pct: single("2025-05-05", tf, "PCT_EIP7702_ACTUALGASCOST", 26, { pct: true }),
    }),
    "quantum-safe-overview": () => ({
        balances_chart: [
            { CATEGORY: "exposed", CATEGORY_LABEL: "Exposed", IS_SAFE: false, NUM_WALLETS: 1049500617, PCT_BALANCE: 0.74, USD_BALANCE: 245239148028.47 },
            { CATEGORY: "bunker", CATEGORY_LABEL: "Bunker", IS_SAFE: true, NUM_WALLETS: 70032109, PCT_BALANCE: 0.26, USD_BALANCE: 84879959921.8 },
        ],
        balances_breakdown: ["<1", "1-10", "10-100", "100-1000", "1000-10000", "10000-100000", "100000-1000000", ">=1000000"].map((b, i) => ({ BALANCE_BUCKET: b, SAFE_PCT: 0.07 + i * 0.03, EXPOSED_PCT: 0.93 - i * 0.03, SHARE_OF_SAFE_PCT: i === 7 ? 0.77 : 0.03, NUM_WALLETS: 9e8 / (i + 1) ** 2, TOTAL_USD: 5e7 * 10 ** (i / 2) })),
        top_wallets: Array.from({ length: 10 }, (_, i) => ({ WALLET_RANK: i + 1, ADDRESS: "0x" + Math.floor(rnd() * 1e16).toString(16).padStart(40, "0"), LABEL: i % 3 === 1 ? `OKX ${9 + i}` : null, USD_BALANCE: Math.round(1.3e10 / (i + 1) ** 1.5), CATEGORY: "bunker", CATEGORY_LABEL: "Bunker" })),
    }),
};

http.createServer((req, res) => {
    const u = new URL(req.url, "http://x");
    const name = u.pathname.slice(1);
    const fn = routes[name];
    if (!fn) { res.writeHead(404); return res.end("{}"); }
    seed = [...(name + u.search)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 2147483647, 7) || 7;
    const body = JSON.stringify(fn(Object.fromEntries(u.searchParams)));
    res.writeHead(200, { "content-type": "application/json" });
    res.end(body);
}).listen(4010, () => console.log("dev fixture API on :4010 (generated data, not real)"));
