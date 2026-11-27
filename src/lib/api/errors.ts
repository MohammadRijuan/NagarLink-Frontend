export class ApiError extends Error {
  readonly statusCode: number;

  constructor(message: string, statusCode: number, name = "ApiError") {
    super(message);
    this.name = name;
    this.statusCode = statusCode;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function normalizeApiError(
  payload: unknown,
  statusCode: number,
): ApiError {
  const message =
    isRecord(payload) && typeof payload.message === "string"
      ? payload.message
      : `Request failed with status ${statusCode}.`;
  const name =
    isRecord(payload) && typeof payload.name === "string"
      ? payload.name
      : "ApiError";

  return new ApiError(message, statusCode, name);
}
