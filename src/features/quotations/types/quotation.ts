export type QuotationStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface Quotation {
  id: string;
  proposedFee: string;
  status: QuotationStatus;
  staffId: string;
  requestId: string;
  createdAt: string;
}

export interface QuotationListItem extends Quotation {
  staff: { id: string; name: string; email: string };
  request: { id: string; title: string };
}

const SUBMITTED_QUOTATIONS_KEY = "nagarlink.submitted-quotations";

function readSubmittedMap(): Record<string, string> {
  try {
    const raw = window.localStorage.getItem(SUBMITTED_QUOTATIONS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as Record<string, string>;
    }
    // Older format stored a plain array of request ids with no quotation id.
    return {};
  } catch {
    return {};
  }
}

/**
 * The API has no "list my quotations" endpoint, so once a staff member has
 * submitted a quotation for a request there is no cheap way to re-derive
 * that fact — or which quotation id it is — on a later page load. This
 * keeps a small local record (per browser) mapping requestId -> quotationId
 * so the submission form doesn't reappear, and so the staff member can
 * still open and edit their own quotation later via its id.
 */
export function markQuotationSubmitted(
  requestId: string,
  quotationId: string,
): void {
  try {
    const map = readSubmittedMap();
    map[requestId] = quotationId;
    window.localStorage.setItem(SUBMITTED_QUOTATIONS_KEY, JSON.stringify(map));
  } catch {
    // Non-critical convenience; ignore storage errors.
  }
}

export function getSubmittedQuotationId(requestId: string): string | null {
  return readSubmittedMap()[requestId] ?? null;
}

export function hasSubmittedQuotation(requestId: string): boolean {
  return getSubmittedQuotationId(requestId) !== null;
}
