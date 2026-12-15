export const apiEndpoints = {
  health: "/",
  auth: {
    register: "/auth/register",
    verifyEmail: "/auth/verify-email",
    login: "/auth/login",
    me: "/auth/me",
    refreshToken: "/auth/refresh-token",
    forgotPassword: "/auth/forgot-password",
    resetPassword: "/auth/reset-password",
    google: "/auth/google",
    logout: "/auth/logout",
  },
  staffApplication: {
    create: "/staff-application",
    collection: "/staff-application",
    detail: (id: string) => `/staff-application/${id}`,
  },
  user: {
    collection: "/users",
    allStaff: "/users/all-staffs",
    detail: (id: string) => `/users/${id}`,
  },
  staff: {
    collection: "/staff",
    detail: (id: string) => `/staff/${id}`,
  },
  staffCategory: {
    list: (staffId: string) => `/staff-category/${staffId}/categories`,
    assign: (staffId: string) => `/staff-category/${staffId}/categories`,
    remove: (staffId: string, categoryId: string) =>
      `/staff-category/${staffId}/categories/${categoryId}`,
  },
  workRequest: {
    collection: "/work-request",
    detail: (id: string) => `/work-request/${id}`,
    status: (id: string) => `/work-request/${id}/status`,
    decline: (id: string) => `/work-request/${id}/decline`,
  },
  department: {
    collection: "/departments",
    detail: (id: string) => `/departments/${id}`,
  },
  category: {
    collection: "/categories",
    byDepartment: (departmentId: string) =>
      `/categories/department/${departmentId}`,
    detail: (id: string) => `/categories/${id}`,
  },
  staffInvitation: {
    collection: "/staff-invitation",
    my: "/staff-invitation/my-invitations",
    detail: (id: string) => `/staff-invitation/${id}`,
    respond: (id: string) => `/staff-invitation/${id}/respond`,
  },
  quotation: {
    collection: "/quotation",
    my: "/quotation/my-quotations",
    select: "/quotation/select",
    detail: (id: string) => `/quotation/${id}`,
    status: (id: string) => `/quotation/${id}/status`,
  },
  stats: {
    dashboard: "/users/me/dashboard",
    publicStats: "/departments/public-stats",
  },
  payment: {
    collection: "/payments",
    create: "/payments/create",
    detail: (id: string) => `/payments/${id}`,
    approve: (id: string) => `/payments/${id}/approve`,
  },
  assignment: {
    collection: "/assignments",
    detail: (id: string) => `/assignments/${id}`,
    submitCompletion: (id: string) => `/assignments/${id}/submit-completion`,
    review: (id: string) => `/assignments/${id}/review`,
  },
  workAttachment: {
    collection: (assignmentId: string) =>
      `/work-attachments/assignments/${assignmentId}`,
    detail: (id: string) => `/work-attachments/${id}`,
  },
  feedback: {
    collection: "/feedback",
    mine: "/feedback/my-feedback",
    staff: (staffId: string) => `/feedback/staff/${staffId}`,
  },
} as const;
