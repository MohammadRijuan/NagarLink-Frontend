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
      "Manage invitations and quotations, then follow assigned work and submit completed assignments for review.",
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
      "Coordinate work requests, invitations, quotations, and assignment completion reviews.",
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
      "Review platform activity, manage users and staff, and oversee assignment completion.",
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
        label: "Assignments",
        href: citizenRoutes.assignments,
        icon: "assignments",
        kind: "dashboard",
      },
      {
        label: "My feedback",
        href: citizenRoutes.feedback,
        icon: "feedback",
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
  if (role === "STAFF") {
    return [
      {
        label: "Overview",
        href: config.dashboardPath,
        icon: "overview",
        kind: "dashboard",
      },
      {
        label: "Invitations",
        href: staffRoutes.invitations,
        icon: "applications",
        kind: "dashboard",
      },
      {
        label: "Quotations",
        href: staffRoutes.quotations,
        icon: "categories",
        kind: "dashboard",
      },
      {
        label: "Assignments",
        href: staffRoutes.assignments,
        icon: "assignments",
        kind: "dashboard",
      },
      {
        label: "Feedback",
        href: staffRoutes.feedback,
        icon: "feedback",
        kind: "dashboard",
      },
      {
        label: "My profile",
        href: staffRoutes.profile,
        icon: "staff",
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
  if (role === "MANAGER") {
    return [
      {
        label: "Overview",
        href: config.dashboardPath,
        icon: "overview",
        kind: "dashboard",
      },
      {
        label: "Work requests",
        href: managerRoutes.workRequests,
        icon: "overview",
        kind: "dashboard",
      },
      {
        label: "Assignments",
        href: managerRoutes.assignments,
        icon: "assignments",
        kind: "dashboard",
      },
      {
        label: "Feedback",
        href: managerRoutes.feedback,
        icon: "feedback",
        kind: "dashboard",
      },
      {
        label: "Invitations",
        href: managerRoutes.invitations,
        icon: "applications",
        kind: "dashboard",
      },
      {
        label: "Quotations",
        href: managerRoutes.quotations,
        icon: "categories",
        kind: "dashboard",
      },
      {
        label: "Staff",
        href: managerRoutes.staff,
        icon: "staff",
        kind: "dashboard",
      },
      {
        label: "Departments",
        href: managerRoutes.departments,
        icon: "departments",
        kind: "dashboard",
      },
      {
        label: "Categories",
        href: managerRoutes.categories,
        icon: "categories",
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
  if (role === "ADMIN") {
    return [
      {
        label: "Overview",
        href: config.dashboardPath,
        icon: "overview",
        kind: "dashboard",
      },
      {
        label: "Work requests",
        href: adminRoutes.workRequests,
        icon: "overview",
        kind: "dashboard",
      },
      {
        label: "Assignments",
        href: adminRoutes.assignments,
        icon: "assignments",
        kind: "dashboard",
      },
      {
        label: "Feedback",
        href: adminRoutes.feedback,
        icon: "feedback",
        kind: "dashboard",
      },
      {
        label: "Invitations",
        href: adminRoutes.invitations,
        icon: "applications",
        kind: "dashboard",
      },
      {
        label: "Quotations",
        href: adminRoutes.quotations,
        icon: "categories",
        kind: "dashboard",
      },
      {
        label: "Applications",
        href: adminRoutes.staffApplications,
        icon: "applications",
        kind: "dashboard",
      },
      {
        label: "Users",
        href: adminRoutes.users,
        icon: "users",
        kind: "dashboard",
      },
      {
        label: "Staff",
        href: adminRoutes.staff,
        icon: "staff",
        kind: "dashboard",
      },
      {
        label: "Departments",
        href: adminRoutes.departments,
        icon: "departments",
        kind: "dashboard",
      },
      {
        label: "Categories",
        href: adminRoutes.categories,
        icon: "categories",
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
