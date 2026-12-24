"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { AuthGuard } from "@/components/auth/auth-guard";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { FeedbackComposer } from "@/components/phase10/feedback-composer";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { Button } from "@/components/ui/button";
import { FoundationDialog } from "@/components/ui/dialog";
import { useUser } from "@/hooks/use-phase6";
import {
  useAssignment,
  useAssignments,
  useDeleteWorkAttachment,
  useReviewAssignment,
  useSubmitAssignmentCompletion,
  useUploadWorkAttachment,
  useWorkAttachment,
  useWorkAttachments,
} from "@/hooks/use-phase9";
import { useAuth } from "@/providers/auth-provider";
import { getDashboardNavigation } from "@/routes/dashboard";
import type {
  Assignment,
  AssignmentStatus,
  WorkAttachment,
} from "@/types/phase9";
import type { UserRole } from "@/types/role";

const assignmentPath = (role: UserRole, id: string) =>
  `/dashboard/${role.toLowerCase()}/assignments/${id}`;
const label: Record<AssignmentStatus, string> = {
  ONGOING: "Ongoing",
  COMPLETION_SUBMITTED: "Awaiting review",
  COMPLETED: "Completed",
};

function AssignmentStatusLabel({ status }: { status: string }) {
  const known = status in label ? label[status as AssignmentStatus] : status;
  return (
    <span className="inline-flex rounded-full bg-muted px-2.5 py-1 text-xs font-semibold text-foreground">
      {known}
    </span>
  );
}

