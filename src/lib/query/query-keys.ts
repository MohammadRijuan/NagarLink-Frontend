const workRequestsQueryKey = ["work-requests"] as const;
const invitationsQueryKey = ["invitations"] as const;
const quotationsQueryKey = ["quotations"] as const;
const paymentsQueryKey = ["payments"] as const;
const assignmentsQueryKey = ["assignments"] as const;
const feedbackQueryKey = ["feedback"] as const;
const departmentsQueryKey = ["departments"] as const;
const staffQueryKey = ["staff"] as const;

export const queryKeys = {
  auth: {
    currentUser: ["auth", "current-user"] as const,
  },
  workRequests: {
    all: workRequestsQueryKey,
    list: (userId: string | null, page: number, limit: number) =>
      [...workRequestsQueryKey, "list", userId, { page, limit }] as const,
    detail: (id: string) => [...workRequestsQueryKey, "detail", id] as const,
  },
  departments: {
    all: departmentsQueryKey,
    list: () => [...departmentsQueryKey, "list"] as const,
  },
  staff: {
    all: staffQueryKey,
    list: () => [...staffQueryKey, "list"] as const,
  },
  invitations: {
    all: invitationsQueryKey,
    mine: (page: number, limit: number) =>
      [...invitationsQueryKey, "mine", { page, limit }] as const,
    managed: (page: number, limit: number) =>
      [...invitationsQueryKey, "managed", { page, limit }] as const,
    detail: (id: string) => [...invitationsQueryKey, "detail", id] as const,
  },
  quotations: {
    all: quotationsQueryKey,
    detail: (id: string) => [...quotationsQueryKey, "detail", id] as const,
  },
  payments: {
    all: paymentsQueryKey,
    detail: (id: string) => [...paymentsQueryKey, "detail", id] as const,
  },
  assignments: {
    all: assignmentsQueryKey,
    mine: () => [...assignmentsQueryKey, "mine"] as const,
    detail: (id: string) => [...assignmentsQueryKey, "detail", id] as const,
  },
  feedback: {
    all: feedbackQueryKey,
    mine: () => [...feedbackQueryKey, "mine"] as const,
    staff: (staffId: string) =>
      [...feedbackQueryKey, "staff", staffId] as const,
  },
};
