import type { LucideIcon } from "lucide-react";
import { FileText, LayoutDashboard } from "lucide-react";
import { ROLE_DASHBOARD_ROUTES, type UserRole } from "@/lib/auth/roles";

export interface DashboardNavigationItem {
  href: string;
  icon: LucideIcon;
  label: string;
}

export const DASHBOARD_NAVIGATION: Record<
  UserRole,
  readonly DashboardNavigationItem[]
> = {
  ADMIN: [
    {
      href: ROLE_DASHBOARD_ROUTES.ADMIN,
      icon: LayoutDashboard,
      label: "Dashboard",
    },
  ],
  MANAGER: [
    {
      href: ROLE_DASHBOARD_ROUTES.MANAGER,
      icon: LayoutDashboard,
      label: "Dashboard",
    },
  ],
  STAFF: [
    {
      href: ROLE_DASHBOARD_ROUTES.STAFF,
      icon: LayoutDashboard,
      label: "Dashboard",
    },
  ],
  CITIZEN: [
    {
      href: ROLE_DASHBOARD_ROUTES.CITIZEN,
      icon: LayoutDashboard,
      label: "Overview",
    },
    {
      href: "/citizen/requests",
      icon: FileText,
      label: "My service requests",
    },
  ],
};
