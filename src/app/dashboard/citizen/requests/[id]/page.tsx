import { WorkRequestDetailPage } from "@/components/work-request/work-request-detail-page";

export default async function CitizenWorkRequestDetailRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <WorkRequestDetailPage id={id} />;
}
