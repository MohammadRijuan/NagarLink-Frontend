import { PaymentResult } from "@/features/payments/components/payment-result";

export default function PaymentUnderReviewPage() {
  return (
    <PaymentResult
      description="Your payment was flagged for a manual risk review. An administrator will confirm it shortly, and your request will update automatically once approved."
      title="Payment under review"
      tone="pending"
    />
  );
}
