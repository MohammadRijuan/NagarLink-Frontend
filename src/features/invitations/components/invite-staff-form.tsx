"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAllStaff } from "@/features/admin/hooks/use-staff";
import { ApiError } from "@/lib/api/errors";
import { useCreateInvitation } from "../hooks/use-invitations";

function errorMessage(error: unknown): string {
  return error instanceof ApiError
    ? error.message
    : "The invitation could not be sent. Please try again.";
}

interface InviteStaffFormProps {
  departmentId: string;
  /** The request's division, used to put staff based in the same division first. */
  division?: string;
  invitedStaffIds: readonly string[];
  requestId: string;
}

export function InviteStaffForm({
  departmentId,
  division,
  invitedStaffIds,
  requestId,
}: InviteStaffFormProps) {
  const staffQuery = useAllStaff();
  const createInvitation = useCreateInvitation();
  const [selectedStaffId, setSelectedStaffId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string[]>([]);

  const eligibleStaff = useMemo(() => {
    if (!staffQuery.data) return [];
    const matching = staffQuery.data.filter((staff) =>
      staff.staffCategories.some(
        (item) => item.category.departmentId === departmentId,
      ),
    );
    // Staff based in the same division as the request come first, since
    // they're the most practical choice for an on-site job.
    return [...matching].sort((a, b) => {
      const aMatches = division && a.division === division ? 0 : 1;
      const bMatches = division && b.division === division ? 0 : 1;
      return aMatches - bMatches;
    });
  }, [staffQuery.data, departmentId, division]);

  const alreadyInvited = new Set([...invitedStaffIds, ...sentTo]);

  if (staffQuery.isPending) {
    return (
      <p className="text-sm text-foreground-secondary">
        Loading eligible staff…
      </p>
    );
  }

  if (staffQuery.isError) {
    return (
      <p className="text-sm text-danger">{errorMessage(staffQuery.error)}</p>
    );
  }

  return (
    <form
      className="flex flex-col gap-3 sm:flex-row sm:items-end"
      onSubmit={(event) => {
        event.preventDefault();
        setError(null);
        if (!selectedStaffId) {
          setError("Choose a staff member to invite.");
          return;
        }
        createInvitation.mutate(
          { requestId, staffId: selectedStaffId },
          {
            onSuccess: () => {
              setSentTo((current) => [...current, selectedStaffId]);
              setSelectedStaffId("");
              toast.success("Invitation sent.");
            },
            onError: (mutationError) => {
              setError(errorMessage(mutationError));
              toast.error(errorMessage(mutationError));
            },
          },
        );
      }}
    >
      <div className="flex-1">
        <label
          className="block text-sm font-medium text-foreground"
          htmlFor="staff-select"
        >
          Eligible staff for this department
          {division ? ` — closest to ${division} shown first` : ""}
        </label>
        <select
          className="mt-2 flex min-h-11 w-full rounded-sm border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none focus-visible:border-primary"
          id="staff-select"
          onChange={(event) => setSelectedStaffId(event.target.value)}
          value={selectedStaffId}
        >
          <option value="">Select a staff member</option>
          {eligibleStaff.map((staff) => {
            const location = [staff.district, staff.division]
              .filter(Boolean)
              .join(", ");
            return (
              <option
                disabled={alreadyInvited.has(staff.id)}
                key={staff.id}
                value={staff.id}
              >
                {staff.name}
                {location ? ` — ${location}` : ""}
                {division && staff.division === division
                  ? " (same division)"
                  : ""}
                {alreadyInvited.has(staff.id) ? " (already invited)" : ""}
              </option>
            );
          })}
        </select>
        {eligibleStaff.length === 0 && (
          <p className="mt-2 text-xs text-foreground-secondary">
            No staff are assigned to this department&apos;s categories yet. An
            administrator can assign staff categories.
          </p>
        )}
        {error && <p className="mt-2 text-sm text-danger">{error}</p>}
      </div>
      <Button disabled={createInvitation.isPending} type="submit">
        {createInvitation.isPending ? "Sending…" : "Send invitation"}
      </Button>
    </form>
  );
}
