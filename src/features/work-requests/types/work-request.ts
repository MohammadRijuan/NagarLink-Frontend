export const WORK_STATUSES = [
  "PENDING",
  "REQUESTED",
  "ACCEPTED",
  "CITIZEN_ACCEPTED",
  "CITIZEN_DECLINED",
  "ADVANCE_PAID",
  "ASSIGNED",
  "COMPLETED",
  "REJECTED",
] as const;

export type WorkStatus = (typeof WORK_STATUSES)[number];

export interface CitizenWorkRequest {
  id: string;
  title: string;
  status: WorkStatus;
  createdAt: string;
  department: {
    name: string;
  };
}

export interface WorkRequestPage {
  data: CitizenWorkRequest[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
