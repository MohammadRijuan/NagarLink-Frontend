"use client";

import Link from "next/link";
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
import type { CitizenWorkRequest, WorkStatus } from "../types/work-request";
import { WorkRequestStatus } from "./work-request-list";

type TabKey = "all" | "action" | "progress" | "completed" | "closed";

const TAB_STATUSES: Record<Exclude<TabKey, "all">, readonly WorkStatus[]> = {
  action: ["PENDING", "REQUESTED", "CITIZEN_ACCEPTED"],
  progress: ["ADVANCE_PAID", "ASSIGNED"],
  completed: ["COMPLETED"],
  closed: ["REJECTED", "CITIZEN_DECLINED"],
};

const TABS: { key: TabKey; label: string }[] = [
  { key: "all", label: "All" },
  { key: "action", label: "Needs action" },
  { key: "progress", label: "In progress" },
  { key: "completed", label: "Completed" },
  { key: "closed", label: "Closed" },
];

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(date);
}

interface WorkRequestTableProps {
  citizenColumn?: boolean;
  detailHrefBase: string;
  emptyDescription: string;
  error: unknown;
  isError: boolean;
  isPending: boolean;
  requests?: readonly (CitizenWorkRequest & { citizenName?: string })[];
}

export function WorkRequestTable({
  citizenColumn = false,
  detailHrefBase,
  emptyDescription,
  error,
  isError,
  isPending,
  requests,
}: WorkRequestTableProps) {
  if (isPending) {
    return <p className="text-sm text-foreground-secondary">Loading…</p>;
  }

  if (isError) {
    return (
      <p className="text-sm text-danger" role="alert">
        {error instanceof Error
          ? error.message
          : "We couldn't load the requests. Please try again."}
      </p>
    );
  }

  const all = requests ?? [];
  const columns = citizenColumn ? 5 : 4;

  function rowsFor(tab: TabKey) {
    if (tab === "all") return all;
    return all.filter((request) => TAB_STATUSES[tab].includes(request.status));
  }

  return (
    <Tabs defaultValue="all">
      <TabsList aria-label="Filter requests by status">
        {TABS.map((tab) => (
          <TabsTrigger key={tab.key} value={tab.key}>
            {tab.label} ({rowsFor(tab.key).length})
          </TabsTrigger>
        ))}
      </TabsList>

      {TABS.map((tab) => {
        const rows = rowsFor(tab.key);
        return (
          <TabsPanel key={tab.key} value={tab.key}>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Department</TableHead>
                  {citizenColumn && <TableHead>Citizen</TableHead>}
                  <TableHead>Status</TableHead>
                  <TableHead>Submitted</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.length === 0 && (
                  <TableEmpty colSpan={columns}>{emptyDescription}</TableEmpty>
                )}
                {rows.map((request) => (
                  <TableRow key={request.id}>
                    <TableCell>
                      <Link
                        className="font-semibold text-primary underline-offset-4 hover:underline"
                        href={`${detailHrefBase}?id=${request.id}`}
                      >
                        {request.title}
                      </Link>
                    </TableCell>
                    <TableCell className="text-foreground-secondary">
                      {request.department.name}
                    </TableCell>
                    {citizenColumn && (
                      <TableCell className="text-foreground-secondary">
                        {request.citizenName ?? "—"}
                      </TableCell>
                    )}
                    <TableCell>
                      <WorkRequestStatus status={request.status} />
                    </TableCell>
                    <TableCell className="text-foreground-secondary">
                      {formatDate(request.createdAt)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TabsPanel>
        );
      })}
    </Tabs>
  );
}
