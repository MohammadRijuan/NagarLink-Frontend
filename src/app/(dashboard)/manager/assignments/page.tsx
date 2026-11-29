import { AssignmentList } from "@/features/assignments/components/assignment-list";

export default function ManagerAssignmentsPage() {
  return (
    <div className="space-y-6">
      <section>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          Manager workspace
        </p>
        <h1 className="mt-3 font-display text-4xl tracking-tight text-foreground sm:text-5xl">
          Assignments
        </h1>
      </section>
      <AssignmentList basePath="/manager/assignments/view" />
    </div>
  );
}
