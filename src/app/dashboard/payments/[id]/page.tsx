import { PaymentDetailPage } from "@/components/payment/payment-detail-page";

export default async function PaymentDetailRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <PaymentDetailPage id={id} />;
}
