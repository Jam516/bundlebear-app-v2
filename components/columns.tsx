"use client"

import { ColumnDef, Column, CellContext } from "@tanstack/react-table"
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react"
import { formatShort, formatFull } from "@/lib/charts/format"

// ---------------------------------------------------------------------------
// Shared header and cell renderers. Numbers are right-aligned and tabular; the
// sort control never changes the column's width; negative values use a minus
// sign in plain ink (colour is not used for direction).
// ---------------------------------------------------------------------------

type NumKind = "number" | "usd" | "usd2" | "pct100"

export type ColumnMeta = { numeric?: boolean; bar?: boolean }

export function SortHeader<T>({ column, label }: { column: Column<T, unknown>; label: string }) {
    const s = column.getIsSorted()
    const Icon = s === "asc" ? ArrowUp : s === "desc" ? ArrowDown : ArrowUpDown
    return (
        <button
            type="button"
            className="bb-sort"
            data-active={s ? "true" : undefined}
            onClick={() => column.toggleSorting(s !== "desc")}
        >
            <span>{label}</span>
            <Icon aria-hidden="true" className="bb-sort-icon" />
        </button>
    )
}

function fmt(v: number, kind: NumKind, short: boolean) {
    if (!Number.isFinite(v)) return "–"
    if (kind === "pct100") return `${(v * 100).toFixed(v * 100 > 0 && v * 100 < 0.1 ? 3 : 1)}%`
    const body = short ? formatShort(Math.abs(v)) : formatFull(Math.abs(v), kind === "usd2" ? 2 : 0)
    const sign = v < 0 && /[1-9]/.test(body) ? "−" : ""
    return kind === "usd" || kind === "usd2" ? `${sign}$${body}` : `${sign}${body}`
}

export function NumberCell<T>({ ctx, kind = "number" }: { ctx: CellContext<T, unknown>; kind?: NumKind }) {
    const v = Number(ctx.getValue() ?? 0)
    const meta = ctx.column.columnDef.meta as ColumnMeta | undefined
    const max = (ctx.table.options.meta as { max?: Record<string, number> } | undefined)?.max?.[ctx.column.id]
    const full = fmt(v, kind, false)
    const short = fmt(v, kind, true)
    return (
        <div className="bb-num">
            {meta?.bar && max ? (
                <span className="bb-share" aria-hidden="true">
                    <i style={{ width: `${Math.max(0, (v / max) * 100)}%` }} />
                </span>
            ) : null}
            {short !== full ? (
                <>
                    <span className="bb-n-full">{full}</span>
                    <span className="bb-n-short" title={full}>{short}</span>
                </>
            ) : (
                <span>{full}</span>
            )}
        </div>
    )
}

function num<T>(key: keyof T & string, label: string, kind: NumKind = "number", opts: { bar?: boolean; sortable?: boolean } = {}): ColumnDef<T> {
    return {
        accessorKey: key,
        meta: { numeric: true, bar: opts.bar } satisfies ColumnMeta,
        enableSorting: opts.sortable !== false,
        sortingFn: (a, b, id) => Number(a.getValue(id) ?? 0) - Number(b.getValue(id) ?? 0),
        header: opts.sortable === false ? label : ({ column }) => <SortHeader column={column} label={label} />,
        cell: ctx => <NumberCell ctx={ctx} kind={kind} />,
    }
}

function text<T>(key: keyof T & string, label: string): ColumnDef<T> {
    return { accessorKey: key, header: label }
}

// ---------------------------------------------------------------------------

export type Bundler = {
    BUNDLER_NAME: string
    NUM_USEROPS: number
    NUM_TXNS: number
    REVENUE: number
}

export const bundlercolumns: ColumnDef<Bundler>[] = [
    text("BUNDLER_NAME", "Bundler"),
    num("NUM_USEROPS", "UserOps bundled", "number", { bar: true }),
    num("NUM_TXNS", "Bundle txns"),
    num("REVENUE", "On-chain revenue", "usd2"),
]

export type Paymaster = {
    PAYMASTER_NAME: string
    NUM_USEROPS: number
    GAS_SPENT: number
}

export const paymastercolumns: ColumnDef<Paymaster>[] = [
    text("PAYMASTER_NAME", "Paymaster"),
    num("NUM_USEROPS", "UserOps served", "number", { bar: true }),
    num("GAS_SPENT", "Gas spend", "usd2"),
]

export type Deployer = {
    DEPLOYER_NAME: string
    NUM_ACCOUNTS: number
}

export const deployercolumns: ColumnDef<Deployer>[] = [
    text("DEPLOYER_NAME", "Account deployer"),
    num("NUM_ACCOUNTS", "Accounts deployed", "number", { bar: true }),
]

export type Apps = {
    PROJECT: string
    NUM_UNIQUE_SENDERS: number
    NUM_OPS: number
}

