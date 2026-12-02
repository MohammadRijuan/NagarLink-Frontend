import { Badge } from "@/components/ui/badge";
import type { InvitationStatus, QuotationStatus } from "@/types/phase7";

export function InvitationStatusBadge({
  status,
}: {
  status: InvitationStatus;
}) {
  return (
    <Badge
      variant={
        status === "ACCEPTED"
          ? "success"
          : status === "REJECTED"
            ? "destructive"
            : "warning"
      }
    >
      {status}
    </Badge>
  );
}

export function QuotationStatusBadge({ status }: { status: QuotationStatus }) {
  return (
    <Badge
      variant={
        status === "APPROVED"
          ? "success"
          : status === "REJECTED"
            ? "destructive"
            : "warning"
      }
    >
      {status}
    </Badge>
  );
}
