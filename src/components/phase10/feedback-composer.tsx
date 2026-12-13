"use client";

import { useForm } from "@tanstack/react-form";
import { Star } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useCreateFeedback, useMyFeedback } from "@/hooks/use-phase10";
import { createFeedbackSchema } from "@/validations/phase10";

export function FeedbackComposer({ assignmentId }: { assignmentId: string }) {
  const existing = useMyFeedback();
  const create = useCreateFeedback();
  const [validationError, setValidationError] = useState("");
  const [serverError, setServerError] = useState("");
  const form = useForm({
    defaultValues: { rating: 0, comment: "" },
    onSubmit: async ({ value }) => {
      setValidationError("");
      setServerError("");
      const parsed = createFeedbackSchema.safeParse({
        assignmentId,
        rating: value.rating,
        comment: value.comment || undefined,
      });
      if (!parsed.success) {
        setValidationError(
          parsed.error.issues[0]?.message ?? "Check your rating and comment.",
        );
        return;
      }
      try {
        await create.mutateAsync(parsed.data);
        toast.success("Feedback submitted.");
        form.reset();
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Could not submit feedback.";
        setServerError(message);
        toast.error(message);
      }
    },
  });

  if (existing.isLoading)
    return <LoadingState label="Checking feedback status..." />;
  if (existing.isError)
    return (
      <ErrorState
        title="Could not check feedback eligibility"
        description={existing.error.message}
        onRetry={() => void existing.refetch()}
      />
    );
  if (existing.data?.data.some((item) => item.assignmentId === assignmentId)) {
    return (
      <p className="rounded-md bg-success/10 p-3 text-sm font-medium text-success">
        You have already submitted feedback for this assignment.
      </p>
    );
  }

  return (
    <form
      className="mt-4 space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        event.stopPropagation();
        void form.handleSubmit();
      }}
    >
      <form.Field name="rating">
        {(field) => (
          <fieldset>
            <legend className="text-sm font-medium">
              Your rating{" "}
              <span aria-hidden="true" className="text-destructive">
                *
              </span>
            </legend>
            <div className="mt-2 flex gap-1">
              {[1, 2, 3, 4, 5].map((rating) => (
                <button
                  key={rating}
                  type="button"
                  aria-pressed={field.state.value === rating}
                  aria-label={`${rating} ${rating === 1 ? "star" : "stars"}`}
                  onClick={() => field.handleChange(rating)}
                  className="rounded p-1 text-sunlit-yellow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <Star
                    className={`size-7 ${field.state.value >= rating ? "fill-current" : ""}`}
                    aria-hidden="true"
                  />
                </button>
              ))}
            </div>
          </fieldset>
        )}
      </form.Field>
      <form.Field name="comment">
        {(field) => (
          <div>
            <label
              htmlFor="feedback-comment"
              className="mb-1 block text-sm font-medium"
            >
              Comment <span className="text-muted-foreground">(optional)</span>
            </label>
            <Textarea
              id="feedback-comment"
              value={field.state.value}
              maxLength={2000}
              rows={4}
              onChange={(event) => field.handleChange(event.target.value)}
              placeholder="Share a few details about your experience."
            />
            <p className="mt-1 text-right text-xs text-muted-foreground">
              {field.state.value.length}/2000
            </p>
          </div>
        )}
      </form.Field>
      {validationError || serverError ? (
        <p
          role="alert"
          className="rounded-md border border-destructive/20 bg-destructive/5 px-3 py-2 text-sm text-destructive"
        >
          {validationError || serverError}
        </p>
      ) : null}
      <Button type="submit" disabled={create.isPending}>
        {create.isPending ? "Submitting…" : "Submit feedback"}
      </Button>
    </form>
  );
}
