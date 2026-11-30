"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import { FeedbackForm } from "@/features/feedback/components/feedback-form";
import { useMyFeedback } from "@/features/feedback/hooks/use-feedback";
import { ApiError } from "@/lib/api/errors";
import {
  useAssignment,
  useReviewAssignmentCompletion,
  useSubmitAssignmentCompletion,
  useUploadWorkAttachment,
} from "../hooks/use-assignments";

function errorMessage(error: unknown): string {
  return error instanceof ApiError
    ? error.message
    : "This action could not be completed. Please try again.";
}

function formatCurrency(value: string): string {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return value;
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function AssignmentDetail({ id }: { id: string }) {
  const userQuery = useCurrentUser();
  const assignmentQuery = useAssignment(id);
  const uploadAttachment = useUploadWorkAttachment(id);
  const submitCompletion = useSubmitAssignmentCompletion(id);
  const reviewCompletion = useReviewAssignmentCompletion(id);
  const myFeedbackQuery = useMyFeedback();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  if (assignmentQuery.isPending || userQuery.isPending) {
    return <p className="text-sm text-foreground-secondary">Loading…</p>;
  }

  if (assignmentQuery.isError || !userQuery.data) {
    return (
      <p className="text-sm text-danger">
        {errorMessage(assignmentQuery.error)}
      </p>
    );
  }

  const assignment = assignmentQuery.data;
  const role = userQuery.data.role;
  const isStaff = role === "STAFF" && assignment.staffId === userQuery.data.id;
  const isManagerOrAdmin = role === "MANAGER" || role === "ADMIN";
  const isCitizen =
    role === "CITIZEN" && assignment.citizenId === userQuery.data.id;
  const hasFeedback = myFeedbackQuery.data?.some(
    (item) => item.assignmentId === assignment.id,
  );

  return (
    <div className="space-y-6">
      <section className="border border-border bg-surface p-6">
        <h1 className="font-display text-3xl tracking-tight text-foreground">
          {assignment.request.title}
        </h1>
        <p className="mt-2 text-sm leading-6 text-foreground-secondary">
          {assignment.request.description}
        </p>
        <dl className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="font-medium text-foreground">Location</dt>
            <dd className="text-foreground-secondary">
              {assignment.request.address}, {assignment.request.city}
            </dd>
          </div>
          <div>
            <dt className="font-medium text-foreground">Agreed fee</dt>
            <dd className="text-foreground-secondary">
              {formatCurrency(assignment.amount)} (advance paid:{" "}
              {formatCurrency(assignment.advanceAmount)})
            </dd>
          </div>
          {assignment.request.phone && (
            <div>
              <dt className="font-medium text-foreground">
                Site contact number
              </dt>
              <dd className="text-foreground-secondary">
                {assignment.request.phone}
              </dd>
            </div>
          )}
          {isStaff && (
            <div>
              <dt className="font-medium text-foreground">Citizen contact</dt>
              <dd className="text-foreground-secondary">
                {assignment.citizen.name} · {assignment.citizen.email}
                {assignment.citizen.phone
                  ? ` · ${assignment.citizen.phone}`
                  : ""}
              </dd>
            </div>
          )}
          {(isCitizen || isManagerOrAdmin) && (
            <div>
              <dt className="font-medium text-foreground">Staff contact</dt>
              <dd className="text-foreground-secondary">
                {assignment.staff.name} · {assignment.staff.email}
                {assignment.staff.phone ? ` · ${assignment.staff.phone}` : ""}
              </dd>
            </div>
          )}
        </dl>
      </section>

      <section className="space-y-4 border border-border bg-surface p-6">
        <h2 className="font-semibold text-foreground">Work attachments</h2>
        {error && <p className="text-sm text-danger">{error}</p>}
        <ul className="space-y-2">
          {assignment.attachments.map((attachment) => (
            <li key={attachment.id}>
              <a
                className="text-sm font-semibold text-primary underline-offset-4 hover:underline"
                href={attachment.fileUrl}
                rel="noreferrer"
                target="_blank"
              >
                {attachment.fileName ?? "View attachment"}
              </a>
            </li>
          ))}
          {assignment.attachments.length === 0 && (
            <li className="text-sm text-foreground-secondary">
              No attachments uploaded yet.
            </li>
          )}
        </ul>

        {isStaff && assignment.status === "ONGOING" && (
          <div className="flex flex-wrap items-center gap-3 border-t border-border pt-4">
            <input
              accept="image/*,.pdf"
              className="text-sm"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                setError(null);
                uploadAttachment.mutate(file, {
                  onError: (mutationError) => {
                    setError(errorMessage(mutationError));
                    toast.error(errorMessage(mutationError));
                  },
                  onSuccess: () => {
                    if (fileInputRef.current) {
                      fileInputRef.current.value = "";
                    }
                    toast.success("Attachment uploaded.");
                  },
                });
              }}
              ref={fileInputRef}
              type="file"
            />
            {uploadAttachment.isPending && (
              <span className="text-sm text-foreground-secondary">
                Uploading…
              </span>
            )}
          </div>
        )}

        {isStaff && assignment.status === "ONGOING" && (
          <Button
            disabled={
              submitCompletion.isPending || assignment.attachments.length === 0
            }
            onClick={() =>
              submitCompletion.mutate(undefined, {
                onSuccess: () => toast.success("Submitted for review."),
                onError: (mutationError) => {
                  setError(errorMessage(mutationError));
                  toast.error(errorMessage(mutationError));
                },
              })
            }
          >
            {submitCompletion.isPending
              ? "Submitting…"
              : "Submit work for review"}
          </Button>
        )}
        {isStaff &&
          assignment.status === "ONGOING" &&
          assignment.attachments.length === 0 && (
            <p className="text-xs text-foreground-secondary">
              Upload at least one attachment before submitting.
            </p>
          )}
      </section>

      {isManagerOrAdmin && assignment.status === "COMPLETION_SUBMITTED" && (
        <section className="space-y-3 border border-border bg-surface p-6">
          <h2 className="font-semibold text-foreground">Review completion</h2>
          <div className="flex flex-wrap gap-3">
            <Button
              disabled={reviewCompletion.isPending}
              onClick={() =>
                reviewCompletion.mutate("COMPLETED", {
                  onSuccess: () => toast.success("Completion approved."),
                  onError: (mutationError) => {
                    setError(errorMessage(mutationError));
                    toast.error(errorMessage(mutationError));
                  },
                })
              }
            >
              Approve completion
            </Button>
            <Button
              disabled={reviewCompletion.isPending}
              onClick={() =>
                reviewCompletion.mutate("ONGOING", {
                  onSuccess: () =>
                    toast.success("Sent back to the staff member."),
                  onError: (mutationError) => {
                    setError(errorMessage(mutationError));
                    toast.error(errorMessage(mutationError));
                  },
                })
              }
              variant="secondary"
            >
              Send back for more work
            </Button>
          </div>
        </section>
      )}

      {isCitizen && assignment.status === "COMPLETED" && !hasFeedback && (
        <section className="space-y-3 border border-border bg-surface p-6">
          <h2 className="font-semibold text-foreground">Share your feedback</h2>
          <FeedbackForm assignmentId={assignment.id} />
        </section>
      )}

      {isCitizen && assignment.status === "COMPLETED" && hasFeedback && (
        <p className="border border-success/30 bg-success/10 p-4 text-sm text-success">
          Thank you — you have already submitted feedback for this work.
        </p>
      )}
    </div>
  );
}
