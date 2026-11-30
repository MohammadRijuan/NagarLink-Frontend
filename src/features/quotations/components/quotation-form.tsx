"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { ApiError } from "@/lib/api/errors";
import {
  useCreateQuotation,
  useQuotation,
  useUpdateQuotation,
} from "../hooks/use-quotations";
import {
  getSubmittedQuotationId,
  markQuotationSubmitted,
} from "../types/quotation";

function errorMessage(error: unknown): string {
  return error instanceof ApiError
    ? error.message
    : "The quotation could not be submitted. Please try again.";
}

function isAlreadySubmittedError(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    error.statusCode === 409 &&
    error.message.toLowerCase().includes("already submitted")
  );
}

function EditSubmittedQuotation({ quotationId }: { quotationId: string }) {
  const quotationQuery = useQuotation(quotationId);
  const updateQuotation = useUpdateQuotation(quotationId);
  const [fee, setFee] = useState("");
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (quotationQuery.isPending) {
    return (
      <p className="text-sm text-foreground-secondary">
        Loading your quotation…
      </p>
    );
  }

  if (quotationQuery.isError) {
    return (
      <p className="border border-success/30 bg-success/10 px-4 py-3 text-sm text-success">
        Your quotation has already been submitted for this request.
      </p>
    );
  }

  const quotation = quotationQuery.data;

  if (quotation.status !== "PENDING") {
    return (
      <p className="border border-success/30 bg-success/10 px-4 py-3 text-sm text-success">
        Your quotation of {quotation.proposedFee} BDT is{" "}
        {quotation.status.toLowerCase()}.
      </p>
    );
  }

  if (!editing) {
    return (
      <div className="space-y-2 border border-success/30 bg-success/10 p-4">
        <p className="text-sm text-success">
          You submitted a quotation of {quotation.proposedFee} BDT. It is still
          pending the citizen&apos;s decision.
        </p>
        <Button
          onClick={() => {
            setEditing(true);
            setFee(quotation.proposedFee);
          }}
          variant="secondary"
        >
          Edit fee
        </Button>
      </div>
    );
  }

  return (
    <form
      className="space-y-3"
      onSubmit={(event) => {
        event.preventDefault();
        setError(null);
        const amount = Number(fee);
        if (!Number.isFinite(amount) || amount <= 0) {
          setError("Enter a fee greater than zero.");
          return;
        }
        updateQuotation.mutate(amount, {
          onSuccess: () => {
            setEditing(false);
            toast.success("Quotation updated.");
          },
          onError: (mutationError) => {
            setError(errorMessage(mutationError));
            toast.error(errorMessage(mutationError));
          },
        });
      }}
    >
      <FormField
        error={error ?? undefined}
        id="edit-fee"
        label="Proposed fee (BDT)"
      >
        <Input
          id="edit-fee"
          inputMode="decimal"
          min="1"
          onChange={(event) => setFee(event.target.value)}
          type="number"
          value={fee}
        />
      </FormField>
      <div className="flex gap-3">
        <Button disabled={updateQuotation.isPending} type="submit">
          {updateQuotation.isPending ? "Saving…" : "Save"}
        </Button>
        <Button onClick={() => setEditing(false)} type="button" variant="quiet">
          Cancel
        </Button>
      </div>
    </form>
  );
}

export function QuotationForm({ requestId }: { requestId: string }) {
  const [proposedFee, setProposedFee] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submittedQuotationId, setSubmittedQuotationId] = useState(() =>
    typeof window === "undefined" ? null : getSubmittedQuotationId(requestId),
  );
  const createQuotation = useCreateQuotation(requestId);

  if (submittedQuotationId) {
    return <EditSubmittedQuotation quotationId={submittedQuotationId} />;
  }

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        setError(null);
        const fee = Number(proposedFee);
        if (!Number.isFinite(fee) || fee <= 0) {
          setError("Enter a fee greater than zero.");
          return;
        }
        createQuotation.mutate(
          { requestId, proposedFee: fee },
          {
            onSuccess: (quotation) => {
              markQuotationSubmitted(requestId, quotation.id);
              setSubmittedQuotationId(quotation.id);
              toast.success("Quotation submitted.");
            },
            onError: (mutationError) => {
              if (isAlreadySubmittedError(mutationError)) {
                setError(
                  "You already submitted a quotation for this request from another device or browser.",
                );
                return;
              }
              setError(errorMessage(mutationError));
              toast.error(errorMessage(mutationError));
            },
          },
        );
      }}
    >
      <FormField
        error={error ?? undefined}
        id="proposed-fee"
        label="Your proposed fee (BDT)"
      >
        <Input
          id="proposed-fee"
          inputMode="decimal"
          min="1"
          onChange={(event) => setProposedFee(event.target.value)}
          required
          type="number"
          value={proposedFee}
        />
      </FormField>
      <p className="text-xs text-foreground-secondary">
        The citizen pays 15% of this amount as an advance before work begins.
      </p>
      <Button disabled={createQuotation.isPending} type="submit">
        {createQuotation.isPending ? "Submitting…" : "Submit quotation"}
      </Button>
    </form>
  );
}
