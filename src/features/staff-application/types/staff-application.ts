export type StaffApplicationStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface StaffApplicationApplicant {
  id: string;
  name: string;
  email: string;
  role?: string;
  phone: string | null;
  division: string | null;
  district: string | null;
  address: string | null;
  postalCode: string | null;
}

export interface StaffApplication {
  id: string;
  experience: number;
  experienceDetails: string;
  status: StaffApplicationStatus;
  createdAt: string;
  applicant: StaffApplicationApplicant;
}

export interface PaginatedResult<T> {
  data: T[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}
