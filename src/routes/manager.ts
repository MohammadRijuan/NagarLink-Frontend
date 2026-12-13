export const managerRoutes = {
  dashboard: "/dashboard/manager",
  staff: "/dashboard/manager/staff",
  departments: "/dashboard/manager/departments",
  categories: "/dashboard/manager/categories",
  workRequests: "/dashboard/manager/work-requests",
  invitations: "/dashboard/manager/invitations",
  invitationDetail: (id: string) => `/dashboard/manager/invitations/${id}`,
  quotations: "/dashboard/manager/quotations",
  quotationDetail: (id: string) => `/dashboard/manager/quotations/${id}`,
  assignments: "/dashboard/manager/assignments",
  assignmentDetail: (id: string) => `/dashboard/manager/assignments/${id}`,
  feedback: "/dashboard/manager/feedback",
} as const;
