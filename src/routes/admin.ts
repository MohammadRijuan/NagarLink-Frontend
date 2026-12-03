export const adminRoutes = {
  dashboard: "/dashboard/admin",
  staffApplications: "/dashboard/admin/staff-applications",
  users: "/dashboard/admin/users",
  staff: "/dashboard/admin/staff",
  departments: "/dashboard/admin/departments",
  categories: "/dashboard/admin/categories",
  workRequests: "/dashboard/admin/work-requests",
  invitations: "/dashboard/admin/invitations",
  invitationDetail: (id: string) => `/dashboard/admin/invitations/${id}`,
  quotations: "/dashboard/admin/quotations",
  quotationDetail: (id: string) => `/dashboard/admin/quotations/${id}`,
} as const;
