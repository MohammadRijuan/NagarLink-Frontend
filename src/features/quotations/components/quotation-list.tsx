"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { WorkRequestQuotation } from "@/features/work-requests/types/work-request";
import { ApiError } from "@/lib/api/errors";
import { useSelectQuotation } from "../hooks/use-quotations";

function errorMessage(error: unknown): string {
  return error instanceof ApiError
    ? error.message
    : "The quotation could not be selected. Please try again.";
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

interface QuotationListProps {
  canSelect: boolean;
  quotations: WorkRequestQuotation[];
  requestId: string;
}

export function QuotationList({
  canSelect,
  quotations,
  requestId,
}: QuotationListProps) {
  const selectQuotation = useSelectQuotation(requestId);
  const [error, setError] = useState<string | null>(null);
  const [selectingId, setSelectingId] = useState<string | null>(null);

  if (quotations.length === 0) {
    return (
      <p className="text-sm text-foreground-secondary">
        No staff have submitted a quotation yet.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {error && <p className="text-sm text-danger">{error}</p>}
      <ul className="space-y-3">
        {quotations.map((quotation) => (
          <li
            className="flex flex-wrap items-center justify-between gap-3 border border-border p-4"
            key={quotation.id}
          >
            <div>
              <p className="font-semibold text-foreground">
                {quotation.staff.name}
              </p>
              {(quotation.staff.division || quotation.staff.district) && (
                <p className="text-xs text-foreground-secondary">
                  {[quotation.staff.district, quotation.staff.division]
                    .filter(Boolean)
                    .join(", ")}
                </p>
              )}
              <p className="mt-1 font-semibold text-foreground">
                {formatCurrency(quotation.proposedFee)}
              </p>
              <p className="text-xs text-foreground-secondary">
                15% advance:{" "}
                {formatCurrency(String(Number(quotation.proposedFee) * 0.15))}
              </p>
              <p className="mt-1 text-xs text-foreground-secondary">
                Status: {quotation.status.toLowerCase()}
              </p>
            </div>
            {canSelect && quotation.status === "PENDING" && (
              <Button
                disabled={selectQuotation.isPending}
                onClick={() => {
                  setError(null);
                  setSelectingId(quotation.id);
                  selectQuotation.mutate(quotation.id, {
                    onSuccess: () =>
                      toast.success(
                        "Quotation selected. You can now pay the advance.",
                      ),
                    onError: (mutationError) => {
                      setError(errorMessage(mutationError));
                      toast.error(errorMessage(mutationError));
                    },
                  });
                }}
                variant="secondary"
              >
                {selectQuotation.isPending && selectingId === quotation.id
                  ? "Selecting…"
                  : "Select this quotation"}
              </Button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
