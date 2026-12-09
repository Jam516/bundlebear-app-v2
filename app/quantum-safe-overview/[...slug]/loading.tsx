import { DashboardSkeleton } from "@/components/charts/dashboard-skeleton";

export default function Loading() {
    return <DashboardSkeleton title="Quantum Safe Wallets" charts={2} period={false} />;
}