function formatBdt(value?: number | string | null) {
  if (value == null || !Number.isFinite(Number(value))) return "Not provided";
  return `BDT ${Number(value).toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function getRemainingBalance(
  amount?: number | string | null,
  advanceAmount?: number | string | null,
) {
  if (
    amount == null ||
    advanceAmount == null ||
    !Number.isFinite(Number(amount)) ||
    !Number.isFinite(Number(advanceAmount))
  ) {
    return "Not provided";
  }

  return formatBdt(Number(amount) - Number(advanceAmount));
}

function AssignmentRow({
  assignment,
  role,
}: {
  assignment: Assignment;
  role: UserRole;
}) {
  return (
    <tr className="border-t border-border">
      <td className="px-4 py-3">
        <Link
          className="font-medium text-primary hover:underline"
          href={assignmentPath(role, assignment.id)}
        >
          {assignment.request?.title ??
            `Assignment ${assignment.id.slice(0, 8)}`}
        </Link>
      </td>
      <td className="px-4 py-3">
        <AssignmentStatusLabel status={assignment.status} />
      </td>
      <td className="px-4 py-3">
        {assignment.request?.city ??
          assignment.request?.division ??
          "Not available"}
      </td>
      <td className="px-4 py-3">
        {assignment.updatedAt
          ? new Date(assignment.updatedAt).toLocaleDateString("en-BD")
          : "Not available"}
      </td>
    </tr>
  );
}

export function AssignmentsPage({
  userRole,
  id,
}: {
  userRole: UserRole;
  id?: string;
}) {
  return (
    <AuthGuard allowedRoles={[userRole]}>
      <DashboardShell
        title={id ? "Assignment details" : "Assignments"}
        roleLabel={
          userRole === "STAFF"
            ? "Service provider"
            : userRole[0] + userRole.slice(1).toLowerCase()
        }
        navigation={getDashboardNavigation(userRole)}
      >
        {id ? (
          <AssignmentDetail id={id} role={userRole} />
        ) : (
          <AssignmentList role={userRole} />
        )}
      </DashboardShell>
    </AuthGuard>
  );
}

function AssignmentList({ role }: { role: UserRole }) {
  const query = useAssignments();
  return (
    <main className="mx-auto max-w-6xl">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-secondary">
          Work progress
        </p>
        <h1 className="mt-2 font-heading text-2xl font-semibold sm:text-3xl">
          Assignments
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Assignments appear after the backend confirms payment.
        </p>
      </div>
      <section
        className="mt-6 overflow-hidden rounded-lg border border-border bg-surface"
        aria-label="Assignment list"
      >
        {query.isLoading ? (
          <LoadingState label="Loading assignments..." />
        ) : query.isError ? (
          <ErrorState
            title="Could not load assignments"
            description={query.error.message}
            onRetry={() => void query.refetch()}
          />
        ) : (query.data?.data.length ?? 0) === 0 ? (
          <EmptyState
            title="No assignments yet"
            description="When an assignment is created for your account, it will appear here."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted/50 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Work request</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Location</th>
                  <th className="px-4 py-3">Updated</th>
                </tr>
              </thead>
              <tbody>
                {query.data?.data.map((assignment) => (
                  <AssignmentRow
                    key={assignment.id}
                    assignment={assignment}
                    role={role}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

function AttachmentList({
  assignment,
  role,
}: {
  assignment: Assignment;
  role: UserRole;
}) {
  const attachments = useWorkAttachments(assignment.id);
  const deletion = useDeleteWorkAttachment(assignment.id);
  const [deleting, setDeleting] = useState<WorkAttachment | null>(null);
  const [selectedId, setSelectedId] = useState("");
  const selected = useWorkAttachment(selectedId);
  const remove = async () => {
    if (!deleting) return;
    try {
      await deletion.mutateAsync(deleting.id);
      toast.success("Attachment deleted.");
      setDeleting(null);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not delete attachment.",
      );
    }
  };
  if (attachments.isLoading)
    return <LoadingState label="Loading attachments..." />;
  if (attachments.isError)
    return (
      <ErrorState
        title="Could not load attachments"
        description={attachments.error.message}
        onRetry={() => void attachments.refetch()}
      />
    );
  const items = attachments.data?.data ?? [];
  if (!items.length)
    return (
      <EmptyState
        title="No attachments"
        description="The assigned staff member has not uploaded any work files."
      />
    );
  return (
    <>
      <ul className="divide-y divide-border">
        {items.map((item) => (
          <li
            key={item.id}
            className="flex flex-wrap items-center justify-between gap-3 py-3"
          >
            <div>
              <p className="text-sm font-medium">
                {item.originalName ??
                  item.fileName ??
                  `Attachment ${item.id.slice(0, 8)}`}
              </p>
              <p className="text-xs text-muted-foreground">
                {item.createdAt
                  ? new Date(item.createdAt).toLocaleString("en-BD")
                  : "Date not available"}
                {item.size ? ` · ${(item.size / 1024).toFixed(0)} KB` : ""}
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setSelectedId(item.id)}
              >
                Details
              </Button>
              {item.url || item.fileUrl ? (
                <a
                  className="self-center text-sm font-medium text-primary underline"
                  href={item.url ?? item.fileUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open file
                </a>
              ) : null}
              {role === "STAFF" && assignment.status === "ONGOING" ? (
                <Button
                  size="sm"
                  variant="outline"
                  disabled={deletion.isPending}
                  onClick={() => setDeleting(item)}
                >
                  Delete
                </Button>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
      {selectedId ? (
        <div
          className="mt-3 rounded-md bg-muted/50 p-3 text-sm"
          aria-live="polite"
        >
          {selected.isLoading ? (
            "Loading attachment details…"
          ) : selected.isError ? (
            <span className="text-destructive">{selected.error.message}</span>
          ) : (
            <span>
              {selected.data?.data.mimeType ?? "File type not provided"}
              {selected.data?.data.size
                ? ` · ${(selected.data.data.size / 1024).toFixed(0)} KB`
                : ""}
            </span>
          )}
          <Button
            className="ml-2"
            size="sm"
            variant="ghost"
            onClick={() => setSelectedId("")}
          >
            Close details
          </Button>
        </div>
      ) : null}
      <FoundationDialog
        open={deleting !== null}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title="Delete this attachment?"
        description={`This removes ${deleting?.originalName ?? deleting?.fileName ?? "the selected attachment"} from the assignment.`}
      >
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setDeleting(null)}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            disabled={deletion.isPending}
            onClick={() => void remove()}
          >
            {deletion.isPending ? "Deleting…" : "Delete attachment"}
          </Button>
        </div>
      </FoundationDialog>
    </>
  );
}

function AssignmentDetail({ id, role }: { id: string; role: UserRole }) {
  const query = useAssignment(id);
  const [reviewChoice, setReviewChoice] = useState<
    "COMPLETED" | "ONGOING" | null
  >(null);
  if (query.isLoading) return <LoadingState label="Loading assignment..." />;
  if (query.isError)
    return (
      <div className="mx-auto max-w-5xl">
        <ErrorState
          title="Could not load assignment"
          description={query.error.message}
          onRetry={() => void query.refetch()}
        />
      </div>
    );
  const assignment = query.data?.data;
  if (!assignment)
    return (
      <EmptyState
        title="Assignment unavailable"
        description="The assignment could not be found."
      />
    );
  return (
    <AssignmentWorkspace
      assignment={assignment}
      role={role}
      reviewChoice={reviewChoice}
      setReviewChoice={setReviewChoice}
    />
  );
}

function AssignmentWorkspace({
  assignment,
  role,
  reviewChoice,
  setReviewChoice,
}: {
  assignment: Assignment;
  role: UserRole;
  reviewChoice: "COMPLETED" | "ONGOING" | null;
  setReviewChoice: (value: "COMPLETED" | "ONGOING" | null) => void;
}) {
  const { user } = useAuth();
  const citizenUserQuery = useUser(assignment.citizenId ?? "");
  const staffUserQuery = useUser(
    assignment.staffId ?? assignment.staff?.id ?? "",
  );
  const upload = useUploadWorkAttachment(assignment.id);
  const submit = useSubmitAssignmentCompletion(assignment.id);
  const review = useReviewAssignment(assignment.id);
  const [file, setFile] = useState<File | null>(null);
  const [serverError, setServerError] = useState("");
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const attachments = useWorkAttachments(assignment.id);
  const attachmentCount = attachments.data?.data.length ?? 0;
  const submitCompletion = async () => {
    setServerError("");
    try {
      await submit.mutateAsync();
      toast.success("Completion submitted for review.");
      setConfirmSubmit(false);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Could not submit completion.";
      setServerError(message);
      toast.error(message);
    }
  };
  const executeReview = async () => {
    if (!reviewChoice) return;
    try {
      await review.mutateAsync(reviewChoice);
      toast.success(
        reviewChoice === "COMPLETED"
          ? "Assignment approved."
          : "Assignment returned for corrections.",
      );
      setReviewChoice(null);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Could not update assignment.";
      setServerError(message);
      toast.error(message);
    }
  };
  const uploadFile = async () => {
    if (!file) return;
    setServerError("");
    if (file.size === 0) {
      setServerError("Choose a file that contains data.");
      return;
    }
    try {
      await upload.mutateAsync(file);
      setFile(null);
      toast.success("Attachment uploaded.");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Could not upload attachment.";
      setServerError(message);
      toast.error(message);
    }
  };
  const canManage = role === "MANAGER" || role === "ADMIN";
  const isAssignedStaff =
    role === "STAFF" &&
    Boolean(user) &&
    (user?.id === (assignment.staffId ?? assignment.staff?.id) ||
      user?.email === assignment.staff?.email);
  const citizenPhone =
    assignment.request?.phone ??
    assignment.citizen?.phone ??
    citizenUserQuery.data?.data.phone;
  const staffPhone = assignment.staff?.phone ?? staffUserQuery.data?.data.phone;
  const approvedFee =
    assignment.amount ??
    assignment.request?.approvedFee ??
    assignment.approvedFee ??
    assignment.selectedQuotation?.proposedFee ??
    assignment.quotation?.proposedFee ??
    assignment.request?.selectedQuotation?.proposedFee ??
    assignment.request?.quotations?.find(
      (quotation) => quotation.id === assignment.request?.selectedQuotationId,
    )?.proposedFee;
  return (
    <main className="mx-auto max-w-5xl">
      <Link
        href={`/dashboard/${role.toLowerCase()}/assignments`}
        className="text-sm font-medium text-primary hover:underline"
      >
        ← All assignments
      </Link>
      <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-secondary">
            Assignment
          </p>
          <h1 className="mt-2 font-heading text-2xl font-semibold">
            {assignment.request?.title ??
              `Assignment ${assignment.id.slice(0, 8)}`}
          </h1>
        </div>
        <AssignmentStatusLabel status={assignment.status} />
      </div>
      <section className="mt-6 rounded-lg border border-border bg-surface p-5">
        <h2 className="font-heading text-lg font-semibold">Work details</h2>
        <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
          {assignment.request?.description ??
            "No request description was included."}
        </p>
        <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-muted-foreground">Location</dt>
            <dd className="mt-1 font-medium">
              {[
                assignment.request?.address,
                assignment.request?.city,
                assignment.request?.division,
              ]
                .filter(Boolean)
                .join(", ") || "Not available"}
            </dd>
          </div>
          {assignment.request?.postalCode ? (
            <div>
              <dt className="text-muted-foreground">Postal code</dt>
              <dd className="mt-1 font-medium">{assignment.request.postalCode}</dd>
            </div>
          ) : null}
          <div>
            <dt className="text-muted-foreground">Approved fee</dt>
            <dd className="mt-1 font-medium">
              {approvedFee != null && Number.isFinite(Number(approvedFee))
                ? `৳${Number(approvedFee).toLocaleString("en-BD")}`
                : "Not provided"}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Provider</dt>
            <dd className="mt-1 font-medium">
              {assignment.staff?.name ?? "Assigned provider"}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Created</dt>
            <dd className="mt-1 font-medium">
              {assignment.createdAt
                ? new Date(assignment.createdAt).toLocaleString("en-BD")
                : "Not available"}
            </dd>
          </div>
        </dl>
      </section>
      <section className="mt-5 rounded-lg border border-border bg-surface p-5">
        <h2 className="font-heading text-lg font-semibold">Contact details</h2>
        <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-muted-foreground">Citizen</dt>
            <dd className="mt-1 font-medium">{assignment.citizen?.name ?? "Not available"}</dd>
            {citizenPhone ? (
              <a className="mt-1 block text-primary hover:underline" href={`tel:${citizenPhone}`}>
                {citizenPhone}
              </a>
            ) : <p className="mt-1 text-muted-foreground">Phone unavailable</p>}
            {assignment.citizen?.email ? <a className="mt-1 block text-primary hover:underline" href={`mailto:${assignment.citizen.email}`}>{assignment.citizen.email}</a> : null}
          </div>
          <div>
            <dt className="text-muted-foreground">Service provider</dt>
            <dd className="mt-1 font-medium">{assignment.staff?.name ?? "Not available"}</dd>
            {staffPhone ? <a className="mt-1 block text-primary hover:underline" href={`tel:${staffPhone}`}>{staffPhone}</a> : <p className="mt-1 text-muted-foreground">Phone unavailable</p>}
            {assignment.staff?.email ? <a className="mt-1 block text-primary hover:underline" href={`mailto:${assignment.staff.email}`}>{assignment.staff.email}</a> : null}
          </div>
        </dl>
      </section>
      <section className="mt-5 rounded-lg border border-border bg-surface p-5">
        <h2 className="font-heading text-lg font-semibold">Payment summary</h2>
        <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-muted-foreground">Total agreed amount</dt>
            <dd className="mt-1 font-semibold">
              {formatBdt(assignment.amount)}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Advance fee paid (15%)</dt>
            <dd className="mt-1 font-semibold">
              {formatBdt(assignment.advanceFee ?? assignment.advanceAmount)}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Remaining balance</dt>
            <dd className="mt-1 font-semibold">
              {assignment.remainingFee != null
                ? formatBdt(assignment.remainingFee)
                : getRemainingBalance(
                    assignment.amount,
                    assignment.advanceFee ?? assignment.advanceAmount,
                  )}
            </dd>
          </div>
        </dl>
      </section>
      <section className="mt-5 rounded-lg border border-border bg-surface p-5">
        <h2 className="font-heading text-lg font-semibold">Work timeline</h2>
        <ol className="mt-4 grid gap-3 sm:grid-cols-3">
          {(["ONGOING", "COMPLETION_SUBMITTED", "COMPLETED"] as const).map(
            (status, index) => (
              <li
                key={status}
                className={`rounded-md border p-3 text-sm ${assignment.status === status ? "border-primary bg-primary/5" : "border-border"}`}
              >
                <p className="font-semibold">
                  {index + 1}. {label[status]}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {status === "ONGOING"
                    ? "Work in progress; corrections return here."
                    : status === "COMPLETION_SUBMITTED"
                      ? "Submitted work awaits Manager/Admin review."
                      : "Review approved the submitted work."}
                </p>
              </li>
            ),
          )}
        </ol>
      </section>
      <section className="mt-5 rounded-lg border border-border bg-surface p-5">
        <div>
          <h2 className="font-heading text-lg font-semibold">Attachments</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            At least one attachment must be available before completion can be
            submitted.
          </p>
        </div>
        <div className="mt-3">
          <AttachmentList assignment={assignment} role={role} />
        </div>
        {isAssignedStaff && assignment.status === "ONGOING" ? (
          <div className="mt-4 flex flex-wrap items-end gap-3 border-t border-border pt-4">
            <div className="min-w-0 flex-1">
              <label
                htmlFor="assignment-file"
                className="mb-1 block text-sm font-medium"
              >
                Choose a work file
              </label>
              <input
                id="assignment-file"
                type="file"
                onChange={(event) => setFile(event.target.files?.[0] ?? null)}
                className="block w-full text-sm file:mr-3 file:rounded-md file:border-0 file:bg-muted file:px-3 file:py-2"
              />
            </div>
            <Button
              onClick={() => void uploadFile()}
              disabled={!file || upload.isPending}
            >
              {upload.isPending ? "Uploading…" : "Upload attachment"}
            </Button>
          </div>
        ) : null}
      </section>
      {serverError ? (
        <p
          role="alert"
          className="mt-4 rounded-md border border-destructive/20 bg-destructive/5 px-3 py-2 text-sm text-destructive"
        >
          {serverError}
        </p>
      ) : null}
      {isAssignedStaff && assignment.status === "ONGOING" ? (
        <div className="mt-5 rounded-lg border border-border bg-surface p-5">
          <h2 className="font-heading text-lg font-semibold">
            Submit completed work
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            The backend requires at least one attachment. The attachment list
            must load successfully and contain a file before submission is
            enabled.
          </p>
          <Button
            className="mt-4"
            disabled={
              attachmentCount < 1 ||
              attachments.isLoading ||
              attachments.isError ||
              submit.isPending
            }
            onClick={() => setConfirmSubmit(true)}
          >
            {submit.isPending ? "Submitting…" : "Submit for review"}
          </Button>
        </div>
      ) : null}
      <FoundationDialog
        open={confirmSubmit}
        onOpenChange={setConfirmSubmit}
        title="Submit this work for review?"
        description="After submission, a Manager or Admin reviews the assignment. They may approve it or return it to Ongoing for corrections."
      >
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setConfirmSubmit(false)}>
            Cancel
          </Button>
          <Button
            disabled={submit.isPending}
            onClick={() => void submitCompletion()}
          >
            {submit.isPending ? "Submitting…" : "Confirm submission"}
          </Button>
        </div>
      </FoundationDialog>
      {canManage && assignment.status === "COMPLETION_SUBMITTED" ? (
        <div className="mt-5 flex flex-wrap gap-3 rounded-lg border border-border bg-surface p-5">
          <Button onClick={() => setReviewChoice("COMPLETED")}>
            Approve completion
          </Button>
          <Button variant="outline" onClick={() => setReviewChoice("ONGOING")}>
            Return for corrections
          </Button>
        </div>
      ) : null}
      {role === "CITIZEN" && assignment.status === "COMPLETED" ? (
        <section className="mt-5 rounded-lg border border-border bg-surface p-5">
          <h2 className="font-heading text-lg font-semibold">
            Share your feedback
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Rate the completed assignment from one to five stars. Each
            assignment can receive feedback once.
          </p>
          <FeedbackComposer assignmentId={assignment.id} />
        </section>
      ) : null}
      <FoundationDialog
        open={reviewChoice !== null}
        onOpenChange={(open) => {
          if (!open) setReviewChoice(null);
        }}
        title={
          reviewChoice === "COMPLETED"
            ? "Approve completed work?"
            : "Return work for correction?"
        }
        description={
          reviewChoice === "COMPLETED"
            ? "This marks the assignment COMPLETED."
            : "This moves the assignment back to ONGOING so the assigned staff member can make corrections."
        }
      >
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setReviewChoice(null)}>
            Cancel
          </Button>
          <Button
            disabled={review.isPending}
            onClick={() => void executeReview()}
          >
            {review.isPending ? "Saving…" : "Confirm review"}
          </Button>
        </div>
      </FoundationDialog>
    </main>
  );
}
