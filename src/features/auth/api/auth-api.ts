import { apiClient } from "@/lib/api/client";
import { ApiError } from "@/lib/api/errors";
import type { ApiResponse } from "@/lib/api/types";
import { type LoginCredentials, loginSchema } from "../schemas/login-schema";
import type { RegisterValues } from "../schemas/register-schema";
import type { VerifyEmailValues } from "../schemas/verify-email-schema";
import type { AuthUser } from "../types/auth";

async function requestCurrentUser(): Promise<AuthUser> {
  const response = await apiClient<ApiResponse<AuthUser>>("/auth/me");
  return response.data;
}

async function refreshSession(): Promise<void> {
  await apiClient<ApiResponse<unknown>>("/auth/refresh-token", {
    method: "POST",
  });
}

export async function getCurrentUser(): Promise<AuthUser> {
  try {
    return await requestCurrentUser();
  } catch (error) {
    if (!(error instanceof ApiError) || error.statusCode !== 401) {
      throw error;
    }

    await refreshSession();
    return requestCurrentUser();
  }
}

export async function login(credentials: LoginCredentials): Promise<void> {
  const body = loginSchema.parse(credentials);
  await apiClient<ApiResponse<unknown>>("/auth/login", {
    method: "POST",
    body,
  });
}

export async function registerCitizen(
  credentials: RegisterValues,
): Promise<void> {
  await apiClient<ApiResponse<null>>("/auth/register", {
    method: "POST",
    body: credentials,
  });
}

export async function verifyEmail(
  credentials: VerifyEmailValues,
): Promise<AuthUser> {
  const response = await apiClient<ApiResponse<{ user: AuthUser }>>(
    "/auth/verify-email",
    {
      method: "POST",
      body: credentials,
    },
  );
  return response.data.user;
}

export async function loginWithGoogle(idToken: string): Promise<void> {
  await apiClient<ApiResponse<unknown>>("/auth/google", {
    method: "POST",
    body: { idToken },
  });
}

export async function logout(): Promise<void> {
  await apiClient<ApiResponse<unknown>>("/auth/logout", {
    method: "POST",
  });
}
