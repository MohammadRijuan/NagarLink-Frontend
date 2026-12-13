export type DashboardNavigationItem = {
  label: string;
  href: string;
  icon:
    | "overview"
    | "marketplace"
    | "users"
    | "staff"
    | "applications"
    | "departments"
    | "categories"
    | "assignments"
    | "feedback";
  kind: "dashboard" | "public";
};
