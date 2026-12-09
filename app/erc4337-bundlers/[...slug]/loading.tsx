import { DashboardSkeleton } from "@/components/charts/dashboard-skeleton";

export default function Loading() {
    return <DashboardSkeleton title="ERC-4337 Bundlers" table="first" charts={4} />;
}
