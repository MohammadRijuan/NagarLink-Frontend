import { AuthGuard } from "@/components/auth/auth-guard";
import { DashboardOverview } from "@/components/dashboard/dashboard-overview";

export default function CitizenDashboardPage() {
  return (
    <AuthGuard allowedRoles={["CITIZEN"]}>
      <DashboardOverview userRole="CITIZEN" />
    </AuthGuard>
  );
}
