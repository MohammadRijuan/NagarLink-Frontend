import { adminRoutes } from "@/routes/admin";
import { citizenRoutes } from "@/routes/citizen";
import { managerRoutes } from "@/routes/manager";
import { sharedRoutes } from "@/routes/shared";
import { staffRoutes } from "@/routes/staff";
import type { DashboardNavigationItem } from "@/types/dashboard";
import type { UserRole } from "@/types/role";

type DashboardRoleConfig = {
  roleLabel: string;
  dashboardPath: string;
  dashboardTitle: string;
  heading: string;
  introduction: string;
  activityTitle: string;
  publicLinkLabel: string;
  publicLinkHref: string;
};

const dashboardRoleConfig = {
  CITIZEN: {
    roleLabel: "Citizen",
    dashboardPath: citizenRoutes.dashboard,
    dashboardTitle: "Customer overview",
    heading: "Your service dashboard",
    introduction:
      "Manage your service requests, review their current status, and keep request details up to date.",
    activityTitle: "Your work requests",
    publicLinkLabel: "Explore services",
    publicLinkHref: "/#services",
  },
  STAFF: {
    roleLabel: "Service provider",
    dashboardPath: staffRoutes.dashboard,
    dashboardTitle: "Provider overview",
    heading: "Your provider dashboard",
    introduction:
      "This is your service-provider workspace. Invitations, quotations, assigned work, and completion tools are not part of this phase.",
    activityTitle: "Your provider activity",
    publicLinkLabel: "Provider information",
    publicLinkHref: "/#become-a-provider",
  },
  MANAGER: {
    roleLabel: "Manager",
    dashboardPath: managerRoutes.dashboard,
    dashboardTitle: "Manager overview",
    heading: "Your coordination workspace",
    introduction:
      "This workspace provides your account context. Request coordination, staff invitations, and completion review belong to later approved phases.",
    activityTitle: "Operational activity",
    publicLinkLabel: "Visit NagarLink",
    publicLinkHref: sharedRoutes.root,
  },
  ADMIN: {
    roleLabel: "Administrator",
    dashboardPath: adminRoutes.dashboard,
    dashboardTitle: "Admin overview",
    heading: "Your platform workspace",
    introduction:
      "This workspace provides your account context. User, staff, and platform-administration tools are outside the scope of this phase.",
    activityTitle: "Platform activity",
    publicLinkLabel: "Visit NagarLink",
    publicLinkHref: sharedRoutes.root,
  },
} satisfies Record<UserRole, DashboardRoleConfig>;

export function getDashboardRoleConfig(role: UserRole) {
  return dashboardRoleConfig[role];
}

export function getDashboardNavigation(
  role: UserRole,
): DashboardNavigationItem[] {
  const config = getDashboardRoleConfig(role);
  if (role === "CITIZEN") {
    return [
      {
        label: "Overview",
        href: config.dashboardPath,
        icon: "overview",
        kind: "dashboard",
      },
      {
        label: "My work requests",
        href: citizenRoutes.workRequests,
        icon: "overview",
        kind: "dashboard",
      },
      {
        label: config.publicLinkLabel,
        href: config.publicLinkHref,
        icon: "marketplace",
        kind: "public",
      },
    ];
  }

  return [
    {
      label: "Overview",
      href: config.dashboardPath,
      icon: "overview",
      kind: "dashboard",
    },
    {
      label: config.publicLinkLabel,
      href: config.publicLinkHref,
      icon: "marketplace",
      kind: "public",
    },
  ];
}
