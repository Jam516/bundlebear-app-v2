import { DashboardSkeleton } from "@/components/charts/dashboard-skeleton";

export default function Loading() {
    return <DashboardSkeleton title="EIP-7702 Metrics" stats={3} charts={4} />;
}
