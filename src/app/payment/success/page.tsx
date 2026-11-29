import { PaymentResult } from "@/features/payments/components/payment-result";

export default function PaymentSuccessPage() {
  return (
    <PaymentResult
      description="Your advance payment was received. The assigned staff member can now begin work on your request."
      title="Payment successful"
      tone="success"
    />
  );
}
