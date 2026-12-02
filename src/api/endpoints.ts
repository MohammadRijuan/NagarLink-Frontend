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
  },
  workRequest: {
    collection: "/work-request",
    detail: (id: string) => `/work-request/${id}`,
  },
  department: {
    collection: "/departments",
  },
} as const;
