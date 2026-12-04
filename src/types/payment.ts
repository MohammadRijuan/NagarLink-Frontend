export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "REFUNDED";

export type Payment = {
  id: string;
  requestId?: string;
  amount?: number | string;
  status: PaymentStatus;
  createdAt?: string;
  gatewayResponse?: unknown;
  request?: {
    id: string;
    title?: string;
    status?: string;
  } | null;
};

export type PaymentSummary = {
  id: string;
  status?: PaymentStatus;
  amount?: number | string;
  createdAt?: string;
  gatewayResponse?: unknown;
};

export function paymentRequiresReview(gatewayResponse: unknown) {
  if (!gatewayResponse || typeof gatewayResponse !== "object") return false;
  return (gatewayResponse as Record<string, unknown>).reviewRequired === true;
}

export type CreatePaymentResponse = {
  paymentId: string;
  amount: number | string;
  paymentUrl: string;
};
