"use client";

import { useQuery } from "@tanstack/react-query";
import { Bell, CheckCheck } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { listAssignments } from "@/api/phase9.api";
import { listStaffInvitations, listMyQuotations } from "@/api/phase7.api";
import { listWorkRequests } from "@/api/work-request.api";
import { citizenRoutes } from "@/routes/citizen";
import { staffRoutes } from "@/routes/staff";
import type { Assignment } from "@/types/phase9";
import type { WorkRequest } from "@/types/work-request";

type NotificationItem = {
  id: string;
  title: string;
  detail: string;
  timestamp?: string;
  href: string;
};

const pollMs = 30_000;

export function NotificationBell({
  role,
  userId,
}: {
  role: "CITIZEN" | "STAFF";
  userId: string;
}) {
  const [open, setOpen] = useState(false);
  const [seenItems, setSeenItems] = useState<string[]>([]);
  const storageKey = `nagarlink-notifications-seen:${userId}`;
  const requests = useQuery({
    queryKey: ["notifications", "requests", userId],
    queryFn: () =>
      listWorkRequests({ page: 1, limit: 100, sortBy: "updatedAt", sortOrder: "desc" }),
    enabled: role === "CITIZEN",
    refetchInterval: pollMs,
  });
  const invitations = useQuery({
    queryKey: ["notifications", "invitations", userId],
    queryFn: () =>
      listStaffInvitations({ page: 1, limit: 100, sortBy: "updatedAt", sortOrder: "desc" }),
    enabled: role === "STAFF",
    refetchInterval: pollMs,
  });
  const quotations = useQuery({
    queryKey: ["notifications", "quotations", userId],
    queryFn: () =>
      listMyQuotations({ page: 1, limit: 100, sortBy: "updatedAt", sortOrder: "desc" }),
    enabled: role === "STAFF",
    refetchInterval: pollMs,
  });
  const assignments = useQuery({
    queryKey: ["notifications", "assignments", userId],
    queryFn: listAssignments,
    refetchInterval: pollMs,
  });

  useEffect(() => {
    const saved = window.localStorage.getItem(storageKey);
    if (saved) {
      try {
        const parsed: unknown = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.every((item) => typeof item === "string")) {
          setSeenItems(parsed);
        }
      } catch {
        window.localStorage.removeItem(storageKey);
      }
    }
  }, [storageKey]);

  const items = useMemo(() => {
    const result: NotificationItem[] = [];
    if (role === "CITIZEN") {
      for (const request of requests.data?.data ?? []) {
        result.push({
          id: `request-${request.id}`,
          title: request.title,
          detail: requestOutcome(request.status),
          timestamp: request.updatedAt ?? request.createdAt,
          href: citizenRoutes.workRequestDetail(request.id),
        });
      }
    }
    if (role === "STAFF") {
      for (const invitation of invitations.data?.data ?? []) {
        result.push({
          id: `invitation-${invitation.id}`,
          title: invitation.request?.title ?? "Work invitation",
          detail: `Invitation ${invitation.status.toLowerCase()}`,
          timestamp: invitation.updatedAt ?? invitation.createdAt,
          href: staffRoutes.invitationDetail(invitation.id),
        });
      }
      for (const quotation of quotations.data?.data ?? []) {
        result.push({
          id: `quotation-${quotation.id}`,
          title: quotation.request?.title ?? "Quotation",
          detail: `Quotation ${quotation.status.toLowerCase()}`,
          timestamp: quotation.updatedAt ?? quotation.createdAt,
          href: staffRoutes.quotationDetail(quotation.id),
        });
      }
    }
    for (const assignment of assignments.data?.data ?? []) {
      result.push({
        id: `assignment-${assignment.id}`,
        title: assignment.request?.title ?? "Assignment",
        detail: assignmentOutcome(assignment.status),
        timestamp: assignment.updatedAt ?? assignment.createdAt,
        href:
          role === "CITIZEN"
            ? citizenRoutes.assignmentDetail(assignment.id)
            : staffRoutes.assignmentDetail(assignment.id),
      });
    }
    return result.sort((a, b) => toTime(b.timestamp) - toTime(a.timestamp));
  }, [assignments.data, invitations.data, quotations.data, requests.data, role]);

  const signature = (item: NotificationItem) => `${item.id}:${item.detail}`;
  const unread = items.filter((item) => !seenItems.includes(signature(item))).length;

  const markSeen = () => {
    const signatures = items.map(signature);
    setSeenItems(signatures);
    window.localStorage.setItem(storageKey, JSON.stringify(signatures));
  };

  return (
    <div className="relative">
      <button
        type="button"
        className="relative inline-flex size-10 items-center justify-center rounded-md text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary"
        aria-label={unread ? `Notifications, ${unread} new` : "Notifications"}
        aria-expanded={open}
        onClick={() => {
          const nextOpen = !open;
          setOpen(nextOpen);
          if (nextOpen) markSeen();
        }}
      >
        <Bell className="size-5" aria-hidden="true" />
        {unread > 0 ? (
          <span className="absolute right-0.5 top-0.5 inline-flex min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold leading-4 text-white">
            {unread > 99 ? "99+" : unread}
          </span>
        ) : null}
      </button>
      {open ? (
        <section
          className="absolute right-0 top-12 z-50 w-[min(24rem,calc(100vw-1.5rem))] overflow-hidden rounded-lg border border-border bg-surface shadow-xl"
          aria-label="Notifications"
        >
          <header className="flex items-center justify-between border-b border-border px-4 py-3">
            <div>
              <h2 className="font-heading font-semibold">Notifications</h2>
              <p className="text-xs text-muted-foreground">
                Current outcomes, refreshed every 30 seconds
              </p>
            </div>
            <button
              type="button"
              onClick={markSeen}
              className="rounded p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
              aria-label="Mark notifications as seen"
              title="Mark as seen"
            >
              <CheckCheck className="size-4" aria-hidden="true" />
            </button>
          </header>
          <div className="max-h-[min(65vh,28rem)] overflow-y-auto">
            {items.length ? (
              <ul className="divide-y divide-border">
                {items.map((item) => (
                  <li key={item.id}>
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="block px-4 py-3 hover:bg-muted/60"
                    >
                      <span className="block truncate text-sm font-medium text-foreground">
                        {item.title}
                      </span>
                      <span className="mt-1 block text-sm text-muted-foreground">
                        {item.detail}
                      </span>
                      {item.timestamp ? (
                        <time className="mt-1 block text-xs text-muted-foreground">
                          {new Date(item.timestamp).toLocaleString("en-BD")}
                        </time>
                      ) : null}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-4 py-8 text-center text-sm text-muted-foreground">
                No outcomes to show yet.
              </p>
            )}
          </div>
        </section>
      ) : null}
    </div>
  );
}

function requestOutcome(status: WorkRequest["status"]) {
  switch (status) {
    case "PENDING":
      return "Work request submitted and awaiting review";
    case "REQUESTED":
      return "Work request accepted; review staff quotations";
    case "REJECTED":
      return "Work request was rejected";
    case "CITIZEN_ACCEPTED":
      return "A quotation was selected";
    case "CITIZEN_DECLINED":
      return "Work request was declined";
    case "ADVANCE_PAID":
      return "Advance payment received";
    case "ASSIGNED":
      return "Staff assigned to the work request";
    case "COMPLETED":
      return "Work request completed";
    default:
      return `Work request status: ${status.toLowerCase()}`;
  }
}

function assignmentOutcome(status: Assignment["status"]) {
  if (status === "COMPLETION_SUBMITTED") return "Completion submitted for review";
  if (status === "COMPLETED") return "Assignment completed";
  return "Assignment in progress";
}

function toTime(value?: string) {
  if (!value) return 0;
  const timestamp = new Date(value).getTime();
  return Number.isNaN(timestamp) ? 0 : timestamp;
}
