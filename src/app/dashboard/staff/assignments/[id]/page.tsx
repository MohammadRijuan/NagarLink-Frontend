import { AssignmentsPage } from "@/components/phase9/assignments-page";

export default async function StaffAssignmentDetailRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <AssignmentsPage userRole="STAFF" id={id} />;
}
