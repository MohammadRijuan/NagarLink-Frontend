import { ofetch } from "ofetch";
import { normalizeApiError } from "@/lib/api/errors";

function getApiBaseUrl(): string {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();

  if (!baseUrl) {
    throw new Error("NEXT_PUBLIC_API_BASE_URL must be configured.");
  }

  try {
    const url = new URL(baseUrl);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      throw new Error();
    }
  } catch {
    throw new Error(
      "NEXT_PUBLIC_API_BASE_URL must be a valid HTTP or HTTPS URL.",
    );
  }

  return baseUrl;
}

export const apiClient = ofetch.create({
  baseURL: getApiBaseUrl(),
  credentials: "include",
  onResponseError({ response }) {
    throw normalizeApiError(response._data, response.status);
  },
});
