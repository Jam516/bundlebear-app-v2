import { DashboardSkeleton } from "@/components/charts/dashboard-skeleton";

export default function Loading() {
    return <DashboardSkeleton title="ERC-4337 Account Factories" table="first" charts={4} />;
}
