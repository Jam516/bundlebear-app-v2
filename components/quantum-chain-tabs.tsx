"use client";

import React, { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { QUANTUM_CHAINS } from "@/lib/quantum-chains";


export function ChainTabsQuantum() {
    const router = useRouter();
    const pathname = usePathname();
    const [activeTab, setActiveTab] = useState("all");

    const handleTabChange = (newValue: string) => {
        const segments = pathname.split("/");
        return router.push(`/${segments[1]}/${newValue}`);
    };

    useEffect(() => {
        const segments = pathname.split("/");
        setActiveTab(segments[2] || "all");
    }, [pathname]);

    const segments = pathname.split("/");

    const visibleRoutes = ["quantum-safe-overview"];

    if (!visibleRoutes.includes(segments[1])) {
        return null;
    }

    return (
        <Tabs defaultValue="all" className="space-y-4 pt-6" onValueChange={handleTabChange} value={activeTab}>
            <TabsList>
                {QUANTUM_CHAINS.map((chain) => (
                    <TabsTrigger key={chain.value} value={chain.value}>{chain.label}</TabsTrigger>
                ))}
            </TabsList>
        </Tabs>
    );
}
