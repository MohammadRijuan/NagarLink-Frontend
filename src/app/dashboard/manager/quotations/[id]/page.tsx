import { QuotationDetailPage } from "@/components/phase7/quotation-detail-page";

export default async function ManagerQuotationDetailRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <QuotationDetailPage id={id} userRole="MANAGER" />;
}
