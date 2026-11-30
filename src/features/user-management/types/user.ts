export type ManagedUserRole = "ADMIN" | "MANAGER" | "STAFF" | "CITIZEN";

export interface ManagedUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: ManagedUserRole;
  isActive: boolean;
  isDeleted: boolean;
  createdAt: string;
}

export interface PaginatedResult<T> {
  data: T[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}
