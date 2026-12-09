"use client"

import * as React from "react"
import Link from "next/link"
import {
    ColumnDef,
    SortingState,
    flexRender,
    getCoreRowModel,
    getSortedRowModel,
    useReactTable,
} from "@tanstack/react-table"
import type { ColumnMeta } from "@/components/columns"
import { isGreyKey } from "@/lib/charts/palette"

interface DataTableProps<TData, TValue> {
    columns: ColumnDef<TData, TValue>[]
    data: TData[]
    entity: boolean
    /** Show a rank number before the first column (leaderboards). */
    rank?: boolean
    /** What the table covers (window, scope, ranking), shown above it. */
    caption?: string
    /** Address cells link to this URL prefix (a block explorer). */
    linkBase?: string
}

// One table style for every leaderboard: right-aligned tabular numbers, a
// sticky first column, inline share bars on the main metric, and sideways
// scrolling inside the card only (never the page).
export function DataTable<TData, TValue>({ columns, data, entity, rank, caption, linkBase }: DataTableProps<TData, TValue>) {
    // Leaderboards rank by their main (bar) column, whatever order the API sent.
    const [sorting, setSorting] = React.useState<SortingState>(() => {
        for (const c of columns) {
            const meta = c.meta as ColumnMeta | undefined
            const key = (c as { accessorKey?: string }).accessorKey
            if (meta?.bar && key && c.enableSorting !== false) return [{ id: key, desc: true }]
        }
        return []
    })

    const max = React.useMemo(() => {
        const out: Record<string, number> = {}
        for (const c of columns) {
            const meta = c.meta as ColumnMeta | undefined
            const key = (c as { accessorKey?: string }).accessorKey
            if (meta?.bar && key) {
                out[key] = Math.max(0, ...data.map(r => Number((r as Record<string, unknown>)[key] ?? 0)))
            }
        }
        return out
    }, [columns, data])

    const table = useReactTable({
        data,
        columns,
        getCoreRowModel: getCoreRowModel(),
        onSortingChange: setSorting,
        getSortedRowModel: getSortedRowModel(),
        state: { sorting },
        meta: { max, linkBase },
    })

    const showRank = rank ?? (entity || columns.some(c => (c.meta as ColumnMeta | undefined)?.bar))

    return (
        <div className="bb-table-wrap">
            <table className="bb-table">
                {caption && <caption className="bb-caption">{caption}</caption>}
                <thead>
                    {table.getHeaderGroups().map(headerGroup => (
                        <tr key={headerGroup.id}>
                            {headerGroup.headers.map((header, i) => {
                                const meta = header.column.columnDef.meta as ColumnMeta | undefined
                                const s = header.column.getIsSorted()
                                return (
                                    <th
                                        key={header.id}
                                        scope="col"
                                        className={[i === 0 ? "bb-sticky" : "", meta?.numeric ? "bb-th-num" : ""].join(" ")}
                                        aria-sort={s === "asc" ? "ascending" : s === "desc" ? "descending" : undefined}
                                    >
                                        {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                                    </th>
                                )
                            })}
                        </tr>
                    ))}
                </thead>
                <tbody>
                    {table.getRowModel().rows?.length ? (
                        (() => {
                            // "Unknown" is not a competitor: no rank, greyed.
                            let rankN = 0
                            // Unranked rows (Unknown, other) sit at the bottom.
                            const all = table.getRowModel().rows
                            const greyOf = (row: (typeof all)[number]) => isGreyKey(String(row.getVisibleCells()[0]?.getValue() ?? ""))
                            return [...all.filter(r => !greyOf(r)), ...all.filter(greyOf)].map(row => {
                            const grey = isGreyKey(String(row.getVisibleCells()[0]?.getValue() ?? ""))
                            const r = grey ? null : ++rankN
                            return (
                            <tr key={row.id} className={grey ? "bb-row-grey" : undefined}>
                                {row.getVisibleCells().map((cell, index) => {
                                    const meta = cell.column.columnDef.meta as ColumnMeta | undefined
                                    return (
                                        <td key={cell.id} className={[index === 0 ? "bb-sticky" : "", meta?.numeric ? "bb-td-num" : ""].join(" ")}>
                                            {index === 0 && showRank && <span className="bb-rank">{r ?? ""}</span>}
                                            {index === 0 && entity ? (
                                                <Link className="bb-link" href={`/entity/all/week/${cell.getValue()}`}>
                                                    {cell.getValue() as string}
                                                </Link>
                                            ) : (
                                                flexRender(cell.column.columnDef.cell, cell.getContext())
                                            )}
                                        </td>
                                    )
                                })}
                            </tr>
                            )
                            })
                        })()
                    ) : (
                        <tr>
                            <td colSpan={columns.length} className="bb-table-empty">
                                No results.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    )
}
