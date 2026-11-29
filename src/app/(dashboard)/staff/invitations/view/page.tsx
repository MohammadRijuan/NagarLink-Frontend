"use client";

import { IdQueryPage } from "@/components/id-query-page";
import { InvitationDetail } from "@/features/invitations/components/invitation-detail";

export default function StaffInvitationDetailRoute() {
  return <IdQueryPage render={(id) => <InvitationDetail id={id} />} />;
}
