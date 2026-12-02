import { AuthGuard } from "@/components/auth/auth-guard";
import { DashboardOverview } from "@/components/dashboard/dashboard-overview";

export default function AdminDashboardPage() {
  return (
    <AuthGuard allowedRoles={["ADMIN"]}>
      <DashboardOverview userRole="ADMIN" />
    </AuthGuard>
  );
}
