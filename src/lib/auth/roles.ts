export const USER_ROLES = ["ADMIN", "MANAGER", "STAFF", "CITIZEN"] as const;

export type UserRole = (typeof USER_ROLES)[number];

export const ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: "Administrator",
  MANAGER: "Manager",
  STAFF: "Staff",
  CITIZEN: "Citizen",
};

export const ROLE_DASHBOARD_ROUTES: Record<UserRole, string> = {
  ADMIN: "/admin/dashboard",
  MANAGER: "/manager/dashboard",
  STAFF: "/staff/dashboard",
  CITIZEN: "/citizen/dashboard",
};

export function getDashboardRoute(role: unknown): string | null {
  for (const knownRole of USER_ROLES) {
    if (role === knownRole) {
      return ROLE_DASHBOARD_ROUTES[knownRole];
    }
  }
  return null;
}

export function getDashboardRoleForPath(pathname: string): UserRole | null {
  for (const role of USER_ROLES) {
    const dashboardRoute = ROLE_DASHBOARD_ROUTES[role];
    const rolePrefix = dashboardRoute.slice(
      0,
      dashboardRoute.length - "/dashboard".length,
    );

    if (pathname === dashboardRoute || pathname.startsWith(`${rolePrefix}/`)) {
      return role;
    }
  }
  return null;
}

export function hasRole(
  role: UserRole,
  allowedRoles: readonly UserRole[],
): boolean {
  return allowedRoles.includes(role);
}
