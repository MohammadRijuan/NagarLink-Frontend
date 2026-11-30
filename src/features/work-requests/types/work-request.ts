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
  citizenName?: string;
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

export interface WorkRequestStaffSummary {
  id: string;
  name: string;
  division: string | null;
  district: string | null;
}

export interface WorkRequestQuotation {
  id: string;
  proposedFee: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  staffId: string;
  requestId: string;
  createdAt: string;
  staff: WorkRequestStaffSummary;
}

export interface WorkRequestInvitation {
  id: string;
  requestId: string;
  staffId: string;
  status: "REQUESTED" | "ACCEPTED" | "REJECTED";
  createdAt: string;
  staff: WorkRequestStaffSummary;
}

export interface WorkRequestPayment {
  id: string;
  status: "PENDING" | "PAID" | "FAILED" | "REFUNDED";
  amount: string;
  currency: string;
  createdAt: string;
}

export interface WorkRequestDetail {
  id: string;
  title: string;
  description: string;
  division: string;
  city: string;
  address: string;
  postalCode: string;
  phone?: string;
  approvedFee: string | null;
  status: WorkStatus;
  rejectionReason: string | null;
  selectedQuotationId: string | null;
  createdAt: string;
  updatedAt: string;
  citizen: { id: string; name: string; role: string };
  department: { id: string; name: string };
  quotations: WorkRequestQuotation[];
  staffInvitations: WorkRequestInvitation[];
  payments: WorkRequestPayment[];
}
