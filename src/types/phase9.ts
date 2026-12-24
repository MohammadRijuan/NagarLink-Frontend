export type AssignmentStatus = "ONGOING" | "COMPLETION_SUBMITTED" | "COMPLETED";

export type Assignment = {
  id: string;
  status: AssignmentStatus;
  createdAt?: string;
  updatedAt?: string;
  requestId?: string;
  staffId?: string;
  citizenId?: string;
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
