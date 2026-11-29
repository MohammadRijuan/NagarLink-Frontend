"use client";

import { IdQueryPage } from "@/components/id-query-page";
import { AssignmentDetail } from "@/features/assignments/components/assignment-detail";

export default function StaffAssignmentDetailRoute() {
  return <IdQueryPage render={(id) => <AssignmentDetail id={id} />} />;
}
