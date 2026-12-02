import type { UserRole } from "@/types/role";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  isActive?: boolean;
  needPasswordChange?: boolean;
};

export type AuthSession = {
  accessToken?: string;
  refreshToken?: string;
  user?: AuthUser;
};
