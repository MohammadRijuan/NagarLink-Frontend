import { StaffApplicationList } from "@/features/staff-application/components/staff-application-list";

export default function AdminStaffApplicationsPage() {
  return (
    <div className="space-y-6">
      <section>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          Administrator workspace
        </p>
        <h1 className="mt-3 font-display text-4xl tracking-tight text-foreground sm:text-5xl">
          Staff applications
        </h1>
      </section>
      <StaffApplicationList />
    </div>
  );
}
