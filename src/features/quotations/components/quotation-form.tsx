"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { ApiError } from "@/lib/api/errors";
import { useCreateQuotation } from "../hooks/use-quotations";

function errorMessage(error: unknown): string {
  return error instanceof ApiError
    ? error.message
    : "The quotation could not be submitted. Please try again.";
}

export function QuotationForm({ requestId }: { requestId: string }) {
  const [proposedFee, setProposedFee] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const createQuotation = useCreateQuotation(requestId);

  if (submitted) {
    return (
      <p className="border border-success/30 bg-success/10 px-4 py-3 text-sm text-success">
        Your quotation has been submitted. The citizen will be notified.
      </p>
    );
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
            onSuccess: () => setSubmitted(true),
            onError: (mutationError) => setError(errorMessage(mutationError)),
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
