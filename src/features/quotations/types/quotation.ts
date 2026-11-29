export type QuotationStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface Quotation {
  id: string;
  proposedFee: string;
  status: QuotationStatus;
  staffId: string;
  requestId: string;
  createdAt: string;
}
