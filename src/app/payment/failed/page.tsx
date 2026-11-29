import { PaymentResult } from "@/features/payments/components/payment-result";

export default function PaymentFailedPage() {
  return (
    <PaymentResult
      description="The payment was not completed. No amount was charged. You can return to your request and try paying again."
      title="Payment failed"
      tone="danger"
    />
  );
}
