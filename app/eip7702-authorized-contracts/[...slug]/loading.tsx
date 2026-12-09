import { DashboardSkeleton } from "@/components/charts/dashboard-skeleton";

export default function Loading() {
    return <DashboardSkeleton title="EIP-7702 Authorized Contracts" table="first" charts={3} period={false} />;
}
