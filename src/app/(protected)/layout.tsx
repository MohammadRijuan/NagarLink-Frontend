import type { ReactNode } from "react";
import { AuthGuard } from "@/features/auth/components/auth-guard";
import { USER_ROLES } from "@/lib/auth/roles";

export default function ProtectedLayout({ children }: { children: ReactNode }) {
  return <AuthGuard allowedRoles={USER_ROLES}>{children}</AuthGuard>;
}
