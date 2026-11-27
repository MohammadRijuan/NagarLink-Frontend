const workRequestsQueryKey = ["work-requests"] as const;

export const queryKeys = {
  auth: {
    currentUser: ["auth", "current-user"] as const,
  },
  workRequests: {
    all: workRequestsQueryKey,
    list: (userId: string | null, page: number, limit: number) =>
      [...workRequestsQueryKey, "list", userId, { page, limit }] as const,
  },
};
