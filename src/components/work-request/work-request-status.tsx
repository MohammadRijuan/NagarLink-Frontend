import { Badge } from "@/components/ui/badge";
import type { WorkRequestStatus } from "@/types/work-request";

const statusLabels: Record<WorkRequestStatus, string> = {
  PENDING: "Pending",
  REQUESTED: "Requested",
  ACCEPTED: "Accepted",
  CITIZEN_ACCEPTED: "Citizen accepted",
  CITIZEN_DECLINED: "Citizen declined",
  ADVANCE_PAID: "Advance paid",
  ASSIGNED: "Assigned",
  COMPLETED: "Completed",
  REJECTED: "Rejected",
};

export function WorkRequestStatusBadge({
  status,
}: {
  status: WorkRequestStatus;
}) {
  return (
    <Badge
      className={
        `whitespace-nowrap ${
          status === "COMPLETED"
            ? "border-success/20 bg-success/10 text-success"
            : status === "REJECTED" || status === "CITIZEN_DECLINED"
              ? "border-destructive/20 bg-destructive/10 text-destructive"
              : "border-primary/20 bg-primary/10 text-primary"
        }`
      }
    >
      {statusLabels[status] ?? status}
    </Badge>
  );
}

export function deleteErrorMessage(statusCode: number, fallback: string) {
  if (statusCode === 400) {
    return "Only PENDING work requests can be deleted.";
  }
  if (statusCode === 403) {
    return "You can delete only your own work requests.";
  }
  if (statusCode === 404) {
    return "This work request no longer exists.";
  }
  return fallback;
}
