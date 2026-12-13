export const staffRoutes = {
  dashboard: "/dashboard/staff",
  profile: "/dashboard/staff/profile",
  invitations: "/dashboard/staff/invitations",
  quotations: "/dashboard/staff/quotations",
  invitationDetail: (id: string) => `/dashboard/staff/invitations/${id}`,
  quotationDetail: (id: string) => `/dashboard/staff/quotations/${id}`,
  assignments: "/dashboard/staff/assignments",
  assignmentDetail: (id: string) => `/dashboard/staff/assignments/${id}`,
  feedback: "/dashboard/staff/feedback",
} as const;
