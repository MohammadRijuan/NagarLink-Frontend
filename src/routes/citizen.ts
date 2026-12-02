export const citizenRoutes = {
  dashboard: "/dashboard/citizen",
  workRequests: "/dashboard/citizen/requests",
  newWorkRequest: "/dashboard/citizen/requests/new",
  workRequestDetail: (id: string) => `/dashboard/citizen/requests/${id}`,
} as const;
