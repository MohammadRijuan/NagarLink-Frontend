import {
  type FetchOptions,
  type FetchRequest,
  type FetchResponse,
  ofetch,
} from "ofetch";
import type { ApiErrorBody } from "@/types/api";

export class ApiClientError extends Error {
  readonly statusCode: number;
  readonly response?: FetchResponse<unknown>;
  readonly details?: unknown;

  constructor(
    message: string,
    statusCode: number,
    response?: FetchResponse<unknown>,
    details?: unknown,
  ) {
    super(message);
    this.name = "ApiClientError";
    this.statusCode = statusCode;
    this.response = response;
    this.details = details;
  }
}

const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "");
let accessToken: string | undefined;
let refreshPromise: Promise<string | undefined> | undefined;

export function setAccessToken(token?: string) {
  accessToken = token;
}

export function getAccessToken() {
  return accessToken;
}

async function refreshAccessToken() {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    try {
      const response = await ofetch<ApiResponseLike<{ accessToken?: string }>>(
        "/auth/refresh-token",
        {
          baseURL: apiBaseUrl,
          method: "POST",
          credentials: "include",
        },
      );
      const nextToken =
        response.data?.accessToken ??
        ("accessToken" in response ? response.accessToken : undefined);
      setAccessToken(nextToken);
      return nextToken;
    } catch {
      setAccessToken(undefined);
      return undefined;
    } finally {
      refreshPromise = undefined;
    }
  })();

  return refreshPromise;
}

// Auth actions must not recursively start another refresh attempt.
function canRefreshRequest(request: FetchRequest) {
  const path = String(request);
  return ![
    "/auth/refresh-token",
    "/auth/login",
    "/auth/register",
    "/auth/google",
    "/auth/logout",
  ].some((excludedPath) => path.includes(excludedPath));
}

type ApiResponseLike<T> = {
  data?: T;
  accessToken?: string;
};

const genericServerMessages = new Set([
  "internal server error",
  "internal error",
  "server error",
  "something went wrong",
  "request failed",
  "bad request",
  "unauthorized",
  "forbidden",
  "not found",
  "conflict",
  "unprocessable entity",
  "too many requests",
  "service unavailable",
  "bad gateway",
  "gateway timeout",
]);

function firstValidationMessage(errors: unknown) {
  if (!errors || typeof errors !== "object") return undefined;
  for (const value of Object.values(errors)) {
    if (typeof value === "string" && value.trim()) return value.trim();
    if (Array.isArray(value)) {
      const message = value.find(
        (item): item is string => typeof item === "string" && Boolean(item.trim()),
      );
      if (message) return message.trim();
    }
  }
  return undefined;
}

function readableApiError(statusCode: number, body?: ApiErrorBody) {
  const serverMessage = body?.message?.trim();
  const normalizedServerMessage = serverMessage?.toLowerCase();
  const isGenericServerMessage =
    !normalizedServerMessage ||
    [...genericServerMessages].some(
      (genericMessage) =>
        normalizedServerMessage === genericMessage ||
        normalizedServerMessage.startsWith(`${genericMessage}:`),
    );

  if (statusCode >= 500) {
    if (statusCode === 502 || statusCode === 503) {
      return "The service is temporarily unavailable. Please try again shortly.";
    }
    if (statusCode === 504) {
      return "The request timed out. Please try again.";
    }
    return "The server could not complete this request. Please try again shortly.";
  }

  if (!isGenericServerMessage && serverMessage) return serverMessage;

  const validationMessage = firstValidationMessage(body?.errors ?? body?.error);
  if (validationMessage) return validationMessage;

  switch (statusCode) {
    case 400:
    case 422:
      return "Some information is invalid. Check the details and try again.";
    case 401:
      return "Your session may have expired. Sign in and try again.";
    case 403:
      return "You do not have permission to do that.";
    case 404:
      return "The requested item could not be found.";
    case 409:
      return "This action conflicts with the latest data. Refresh and try again.";
    case 429:
      return "Too many requests. Wait a moment and try again.";
    default:
      return "The request could not be completed. Please try again.";
  }
}

const fetchClient = ofetch.create({
  baseURL: apiBaseUrl,
  credentials: "include",
  headers: {
    Accept: "application/json",
  },
  async onRequest({ options }) {
    if (!apiBaseUrl) {
      throw new ApiClientError(
        "NEXT_PUBLIC_API_BASE_URL is not configured.",
        0,
      );
    }

    const requestOptions = options as FetchOptions;
    requestOptions.headers = new Headers(requestOptions.headers);
    if (accessToken) {
      requestOptions.headers.set("Authorization", `Bearer ${accessToken}`);
    }
  },
  async onResponseError({ response }) {
    const body = response._data as ApiErrorBody | undefined;

    throw new ApiClientError(
      readableApiError(response.status, body),
      response.status,
      response,
      body?.errors ?? body?.error,
    );
  },
});

export async function apiClient<T>(
  request: FetchRequest,
  options?: FetchOptions<"json">,
): Promise<T> {
  try {
    return await fetchClient<T>(request, options);
  } catch (error) {
    if (
      !(error instanceof ApiClientError) ||
      error.statusCode !== 401 ||
      !canRefreshRequest(request)
    ) {
      throw error;
    }

    const token = await refreshAccessToken();
    if (!token) throw error;

    // Retry the failed operation once with the refreshed in-memory token.
    const headers = new Headers(options?.headers);
    headers.set("Authorization", `Bearer ${token}`);
    return fetchClient<T>(request, { ...options, headers });
  }
}
