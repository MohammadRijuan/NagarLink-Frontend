export type AssignmentStatus = "ONGOING" | "COMPLETION_SUBMITTED" | "COMPLETED";

export type Assignment = {
  id: string;
  status: AssignmentStatus;
  amount?: number | string | null;
  advanceAmount?: number | string | null;
  advanceFee?: number | string | null;
  remainingFee?: number | string | null;
  createdAt?: string;
  updatedAt?: string;
  requestId?: string;
  staffId?: string;
  citizenId?: string;
  approvedFee?: number | string | null;
  quotation?: { proposedFee?: number | string | null };
  selectedQuotation?: { proposedFee?: number | string | null };
  request?: {
    id?: string;
    title?: string;
    description?: string;
    address?: string;
    city?: string;
    division?: string;
    postalCode?: string;
    phone?: string;
    approvedFee?: number | string | null;
    selectedQuotation?: { proposedFee?: number | string | null };
    selectedQuotationId?: string | null;
    quotations?: Array<{ id: string; proposedFee: number | string }>;
  };
  staff?: { id?: string; name?: string; email?: string; phone?: string };
  citizen?: { id?: string; name?: string; email?: string; phone?: string };
};

export type WorkAttachment = {
  id: string;
  assignmentId?: string;
  fileName?: string;
  originalName?: string;
  url?: string;
  fileUrl?: string;
  mimeType?: string;
  size?: number;
  createdAt?: string;
};
