export type InvitationStatus = "REQUESTED" | "ACCEPTED" | "REJECTED";

export type QuotationStatus = "PENDING" | "APPROVED" | "REJECTED";

export type StaffInvitation = {
  id: string;
  requestId: string;
  staffId: string;
  status: InvitationStatus;
  responseNote?: string | null;
  createdAt?: string;
  updatedAt?: string;
  staff?: {
    id: string;
    name: string;
    email: string;
    division?: string | null;
    district?: string | null;
    address?: string | null;
    postalCode?: string | null;
  };
  request?: {
    id: string;
    title: string;
    description?: string;
    status?: string;
    division?: string;
    city?: string;
    address?: string;
    postalCode?: string;
    department?: { id?: string; name: string };
  };
};

export type QuotationStaff = {
  id: string;
  name: string;
  email?: string;
  role?: "STAFF";
};

export type Quotation = {
  id: string;
  proposedFee: number | string;
  status: QuotationStatus;
  requestId: string;
  staffId: string;
  createdAt?: string;
  updatedAt?: string;
  staff?: QuotationStaff;
  request?: {
    id: string;
    title: string;
    description?: string;
    division?: string;
    city?: string;
    address?: string;
    postalCode?: string;
    status?: string;
    approvedFee?: number | string | null;
    rejectionReason?: string | null;
  };
};

export type Phase7ListQuery = {
  page: number;
  limit: number;
  sortBy?: "createdAt" | "updatedAt" | "title";
  sortOrder?: "asc" | "desc";
  searchTerm?: string;
  status?: string;
};
