import { AuthGuard } from "@/components/auth/auth-guard";
import { DashboardOverview } from "@/components/dashboard/dashboard-overview";

export default function StaffDashboardPage() {
  return (
    <AuthGuard allowedRoles={["STAFF"]}>
      <DashboardOverview userRole="STAFF" />
    </AuthGuard>
  );
}
