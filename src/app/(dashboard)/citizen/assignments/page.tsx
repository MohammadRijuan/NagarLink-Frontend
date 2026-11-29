import { AssignmentList } from "@/features/assignments/components/assignment-list";

export default function CitizenAssignmentsPage() {
  return (
    <div className="space-y-6">
      <section>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          Citizen dashboard
        </p>
        <h1 className="mt-3 font-display text-4xl tracking-tight text-foreground sm:text-5xl">
          My assignments
        </h1>
      </section>
      <AssignmentList basePath="/citizen/assignments/view" />
    </div>
  );
}
