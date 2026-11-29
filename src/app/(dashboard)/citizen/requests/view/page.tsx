"use client";

import { IdQueryPage } from "@/components/id-query-page";
import { RequestDetail } from "@/features/work-requests/components/request-detail";

export default function CitizenRequestDetailRoute() {
  return <IdQueryPage render={(id) => <RequestDetail id={id} />} />;
}
