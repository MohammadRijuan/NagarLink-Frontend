import { UserManagement } from "@/features/user-management/components/user-management";

export default function AdminUsersPage() {
  return (
    <div className="space-y-6">
      <section>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          Administrator workspace
        </p>
        <h1 className="mt-3 font-display text-4xl tracking-tight text-foreground sm:text-5xl">
          Users
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-foreground-secondary">
          View every account, change roles, deactivate access, or remove an
          account entirely.
        </p>
      </section>
      <UserManagement />
    </div>
  );
}
