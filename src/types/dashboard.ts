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
  count?: number;
};

export type StatusCounts = Record<string, number>;

export type DashboardSummary = {
  role: "ADMIN" | "MANAGER" | "STAFF" | "CITIZEN";
  requestsByStatus?: StatusCounts;
  quotationsByStatus?: StatusCounts;
  assignmentsByStatus?: StatusCounts;
  invitationsByStatus?: StatusCounts;
  usersByRole?: StatusCounts;
  pendingStaffApplications?: number;
  paymentsUnderReview?: number;
  activeStaff?: number;
  totalAdvancePaid?: number;
  paidPayments?: number;
  awaitingFeedback?: number;
  averageRating?: number | null;
  feedbackCount?: number;
};

export type PublicStats = {
  completedJobs: number;
  activeStaff: number;
  departments: number;
  citizens: number;
  averageRating: number | null;
  reviews: number;
};
