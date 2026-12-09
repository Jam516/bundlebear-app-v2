// Loading state that is the real layout: same paddings, same card chrome and
// the same fixed plot heights as TimeSeriesChart, on every screen size, so
// nothing jumps when the data arrives.

type Props = {
    title: string;
    stats?: number;
    charts?: number;
    table?: "first" | "last" | false;
    period?: boolean;
};

function Bar({ w, h, className = "" }: { w: string; h: number; className?: string }) {
    return <span className={`bb-sk ${className}`} style={{ width: w, height: h }} />;
}

export function ChartCardSkeleton() {
    return (
        <div className="bg-card flex min-w-0 flex-col gap-1 rounded-xl border border-[#eceef1] py-4 md:py-5" aria-hidden="true">
            <div className="px-4 md:px-5">
                <Bar w="55%" h={18} />
            </div>
            <div className="min-w-0 px-4 md:px-5">
                <Bar w="40%" h={13} className="mt-1" />
                <div className="bb-head">
                    <Bar w="88px" h={26} />
                    <Bar w="120px" h={13} />
                </div>
                <div className="bb-plot">
                    <span className="bb-sk absolute inset-0 left-[44px] top-[22px] bottom-[22px]" />
                </div>
                <Bar w="160px" h={12} className="mt-1.5" />
            </div>
        </div>
    );
}

function TableSkeleton() {
    return (
        <div className="bb-table-card flex-col gap-0 px-3 py-2" aria-hidden="true">
            {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 py-2.5">
                    <Bar w="28%" h={14} />
                    <span className="flex-1" />
                    <Bar w="18%" h={14} />
                    <Bar w="14%" h={14} />
                </div>
            ))}
        </div>
    );
}

export function DashboardSkeleton({ title, stats = 0, charts = 4, table = false, period = true }: Props) {
    return (
        <div className="flex min-w-0 flex-col space-y-4 p-4 md:p-8 font-[family-name:var(--font-inter-sans)]" aria-busy="true" aria-label={`Loading ${title}`}>
            <div className="flex items-center justify-between">
                <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">{title}</h2>
            </div>
            {stats > 0 && (
                <div className={`grid gap-3 grid-cols-2 md:gap-4 ${stats === 3 ? "md:grid-cols-3" : "md:grid-cols-4"}`}>
                    {Array.from({ length: stats }).map((_, i) => (
                        <div key={i} className="bb-stat" aria-hidden="true">
                            <Bar w="70%" h={13} />
                            <Bar w="55%" h={24} className="mt-1.5 block" />
                            <Bar w="80%" h={12} className="mt-1 block" />
                        </div>
                    ))}
                </div>
            )}
            {table === "first" && <TableSkeleton />}
            {period && (
                <div className="bb-seg" aria-hidden="true">
                    <a>Daily</a>
                    <a aria-current="page">Weekly</a>
                    <a>Monthly</a>
                </div>
            )}
            <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
                {Array.from({ length: charts }).map((_, i) => (
                    <ChartCardSkeleton key={i} />
                ))}
            </div>
            {table === "last" && <TableSkeleton />}
        </div>
    );
}
