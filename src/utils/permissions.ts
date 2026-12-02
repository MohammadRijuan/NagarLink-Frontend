import type { UserRole } from "@/types/role";

export function hasRole(
  actualRole: UserRole | undefined,
  allowedRoles: readonly UserRole[],
) {
  return Boolean(actualRole && allowedRoles.includes(actualRole));
}
