import { InvitationDetailPage } from "@/components/phase7/invitation-detail-page";

export default async function ManagerInvitationDetailRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <InvitationDetailPage id={id} userRole="MANAGER" />;
}
