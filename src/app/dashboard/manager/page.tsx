import { AuthGuard } from "@/components/auth/auth-guard";
import { DashboardOverview } from "@/components/dashboard/dashboard-overview";

export default function ManagerDashboardPage() {
  return (
    <AuthGuard allowedRoles={["MANAGER"]}>
      <DashboardOverview userRole="MANAGER" />
    </AuthGuard>
  );
}
