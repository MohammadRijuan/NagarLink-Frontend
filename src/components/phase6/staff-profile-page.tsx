"use client";

import type { ReactNode } from "react";
import { AuthGuard } from "@/components/auth/auth-guard";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/providers/auth-provider";
import { getDashboardNavigation } from "@/routes/dashboard";

export function StaffProfilePage() {
  const { user } = useAuth();
  return (
    <AuthGuard allowedRoles={["STAFF"]}>
      <DashboardShell
        title="My profile"
        roleLabel="Service provider"
        navigation={getDashboardNavigation("STAFF")}
      >
        <div className="mx-auto max-w-3xl">
          <h1 className="font-heading text-2xl font-semibold sm:text-3xl">
            Service provider profile
          </h1>
          {user ? (
            <dl className="mt-6 grid gap-4 rounded-lg border border-border bg-surface p-5 sm:grid-cols-2">
              <ProfileItem label="Name" value={user.name} />
              <ProfileItem label="Email" value={user.email} />
              <ProfileItem label="Role" value={<Badge>{user.role}</Badge>} />
              {user.phone ? (
                <ProfileItem label="Phone" value={user.phone} />
              ) : null}
            </dl>
          ) : null}
        </div>
      </DashboardShell>
    </AuthGuard>
  );
}

function ProfileItem({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
        {label}
      </dt>
      <dd className="mt-1 text-sm text-foreground">{value}</dd>
    </div>
  );
}