export const appcolumns: ColumnDef<Apps>[] = [
    text("PROJECT", "Project"),
    num("NUM_UNIQUE_SENDERS", "Users", "number", { bar: true }),
    num("NUM_OPS", "UserOps"),
]

export type PaymasterMin = {
    PAYMASTER_NAME: string
    GAS_SPENT: number
}

export const paymastermincolumns: ColumnDef<PaymasterMin>[] = [
    text("PAYMASTER_NAME", "Paymaster"),
    num("GAS_SPENT", "Gas spend", "usd2", { bar: true }),
]

export type AuthContracts = {
    AUTHORIZED_CONTRACT: string
    NUM_WALLETS: number
}

export const authcontractcolumns: ColumnDef<AuthContracts>[] = [
    text("AUTHORIZED_CONTRACT", "Authorized contract"),
    num("NUM_WALLETS", "Live smart accounts", "number", { bar: true }),
]

export type Overlap4337Contract = {
    AUTHORIZED_CONTRACT: string
    NUM_WALLETS: number
}

export const overlap4337columns: ColumnDef<Overlap4337Contract>[] = [
    text("AUTHORIZED_CONTRACT", "Authorized contract"),
    num("NUM_WALLETS", "EIP-7702 accounts that made UserOps", "number", { bar: true, sortable: false }),
]

export type TransactingContract = {
    AUTHORIZED_CONTRACT: string
    NUM_WALLETS: number
}

export const transactingcontractcolumns: ColumnDef<TransactingContract>[] = [
    text("AUTHORIZED_CONTRACT", "Authorized contract"),
    num("NUM_WALLETS", "Transacting wallets (5+ actions)", "number", { bar: true, sortable: false }),
]

export type QuantumSafeBucket = {
    BALANCE_BUCKET: string
    SAFE_PCT: number
    EXPOSED_PCT: number
    SHARE_OF_SAFE_PCT: number
}

export const quantumsafebucketcolumns: ColumnDef<QuantumSafeBucket>[] = [
    {
        accessorKey: "BALANCE_BUCKET",
        header: "Balance (USD)",
        cell: ({ row }) => bucketLabel(String(row.getValue("BALANCE_BUCKET") ?? "")),
    },
    num("SAFE_PCT", "Safe % of Balance", "pct100", { sortable: false }),
    num("EXPOSED_PCT", "Exposed % of Balance", "pct100", { sortable: false }),
    num("SHARE_OF_SAFE_PCT", "Share of safe", "pct100", { sortable: false }),
]

export type QuantumSafeTopWallet = {
    WALLET_RANK: number
    ADDRESS: string
    LABEL: string | null
    USD_BALANCE: number
}

function shortAddress(a: string) {
    return a && a.length > 14 ? `${a.slice(0, 6)}…${a.slice(-4)}` : a
}

export const quantumsafetopwalletcolumns: ColumnDef<QuantumSafeTopWallet>[] = [
    { accessorKey: "WALLET_RANK", header: "#", meta: { numeric: true } satisfies ColumnMeta },
    {
        accessorKey: "ADDRESS",
        header: "Address",
        cell: ({ row, table }) => {
            const a = String(row.getValue("ADDRESS") ?? "")
            const base = (table.options.meta as { linkBase?: string } | undefined)?.linkBase
            const body = (
                <>
                    <span className="bb-n-full">{a}</span>
                    <span className="bb-n-short">{shortAddress(a)}</span>
                </>
            )
            return base && /^0x[0-9a-fA-F]{40}$/.test(a) ? (
                <a className="bb-link font-mono text-[12.5px]" href={`${base}${a}`} target="_blank" rel="noreferrer" title={`${a} on the block explorer`}>
                    {body}
                </a>
            ) : (
                <span className="font-mono text-[12.5px]" title={a}>{body}</span>
            )
        },
    },
    {
        accessorKey: "LABEL",
        header: "Label",
        cell: ({ row }) => <span className={row.getValue("LABEL") ? undefined : "text-muted-foreground"}>{(row.getValue("LABEL") as string | null) ?? "–"}</span>,
    },
    num("USD_BALANCE", "Balance", "usd", { bar: true, sortable: false }),
]

/** API bucket strings ("10000-100000", ">=1000000") as "$10k–$100k", "$1M+". */
export function bucketLabel(b: string): string {
    const usd = (x: string) => `$${formatShort(Number(x))}`
    let m = b.match(/^>=?\s*([\d.]+)$/)
    if (m) return `${usd(m[1])}+`
    m = b.match(/^<=?\s*([\d.]+)$/)
    if (m) return `Under ${usd(m[1])}`
    m = b.match(/^([\d.]+)\s*-\s*([\d.]+)$/)
    if (m) return `${usd(m[1])}–${usd(m[2])}`
    return b
}
