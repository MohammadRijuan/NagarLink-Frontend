import type { PaymentSummary } from "@/types/payment";

export type WorkRequestStatus =
  | "PENDING"
  | "REQUESTED"
  | "ACCEPTED"
  | "CITIZEN_ACCEPTED"
  | "CITIZEN_DECLINED"
  | "ADVANCE_PAID"
  | "ASSIGNED"
  | "COMPLETED"
  | "REJECTED";

export type DepartmentSummary = {
  id: string;
  name: string;
};

export type WorkRequest = {
  id: string;
  title: string;
  description: string;
  attachmentUrl?: string | null;
  fileUrl?: string | null;
  attachment?: string | { url?: string; fileUrl?: string; originalName?: string; fileName?: string } | null;
  attachments?: Array<string | { url?: string; fileUrl?: string; originalName?: string; fileName?: string }>;
  division: string;
  city: string;
  address: string;
  postalCode: string;
  phone?: string;
  approvedFee?: number | string | null;
  status: WorkRequestStatus;
  rejectionReason?: string | null;
  selectedQuotationId?: string | null;
  createdAt?: string;
  updatedAt?: string;
  citizen?: {
    id: string;
    name: string;
    role: "CITIZEN";
  };
  department: DepartmentSummary;
  quotations?: Array<{
    id: string;
    proposedFee: number | string;
    status: "PENDING" | "APPROVED" | "REJECTED";
    requestId: string;
    staffId: string;
    staff?: { id: string; name: string };
    createdAt?: string;
    updatedAt?: string;
  }>;
  staffInvitations?: Array<{
    id: string;
    requestId: string;
    staffId: string;
    staff?: { id: string; name: string };
    status: "REQUESTED" | "ACCEPTED" | "REJECTED";
  }>;
  payments?: PaymentSummary[];
};

export type CreateWorkRequestPayload = {
  title: string;
  description: string;
  division: string;
  city: string;
  address: string;
  postalCode: string;
  phone: string;
  departmentId: string;
};

export type UpdateWorkRequestPayload = {
  title?: string;
  description?: string;
  division?: string;
  city?: string;
  postalCode?: string;
  phone?: string;
};

export type WorkRequestListQuery = {
  page: number;
  limit: number;
  sortBy?: "createdAt" | "updatedAt" | "title";
  sortOrder?: "asc" | "desc";
  searchTerm?: string;
  status?: WorkRequestStatus;
};
