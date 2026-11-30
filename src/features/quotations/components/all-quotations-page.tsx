"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Badge, type BadgeVariant } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableEmpty,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsPanel, TabsTrigger } from "@/components/ui/tabs";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import { ApiError } from "@/lib/api/errors";
import {
  useAllQuotations,
  useDeleteQuotation,
  useUpdateQuotationStatus,
} from "../hooks/use-quotations";
import type { QuotationListItem, QuotationStatus } from "../types/quotation";

const STATUS_BADGE: Record<QuotationStatus, BadgeVariant> = {
  PENDING: "warning",
  APPROVED: "success",
  REJECTED: "danger",
};

const TABS: { key: QuotationStatus | "all"; label: string }[] = [
  { key: "all", label: "All" },
  { key: "PENDING", label: "Pending" },
  { key: "APPROVED", label: "Approved" },
  { key: "REJECTED", label: "Rejected" },
];

function errorMessage(error: unknown): string {
  return error instanceof ApiError
    ? error.message
    : "This action could not be completed. Please try again.";
}

function rowsFor(items: QuotationListItem[], key: QuotationStatus | "all") {
  if (key === "all") return items;
  return items.filter((item) => item.status === key);
}

export function AllQuotationsPage() {
  const userQuery = useCurrentUser();
  const quotationsQuery = useAllQuotations(1, 100);
  const updateStatus = useUpdateQuotationStatus();
  const deleteQuotation = useDeleteQuotation();
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const isAdmin = userQuery.data?.role === "ADMIN";

  if (quotationsQuery.isPending) {
    return <p className="text-sm text-foreground-secondary">Loading…</p>;
  }

  if (quotationsQuery.isError) {
    return (
      <p className="text-sm text-danger">
        {errorMessage(quotationsQuery.error)}
      </p>
    );
  }

  const items = quotationsQuery.data.data;

  return (
    <div className="space-y-6">
      <section>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          Oversight
        </p>
        <h1 className="mt-3 font-display text-4xl tracking-tight text-foreground sm:text-5xl">
          Quotations
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-foreground-secondary">
          Every quotation submitted across all requests. Override a status if
          needed, or remove one entirely.
        </p>
      </section>

      <Tabs defaultValue="all">
        <TabsList aria-label="Filter quotations by status">
          {TABS.map((tab) => (
            <TabsTrigger key={tab.key} value={tab.key}>
              {tab.label} ({rowsFor(items, tab.key).length})
            </TabsTrigger>
          ))}
        </TabsList>
        {TABS.map((tab) => {
          const rows = rowsFor(items, tab.key);
          return (
            <TabsPanel key={tab.key} value={tab.key}>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Request</TableHead>
                    <TableHead>Staff</TableHead>
                    <TableHead>Fee</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>
                      <span className="sr-only">Actions</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.length === 0 && (
                    <TableEmpty colSpan={5}>
                      No quotations in this group.
                    </TableEmpty>
                  )}
                  {rows.map((quotation) => (
                    <TableRow key={quotation.id}>
                      <TableCell className="font-semibold">
                        {quotation.request.title}
                      </TableCell>
                      <TableCell className="text-foreground-secondary">
                        {quotation.staff.name}
                      </TableCell>
                      <TableCell className="text-foreground-secondary">
                        {quotation.proposedFee}
                      </TableCell>
                      <TableCell>
                        <Badge variant={STATUS_BADGE[quotation.status]}>
                          {quotation.status.toLowerCase()}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            className="flex min-h-9 rounded-sm border border-border bg-surface px-2 py-1 text-xs text-foreground outline-none focus-visible:border-primary"
                            disabled={updateStatus.isPending}
                            onChange={(event) =>
                              updateStatus.mutate(
                                {
                                  id: quotation.id,
                                  status: event.target.value as QuotationStatus,
                                },
                                {
                                  onSuccess: () =>
                                    toast.success("Status updated."),
                                  onError: (error) =>
                                    toast.error(errorMessage(error)),
                                },
                              )
                            }
                            value={quotation.status}
                          >
                            <option value="PENDING">Pending</option>
                            <option value="APPROVED">Approved</option>
                            <option value="REJECTED">Rejected</option>
                          </select>
                          {isAdmin &&
                            (confirmDeleteId === quotation.id ? (
                              <>
                                <Button
                                  className="px-2 py-1 text-xs"
                                  disabled={deleteQuotation.isPending}
                                  onClick={() =>
                                    deleteQuotation.mutate(quotation.id, {
                                      onSuccess: () => {
                                        toast.success("Quotation deleted.");
                                        setConfirmDeleteId(null);
                                      },
                                      onError: (error) =>
                                        toast.error(errorMessage(error)),
                                    })
                                  }
                                  variant="secondary"
                                >
                                  Confirm
                                </Button>
                                <Button
                                  className="px-2 py-1 text-xs"
                                  onClick={() => setConfirmDeleteId(null)}
                                  variant="quiet"
                                >
                                  Cancel
                                </Button>
                              </>
                            ) : (
                              <Button
                                className="px-2 py-1 text-xs"
                                onClick={() => setConfirmDeleteId(quotation.id)}
                                variant="quiet"
                              >
                                Delete
                              </Button>
                            ))}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TabsPanel>
          );
        })}
      </Tabs>
    </div>
  );
}
