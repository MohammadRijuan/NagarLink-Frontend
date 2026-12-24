"use client";

import { ExternalLink, Eye, Paperclip } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { AuthGuard } from "@/components/auth/auth-guard";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { Button } from "@/components/ui/button";
import { FoundationDialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { StatusTabs } from "@/components/ui/status-tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import {
  useUpdateWorkRequestStatus,
  useWorkRequest,
  useWorkRequests,
} from "@/hooks/use-work-request";
import { useAuth } from "@/providers/auth-provider";
import { useAssignments } from "@/hooks/use-phase9";
import { adminRoutes } from "@/routes/admin";
import { getDashboardNavigation } from "@/routes/dashboard";
import { managerRoutes } from "@/routes/manager";
import { paymentRequiresReview } from "@/types/payment";
import type { WorkRequest, WorkRequestStatus } from "@/types/work-request";
import { WorkRequestStatusBadge } from "./work-request-status";

type Filter = "ALL" | WorkRequestStatus;

export function ManagerAdminWorkRequestsPage() {
  const { user } = useAuth();
  const role = user?.role === "MANAGER" ? "MANAGER" : "ADMIN";
  const invitationsPath =
    role === "MANAGER" ? managerRoutes.invitations : adminRoutes.invitations;
  const [filter, setFilter] = useState<Filter>("ALL");
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewing, setViewing] = useState<WorkRequest | null>(null);
  const [isRejecting, setIsRejecting] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const query = useWorkRequests({
    page,
    limit: 10,
    sortBy: "createdAt",
    sortOrder: "desc",
    searchTerm: searchTerm.trim() || undefined,
    status: filter === "ALL" ? undefined : filter,
  });
  const assignmentsQuery = useAssignments();
  const assignedRequestIds = new Set(
    (assignmentsQuery.data?.data ?? [])
      .map((assignment) => assignment.requestId ?? assignment.request?.id)
      .filter((id): id is string => Boolean(id)),
  );
  const visibleRequests = (query.data?.data ?? []).filter(
    (request) =>
      request.status !== "ASSIGNED" &&
      request.status !== "COMPLETED" &&
      !assignedRequestIds.has(request.id),
  );
  const viewingDetailQuery = useWorkRequest(viewing?.id ?? "");
  const viewingDetail = viewingDetailQuery.data?.data;
  const statusMutation = useUpdateWorkRequestStatus();

  const updateStatus = async (
    request: WorkRequest,
    status: "REQUESTED" | "REJECTED",
    reason?: string,
  ) => {
    try {
      await statusMutation.mutateAsync({
        id: request.id,
        payload: { status, rejectionReason: reason },
      });
      toast.success(
        status === "REQUESTED"
          ? "Request accepted. Staff can now be invited."
          : "Request rejected.",
      );
      setViewing(null);
      setIsRejecting(false);
      setRejectionReason("");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not update request status.",
      );
    }
  };

  return (
    <AuthGuard allowedRoles={["MANAGER", "ADMIN"]}>
      <DashboardShell
        title="Work requests"
        roleLabel={role === "MANAGER" ? "Manager" : "Administrator"}
        navigation={getDashboardNavigation(role)}
      >
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="font-heading text-2xl font-semibold sm:text-3xl">
                Work requests
              </h1>
              {query.data?.meta ? (
                <p className="mt-1 text-sm text-muted-foreground">
                  {query.data.meta.total} request
                  {query.data.meta.total === 1 ? "" : "s"} in this account
                </p>
              ) : null}
            </div>
            <Button
              variant="outline"
              size="sm"
              disabled={query.isFetching}
              onClick={() => void query.refetch()}
            >
              {query.isFetching ? "Refreshing..." : "Refresh requests"}
            </Button>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            Review incoming requests. Accepting moves a request to REQUESTED,
            enabling staff invitations and quotations.
          </p>
          <div className="mt-5">
            <StatusTabs
              ariaLabel="Work request status"
              value={filter}
              onValueChange={(value) => {
                setFilter(value);
                setPage(1);
              }}
              tabs={[
                { value: "ALL", label: "All" },
                { value: "PENDING", label: "Pending review" },
                { value: "REQUESTED", label: "Accepted" },
                { value: "REJECTED", label: "Rejected" },
              ]}
            />
          </div>
          <div className="mt-4">
            <Input
              value={searchTerm}
              onChange={(event) => {
                setSearchTerm(event.target.value);
                setPage(1);
              }}
              placeholder="Search requests"
              aria-label="Search work requests"
            />
          </div>
          <div className="mt-4 overflow-x-auto rounded-lg border border-border bg-surface">
            {query.isLoading ? (
              <LoadingState label="Loading work requests..." />
            ) : query.isError ? (
              <ErrorState
                title="Could not load work requests"
                description={
                  query.error instanceof Error ? query.error.message : undefined
                }
                onRetry={() => void query.refetch()}
              />
            ) : visibleRequests.length === 0 ? (
              <EmptyState
                title="No work requests"
                description={
                  filter === "ALL"
                    ? "The API returned no work requests for this account. Refresh after a Citizen submits a request."
                    : "No requests match this status. Try All or refresh the list."
                }
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Request</TableHead>
                    <TableHead>Citizen</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead className="w-36">Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visibleRequests.map((request) => (
                    <TableRow key={request.id}>
                      <TableCell className="w-[30%] min-w-56">
                        <p className="font-medium">{request.title}</p>
                        <div className="mt-1 grid grid-cols-[minmax(0,1fr)_2rem] items-center gap-1">
                          <p className="min-w-0 truncate text-xs text-muted-foreground">
                            {truncateWords(request.description, 5)}
                          </p>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-8 shrink-0"
                            aria-label={`View full details for ${request.title}`}
                            onClick={() => {
                              setViewing(request);
                              setIsRejecting(false);
                              setRejectionReason("");
                            }}
                          >
                            <Eye className="size-4" aria-hidden="true" />
                          </Button>
                        </div>
                      </TableCell>
                      <TableCell>
                        {request.citizen?.name ?? "Citizen"}
                      </TableCell>
                      <TableCell>{request.department?.name ?? "—"}</TableCell>
                      <TableCell>
                        {[request.city, request.division]
                          .filter(Boolean)
                          .join(", ")}
                      </TableCell>
                      <TableCell className="min-w-36">
                        <WorkRequestStatusBadge status={request.status} />
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-end gap-2">
                          {request.status === "REQUESTED" ? (
                            <Link
                              href={`${invitationsPath}?requestId=${encodeURIComponent(request.id)}`}
                              className="inline-flex h-8 items-center justify-center whitespace-nowrap rounded-md border border-primary px-3 text-sm font-medium text-primary hover:bg-muted"
                            >
                              <span className="whitespace-nowrap">Invite matching Staff</span>
                            </Link>
                          ) : null}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
          {query.data?.meta ? (
            <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
              <span>
                Page {query.data.meta.page} of{" "}
                {Math.max(query.data.meta.totalPages, 1)}
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((value) => value - 1)}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= query.data.meta.totalPages}
                  onClick={() => setPage((value) => value + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          ) : null}
          <FoundationDialog
            open={viewing !== null}
            onOpenChange={(open) => {
              if (!open) {
                setViewing(null);
                setIsRejecting(false);
                setRejectionReason("");
              }
            }}
            title={viewing?.title ?? "Work request details"}
            description="Full request details"
            className="max-w-2xl"
            footer={
              viewing?.status === "PENDING" ? (
                isRejecting ? (
                  <>
                    <Button
                      variant="outline"
                      disabled={statusMutation.isPending}
                      onClick={() => {
                        setIsRejecting(false);
                        setRejectionReason("");
                      }}
                    >
                      Back
                    </Button>
                    <Button
                      variant="destructive"
                      disabled={
                        !rejectionReason.trim() || statusMutation.isPending
                      }
                      onClick={() =>
                        viewing &&
                        void updateStatus(
                          viewing,
                          "REJECTED",
                          rejectionReason.trim(),
                        )
                      }
                    >
                      {statusMutation.isPending
                        ? "Rejecting..."
                        : "Confirm rejection"}
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      variant="outline"
                      disabled={statusMutation.isPending}
                      onClick={() => setIsRejecting(true)}
                    >
                      Reject
                    </Button>
                    <Button
                      disabled={statusMutation.isPending}
                      onClick={() =>
                        viewing && void updateStatus(viewing, "REQUESTED")
                      }
                    >
                      {statusMutation.isPending
                        ? "Accepting..."
                        : "Accept request"}
                    </Button>
                  </>
                )
              ) : null
            }
          >
            {viewing ? (
              <div className="grid gap-5">
                {isRejecting ? (
                  <label
                    className="grid gap-2 text-sm"
                    htmlFor="rejection-reason"
                  >
                    Rejection reason (required)
                    <Textarea
                      id="rejection-reason"
                      value={rejectionReason}
                      onChange={(event) =>
                        setRejectionReason(event.target.value)
                      }
                      rows={4}
                      autoFocus
                    />
                  </label>
                ) : (
                  <p className="whitespace-pre-wrap text-sm leading-6 text-foreground">
                    {viewing.description}
                  </p>
                )}
                {!isRejecting &&
                getRequestAttachment(viewingDetail ?? viewing) ? (
                  <AttachmentPreview
                    attachment={getRequestAttachment(viewingDetail ?? viewing)!}
                  />
                ) : null}
                {!isRejecting ? (
                  <dl className="grid gap-4 border-t border-border pt-4 sm:grid-cols-2">
                    <Detail label="Citizen" value={viewing.citizen?.name} />
                    <Detail
                      label="Department"
                      value={viewing.department?.name}
                    />
                    <Detail label="Division" value={viewing.division} />
                    <Detail label="City" value={viewing.city} />
                    <Detail label="Address" value={viewing.address} />
                    <Detail label="Postal code" value={viewing.postalCode} />
                    <Detail label="Status" value={viewing.status} />
                  </dl>
                ) : null}
                {!isRejecting ? (
                  <section className="border-t border-border pt-4">
                    <h3 className="font-heading text-base font-semibold">
                      Payments
                    </h3>
                    {viewingDetailQuery.isLoading ? (
                      <div className="mt-3">
                        <LoadingState label="Loading request payments..." />
                      </div>
                    ) : viewingDetailQuery.isError ? (
                      <ErrorState
                        title="Could not load request payments"
                        description={viewingDetailQuery.error.message}
                        onRetry={() => void viewingDetailQuery.refetch()}
                      />
                    ) : viewingDetail?.payments === undefined ? (
                      <p className="mt-2 text-sm text-warning">
                        Payment records were not included in this work-request
                        response.
                      </p>
                    ) : viewingDetail.payments.length === 0 ? (
                      <p className="mt-2 text-sm text-muted-foreground">
                        No payments are attached to this request.
                      </p>
                    ) : (
                      <ul className="mt-3 divide-y divide-border rounded-md border border-border">
                        {viewingDetail.payments.map((payment) => {
                          const reviewRequired = paymentRequiresReview(
                            payment.gatewayResponse,
                          );
                          const amount = Number(payment.amount);
                          const hasAmount =
                            payment.amount !== undefined &&
                            Number.isFinite(amount);
                          const createdAt = payment.createdAt
                            ? new Date(payment.createdAt)
                            : undefined;
                          const createdAtLabel =
                            createdAt && !Number.isNaN(createdAt.getTime())
                              ? createdAt.toLocaleString("en-BD")
                              : undefined;
                          return (
                            <li
                              key={payment.id}
                              className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between"
                            >
                              <div className="text-sm">
                                <p className="font-medium">
                                  {payment.status ?? "Status unavailable"}
                                  {payment.status === "PENDING" &&
                                  reviewRequired
                                    ? " · Review required"
                                    : ""}
                                </p>
                                <p className="mt-1 text-muted-foreground">
                                  {hasAmount
                                    ? `BDT ${amount.toFixed(2)}`
                                    : "Amount unavailable"}
                                  {createdAtLabel ? ` · ${createdAtLabel}` : ""}
                                </p>
                              </div>
                              <Link
                                className="inline-flex h-9 items-center justify-center rounded-md border border-border px-3 text-sm font-medium hover:bg-muted"
                                href={`/dashboard/payments/${encodeURIComponent(payment.id)}`}
                              >
                                Payment details
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </section>
                ) : null}
              </div>
            ) : null}
          </FoundationDialog>
        </div>
      </DashboardShell>
    </AuthGuard>
  );
}

function truncateWords(value: string, maxWords: number) {
  const words = value.trim().split(/\s+/);
  return words.length > maxWords
    ? `${words.slice(0, maxWords).join(" ")}…`
    : value;
}

function Detail({ label, value }: { label: string; value?: string | null }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </dt>
      <dd className="mt-1 text-sm">{value || "Not provided"}</dd>
    </div>
  );
}

type RequestAttachment = { url: string; name: string };

function getRequestAttachment(request: WorkRequest): RequestAttachment | null {
  const candidates = [
    request.attachment,
    ...(request.attachments ?? []),
    request.attachmentUrl,
    request.fileUrl,
  ];
  for (const candidate of candidates) {
    if (typeof candidate === "string" && /^https?:\/\//i.test(candidate)) {
      return { url: candidate, name: fileNameFromUrl(candidate) };
    }
    if (candidate && typeof candidate === "object") {
      const url = candidate.url ?? candidate.fileUrl;
      if (url && /^https?:\/\//i.test(url)) {
        return {
          url,
          name:
            candidate.originalName ?? candidate.fileName ?? fileNameFromUrl(url),
        };
      }
    }
  }
  const url = request.description
    .match(/https?:\/\/[^\s<>"']+/i)?.[0]
    ?.replace(/[),.;]+$/, "");
  return url ? { url, name: fileNameFromUrl(url) } : null;
}

function fileNameFromUrl(value: string): string {
  try {
    return decodeURIComponent(
      new URL(value).pathname.split("/").filter(Boolean).at(-1) ||
        "Attached file",
    );
  } catch {
    return "Attached file";
  }
}

function AttachmentPreview({ attachment }: { attachment: RequestAttachment }) {
  const image = /\.(?:avif|gif|jpe?g|png|webp|bmp)(?:$|[?#])/i.test(attachment.url);
  const pdf = /\.pdf(?:$|[?#])/i.test(attachment.url);
  return (
    <section className="border-t border-border pt-4">
      <h3 className="mb-3 flex items-center gap-2 font-heading text-base font-semibold">
        <Paperclip className="size-4" aria-hidden="true" /> Attachment preview
      </h3>
      {image ? (
        <a
          href={attachment.url}
          target="_blank"
          rel="noreferrer"
          className="block overflow-hidden rounded-md border border-border bg-muted"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={attachment.url}
            alt={attachment.name}
            className="max-h-96 w-full object-contain"
          />
        </a>
      ) : pdf ? (
        <iframe
          src={attachment.url}
          title={`Preview of ${attachment.name}`}
          className="h-[min(65vh,36rem)] w-full rounded-md border border-border"
        />
      ) : (
        <p className="rounded-md border border-border bg-muted/40 p-3 text-sm text-muted-foreground">
          Preview is unavailable for this file type. Open the attachment to view
          it.
        </p>
      )}
      <a
        href={attachment.url}
        target="_blank"
        rel="noreferrer"
        className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
      >
        {attachment.name} <ExternalLink className="size-3.5" aria-hidden="true" />
      </a>
    </section>
  );
}
