import { apiClient, setAccessToken } from "@/api/client";
import { apiEndpoints } from "@/api/endpoints";
import type { ApiResponse } from "@/types/api";
import type { AuthSession, AuthUser } from "@/types/auth";

type UnknownRecord = Record<string, unknown>;

function asRecord(value: unknown): UnknownRecord | undefined {
  return typeof value === "object" && value !== null
    ? (value as UnknownRecord)
    : undefined;
}

function extractAuthUser(value: unknown): AuthUser | undefined {
  const record = asRecord(value);
  if (!record) return undefined;

  const candidates = [
    record,
    asRecord(record.user),
    asRecord(record.profile),
    asRecord(record.data),
  ];

  for (const candidate of candidates) {
    if (!candidate) continue;

    const nested =
      asRecord(candidate.user) ??
      asRecord(candidate.profile) ??
      asRecord(candidate.data);
    if (nested) {
      const parsedNested = extractAuthUser(nested);
      if (parsedNested) return parsedNested;
    }

    const id = candidate.id;
    const name = candidate.name;
    const email = candidate.email;
    const role = candidate.role;

    if (
      typeof id !== "string" ||
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof role !== "string"
    ) {
      continue;
    }

    if (!["CITIZEN", "STAFF", "MANAGER", "ADMIN"].includes(role)) {
      continue;
    }

    return {
      id,
      name,
      email,
      role: role as AuthUser["role"],
      phone: typeof candidate.phone === "string" ? candidate.phone : undefined,
      isActive:
        typeof candidate.isActive === "boolean"
          ? candidate.isActive
          : undefined,
      needPasswordChange:
        typeof candidate.needPasswordChange === "boolean"
          ? candidate.needPasswordChange
          : undefined,
    };
  }

  return undefined;
}

function extractAuthSession(value: unknown): AuthSession {
  const record = asRecord(value);
  const data = asRecord(record?.data);
  const source = data ?? record ?? {};

  return {
    accessToken:
      typeof source.accessToken === "string" ? source.accessToken : undefined,
    refreshToken:
      typeof source.refreshToken === "string" ? source.refreshToken : undefined,
    user: extractAuthUser(source),
  };
}

export type RegisterPayload = {
  name: string;
  email: string;
  password: string;
  phone?: string;
  division?: string;
  district?: string;
  address?: string;
  postalCode?: string;
};

export type VerifyEmailPayload = {
  email: string;
  otp: string;
};

export type LoginPayload = {
  email: string;
  password: string;
};

export type ForgotPasswordPayload = {
  email: string;
};

export type ResetPasswordPayload = {
  email: string;
  otp: string;
  newPassword: string;
};

export async function register(payload: RegisterPayload) {
  return apiClient<ApiResponse<unknown>>(apiEndpoints.auth.register, {
    method: "POST",
    body: payload,
  });
}

export async function verifyEmail(payload: VerifyEmailPayload) {
  const response = await apiClient<ApiResponse<unknown>>(
    apiEndpoints.auth.verifyEmail,
    {
      method: "POST",
      body: payload,
    },
  );
  const session = extractAuthSession(response);
  setAccessToken(session.accessToken);
  if (!session.user) {
    const current = await getCurrentUser();
    session.user = current.user;
  }
  return { response, session };
}

export async function login(payload: LoginPayload) {
  const response = await apiClient<ApiResponse<unknown>>(
    apiEndpoints.auth.login,
    {
      method: "POST",
      body: payload,
    },
  );
  const session = extractAuthSession(response);
  setAccessToken(session.accessToken);
  if (!session.user) {
    const current = await getCurrentUser();
    session.user = current.user;
  }
  return { response, session };
}

export async function getCurrentUser() {
  const response = await apiClient<ApiResponse<unknown>>(apiEndpoints.auth.me);
  const user = extractAuthUser(response);
  return { response, user };
}

export async function googleLogin(idToken: string) {
  const response = await apiClient<ApiResponse<unknown>>(
    apiEndpoints.auth.google,
    {
      method: "POST",
      body: { idToken },
    },
  );
  const session = extractAuthSession(response);
  setAccessToken(session.accessToken);
  if (!session.user) {
    const current = await getCurrentUser();
    session.user = current.user;
  }
  return { response, session };
}

export async function forgotPassword(payload: ForgotPasswordPayload) {
  return apiClient<ApiResponse<unknown>>(apiEndpoints.auth.forgotPassword, {
    method: "POST",
    body: payload,
  });
}

export async function resetPassword(payload: ResetPasswordPayload) {
  return apiClient<ApiResponse<unknown>>(apiEndpoints.auth.resetPassword, {
    method: "POST",
    body: payload,
  });
}

export async function refreshSession() {
  const response = await apiClient<ApiResponse<unknown>>(
    apiEndpoints.auth.refreshToken,
    {
      method: "POST",
    },
  );
  const session = extractAuthSession(response);
  setAccessToken(session.accessToken);
  return { response, session };
}

export async function logout() {
  setAccessToken(undefined);
  return apiClient<ApiResponse<unknown>>(apiEndpoints.auth.logout, {
    method: "POST",
  });
}
