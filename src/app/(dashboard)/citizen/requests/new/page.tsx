import { CreateRequestForm } from "@/features/work-requests/components/create-request-form";

export default function NewCitizenRequestPage() {
  return (
    <div className="max-w-2xl space-y-6">
      <section>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          Citizen dashboard
        </p>
        <h1 className="mt-3 font-display text-4xl tracking-tight text-foreground sm:text-5xl">
          New service request
        </h1>
        <p className="mt-3 text-base leading-7 text-foreground-secondary">
          Tell us what you need help with and where. A manager will review it
          and invite qualified staff.
        </p>
      </section>
      <CreateRequestForm />
    </div>
  );
}
