import { ApplyStaffForm } from "@/features/staff-application/components/apply-staff-form";

export default function ApplyStaffPage() {
  return (
    <div className="max-w-2xl space-y-6">
      <section>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          Citizen dashboard
        </p>
        <h1 className="mt-3 font-display text-4xl tracking-tight text-foreground sm:text-5xl">
          Become a service staff member
        </h1>
        <p className="mt-3 text-base leading-7 text-foreground-secondary">
          Tell us about your experience. Once approved, you can accept service
          invitations from managers and submit quotations.
        </p>
      </section>
      <ApplyStaffForm />
    </div>
  );
}
