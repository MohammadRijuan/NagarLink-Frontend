import { type FetchOptions, type FetchResponse, ofetch } from "ofetch";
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

type ApiResponseLike<T> = {
  data?: T;
  accessToken?: string;
};

export const apiClient = ofetch.create({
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
  async onResponseError({ request, response }) {
    const body = response._data as ApiErrorBody | undefined;

    if (
      response.status === 401 &&
      !String(request).includes("/auth/refresh-token") &&
      !String(request).includes("/auth/login") &&
      !String(request).includes("/auth/register") &&
      !String(request).includes("/auth/google")
    ) {
      await refreshAccessToken();
    }

    throw new ApiClientError(
      body?.message ?? "The request could not be completed.",
      response.status,
      response,
      body?.errors ?? body?.error,
    );
  },
});
