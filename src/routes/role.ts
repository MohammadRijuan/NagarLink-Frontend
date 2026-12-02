import { adminRoutes } from "@/routes/admin";
import { citizenRoutes } from "@/routes/citizen";
import { managerRoutes } from "@/routes/manager";
import { staffRoutes } from "@/routes/staff";
import type { UserRole } from "@/types/role";

export function getRoleDashboardPath(role: UserRole) {
  const routes = {
    CITIZEN: citizenRoutes.dashboard,
    STAFF: staffRoutes.dashboard,
    MANAGER: managerRoutes.dashboard,
    ADMIN: adminRoutes.dashboard,
  } as const;

  return routes[role];
}
