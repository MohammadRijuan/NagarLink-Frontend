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
      body?.message ?? "The request could not be completed.",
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
