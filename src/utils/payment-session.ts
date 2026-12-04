import { z } from "zod";

export const paymentSessionStorageKey = "nagarlink.paymentId.v1";

const paymentIdSchema = z.string().uuid();

export function verifyPaymentSessionStorage() {
  const probeKey = `${paymentSessionStorageKey}.check`;
  try {
    window.sessionStorage.setItem(probeKey, "ok");
    window.sessionStorage.removeItem(probeKey);
  } catch {
    throw new Error(
      "This browser tab cannot retain the payment reference. Enable session storage and try again.",
    );
  }
}

export function retainPaymentId(id: string) {
  const parsed = paymentIdSchema.safeParse(id);
  if (!parsed.success)
    throw new Error("The backend returned an invalid payment ID.");
  window.sessionStorage.setItem(paymentSessionStorageKey, parsed.data);
}

export function readRetainedPaymentId() {
  try {
    const value = window.sessionStorage.getItem(paymentSessionStorageKey);
    if (!value) return { id: null, invalid: false };
    const parsed = paymentIdSchema.safeParse(value);
    if (!parsed.success) {
      window.sessionStorage.removeItem(paymentSessionStorageKey);
      return { id: null, invalid: true };
    }
    return { id: parsed.data, invalid: false };
  } catch {
    return { id: null, invalid: true };
  }
}
