import { PaymentResult } from "@/features/payments/components/payment-result";

export default function PaymentCancelledPage() {
  return (
    <PaymentResult
      description="You cancelled the payment before it was completed. You can return to your request and try again whenever you are ready."
      title="Payment cancelled"
      tone="pending"
    />
  );
}
