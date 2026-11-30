"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { ApiError } from "@/lib/api/errors";
import { useCreateFeedback } from "../hooks/use-feedback";

function errorMessage(error: unknown): string {
  return error instanceof ApiError
    ? error.message
    : "Feedback could not be submitted. Please try again.";
}

export function FeedbackForm({ assignmentId }: { assignmentId: string }) {
  const createFeedback = useCreateFeedback();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  if (submitted) {
    return (
      <p className="border border-success/30 bg-success/10 px-4 py-3 text-sm text-success">
        Thank you for your feedback.
      </p>
    );
  }

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        setError(null);
        createFeedback.mutate(
          { assignmentId, rating, comment: comment.trim() || undefined },
          {
            onSuccess: () => {
              setSubmitted(true);
              toast.success("Thank you for your feedback.");
            },
            onError: (mutationError) => {
              setError(errorMessage(mutationError));
              toast.error(errorMessage(mutationError));
            },
          },
        );
      }}
    >
      <FormField id="rating" label="Rating">
        <fieldset
          aria-label="Rating out of 5"
          className="flex gap-2 border-0 p-0"
        >
          {[1, 2, 3, 4, 5].map((value) => (
            <label
              className={`flex size-10 cursor-pointer items-center justify-center rounded-sm border text-sm font-semibold ${
                rating === value
                  ? "border-primary bg-primary-soft text-primary"
                  : "border-border text-foreground-secondary"
              }`}
              key={value}
            >
              <input
                checked={rating === value}
                className="sr-only"
                name="rating"
                onChange={() => setRating(value)}
                type="radio"
                value={value}
              />
              {value}
            </label>
          ))}
        </fieldset>
      </FormField>
      <FormField id="comment" label="Comment (optional)">
        <textarea
          className="min-h-28 w-full rounded-sm border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none focus-visible:border-primary"
          id="comment"
          maxLength={2000}
          onChange={(event) => setComment(event.target.value)}
          value={comment}
        />
      </FormField>
      {error && <p className="text-sm text-danger">{error}</p>}
      <Button disabled={createFeedback.isPending} type="submit">
        {createFeedback.isPending ? "Submitting…" : "Submit feedback"}
      </Button>
    </form>
  );
}
