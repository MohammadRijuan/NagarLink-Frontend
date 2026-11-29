export type InvitationStatus = "REQUESTED" | "ACCEPTED" | "REJECTED";

export interface MyInvitation {
  id: string;
  status: InvitationStatus;
  responseNote: string | null;
  createdAt: string;
  request: {
    id: string;
    title: string;
    description: string;
    division: string;
    city: string;
    address: string;
    postalCode: string;
    status: string;
    department: { name: string };
  };
}

export interface ManagedInvitation {
  id: string;
  status: InvitationStatus;
  createdAt: string;
  staff: { id: string; name: string; email: string };
  request: { id: string; title: string; description: string; status: string };
}

export interface InvitationDetail {
  id: string;
  status: InvitationStatus;
  responseNote: string | null;
  createdAt: string;
  staff: {
    id: string;
    name: string;
    email: string;
    division: string | null;
    district: string | null;
    address: string | null;
    postalCode: string | null;
  };
  request: {
    id: string;
    title: string;
    description: string;
    division: string;
    city: string;
    address: string;
    postalCode: string;
    status: string;
    department: { id: string; name: string };
    citizen: { id: string; name: string; email: string };
  };
}

export interface PaginatedResult<T> {
  data: T[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}
