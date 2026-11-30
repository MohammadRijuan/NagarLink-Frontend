import type { LucideIcon } from "lucide-react";
import {
  ClipboardList,
  FileText,
  LayoutDashboard,
  Mail,
  PlusCircle,
  Receipt,
  Settings,
  UserPlus,
  Users,
} from "lucide-react";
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
    {
      href: "/admin/dashboard",
      icon: Settings,
      label: "Platform setup",
    },
    {
      href: "/admin/staff-applications",
      icon: UserPlus,
      label: "Staff applications",
    },
    {
      href: "/admin/quotations",
      icon: Receipt,
      label: "Quotations",
    },
    {
      href: "/admin/users",
      icon: Users,
      label: "Users",
    },
  ],
  MANAGER: [
    {
      href: ROLE_DASHBOARD_ROUTES.MANAGER,
      icon: LayoutDashboard,
      label: "Dashboard",
    },
    {
      href: "/manager/requests",
      icon: FileText,
      label: "Service requests",
    },
    {
      href: "/manager/staff-applications",
      icon: UserPlus,
      label: "Staff applications",
    },
    {
      href: "/manager/quotations",
      icon: Receipt,
      label: "Quotations",
    },
    {
      href: "/manager/assignments",
      icon: ClipboardList,
      label: "Assignments",
    },
  ],
  STAFF: [
    {
      href: ROLE_DASHBOARD_ROUTES.STAFF,
      icon: LayoutDashboard,
      label: "Dashboard",
    },
    {
      href: "/staff/invitations",
      icon: Mail,
      label: "Invitations",
    },
    {
      href: "/staff/assignments",
      icon: ClipboardList,
      label: "My assignments",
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
    {
      href: "/citizen/requests/new",
      icon: PlusCircle,
      label: "New request",
    },
    {
      href: "/citizen/assignments",
      icon: ClipboardList,
      label: "My assignments",
    },
    {
      href: "/citizen/apply-staff",
      icon: UserPlus,
      label: "Become staff",
    },
  ],
};
