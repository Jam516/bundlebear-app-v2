import { DashboardSkeleton } from "@/components/charts/dashboard-skeleton";

export default function Loading() {
    return <DashboardSkeleton title="EIP-7702 X ERC-4337" charts={4} />;
}
