export const citizenRoutes = {
  dashboard: "/dashboard/citizen",
  workRequests: "/dashboard/citizen/requests",
  newWorkRequest: "/dashboard/citizen/requests/new",
  workRequestDetail: (id: string) => `/dashboard/citizen/requests/${id}`,
  assignments: "/dashboard/citizen/assignments",
  assignmentDetail: (id: string) => `/dashboard/citizen/assignments/${id}`,
  feedback: "/dashboard/citizen/feedback",
} as const;
