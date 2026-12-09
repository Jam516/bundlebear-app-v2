"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type TimeOption = "day" | "week" | "month";

interface TimeSelectProps {
    defaultTime?: TimeOption;
}

const OPTIONS: { value: TimeOption; label: string }[] = [
    { value: "day", label: "Daily" },
    { value: "week", label: "Weekly" },
    { value: "month", label: "Monthly" },
];

/** Segmented control: plain links that work without JS (no prefetch: the daily view is heavy). */
export function TimeSelect({ defaultTime = "week" }: TimeSelectProps) {
    const pathname = usePathname();
    const segments = pathname.split("/");
    const pathcore = segments.slice(0, 3).join("/");
    const active = (segments[3] as TimeOption | undefined) || defaultTime;

    return (
        <nav className="bb-seg" aria-label="Chart period">
            {OPTIONS.map(o => (
                <Link
                    key={o.value}
                    href={`${pathcore}/${o.value}`}
                    aria-current={active === o.value ? "page" : undefined}
                    scroll={false}
                    prefetch={false}
                >
                    {o.label}
                </Link>
            ))}
        </nav>
    );
}
