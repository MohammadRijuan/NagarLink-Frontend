"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api/errors";
import { useCreatePayment } from "../hooks/use-payments";
import { storePendingPayment } from "../types/payment";

function errorMessage(error: unknown): string {
  return error instanceof ApiError
    ? error.message
    : "Payment could not be started. Please try again.";
}

export function PaymentPanel({ requestId }: { requestId: string }) {
  const createPayment = useCreatePayment(requestId);
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="space-y-3 border border-border bg-surface p-5">
      <h3 className="font-semibold text-foreground">Pay the advance</h3>
      <p className="text-sm leading-6 text-foreground-secondary">
        Pay 15% of the approved fee to confirm the selected quotation. You will
        be redirected to bKash/SSLCommerz to complete the payment securely.
      </p>
      {error && <p className="text-sm text-danger">{error}</p>}
      <Button
        disabled={createPayment.isPending}
        onClick={() => {
          setError(null);
          createPayment.mutate(undefined, {
            onSuccess: (result) => {
              storePendingPayment({
                paymentId: result.paymentId,
                requestId,
              });
              window.location.href = result.paymentUrl;
            },
            onError: (mutationError) => setError(errorMessage(mutationError)),
          });
        }}
      >
        {createPayment.isPending ? "Preparing payment…" : "Pay advance now"}
      </Button>
    </div>
  );
}
