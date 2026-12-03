export type ApplicationStatus = "PENDING" | "APPROVED" | "REJECTED";

export type StaffApplication = {
  id: string;
  experience: number;
  experienceDetails: string;
  division: string;
  district: string;
  address: string;
  postalCode: string;
  status: ApplicationStatus;
  citizenId?: string;
  citizen?: {
    id: string;
    name: string;
    email?: string;
  };
  createdAt?: string;
  updatedAt?: string;
};

export type UserRecord = {
  id: string;
  name: string;
  email: string;
  role: "CITIZEN" | "STAFF" | "MANAGER" | "ADMIN";
  phone?: string;
  isActive?: boolean;
  needPasswordChange?: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type StaffRecord = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  isActive?: boolean;
  isDeleted?: boolean;
  division?: string | null;
  district?: string | null;
  address?: string | null;
  postalCode?: string | null;
  staffCategories?: Array<{
    category: {
      id: string;
      name: string;
      departmentId: string;
      department?: Department;
    };
  }>;
  role?: "STAFF";
  createdAt?: string;
  updatedAt?: string;
};

export type Department = {
  id: string;
  name: string;
};

export type Category = {
  id: string;
  name: string;
  departmentId?: string;
  department?: Department;
};

export type ListQuery = {
  page: number;
  limit: number;
  sortBy?: "createdAt" | "updatedAt" | "name" | "title";
  sortOrder?: "asc" | "desc";
  searchTerm?: string;
};
