export const staffRoutes = {
  dashboard: "/dashboard/staff",
  profile: "/dashboard/staff/profile",
  invitations: "/dashboard/staff/invitations",
  quotations: "/dashboard/staff/quotations",
  invitationDetail: (id: string) => `/dashboard/staff/invitations/${id}`,
  quotationDetail: (id: string) => `/dashboard/staff/quotations/${id}`,
} as const;
