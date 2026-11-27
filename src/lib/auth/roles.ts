export const USER_ROLES = ["ADMIN", "MANAGER", "STAFF", "CITIZEN"] as const;

export type UserRole = (typeof USER_ROLES)[number];
