"use client";

import { IdQueryPage } from "@/components/id-query-page";
import { ManagerRequestDetail } from "@/features/work-requests/components/manager-request-detail";

export default function ManagerRequestDetailRoute() {
  return <IdQueryPage render={(id) => <ManagerRequestDetail id={id} />} />;
}
