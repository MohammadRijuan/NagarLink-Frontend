export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "REFUNDED";

export interface CreatePaymentResult {
  paymentId: string;
  amount: string;
  paymentUrl: string;
}

export interface PaymentDetail {
  id: string;
  status: PaymentStatus;
  amount: string;
  currency: string;
  requestId: string;
  paidAt: string | null;
  createdAt: string;
  request: { id: string; title: string };
}

export const PAYMENT_STORAGE_KEY = "nagarlink.pending-payment";

export interface StoredPaymentPointer {
  paymentId: string;
  requestId: string;
}

export function storePendingPayment(pointer: StoredPaymentPointer): void {
  try {
    window.sessionStorage.setItem(PAYMENT_STORAGE_KEY, JSON.stringify(pointer));
  } catch {
    // Session storage may be unavailable; the user can still look up the
    // request manually after returning from the gateway.
  }
}

export function readPendingPayment(): StoredPaymentPointer | null {
  try {
    const raw = window.sessionStorage.getItem(PAYMENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredPaymentPointer>;
    if (
      typeof parsed.paymentId !== "string" ||
      typeof parsed.requestId !== "string"
    ) {
      return null;
    }
    return { paymentId: parsed.paymentId, requestId: parsed.requestId };
  } catch {
    return null;
  }
}
