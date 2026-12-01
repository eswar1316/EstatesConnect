import {
  API_ENDPOINTS,
  type ApiErrorResponse,
  type HealthStatus,
  type OnboardingRequest,
  type UserProfile,
} from "@estatesconnect/shared";

import { webEnv } from "@/config/env";

export class ApiClientError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(message: string, status: number, code = "api_error") {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.code = code;
  }
}

export type TokenProvider = () => Promise<string | null>;

async function request<T>(
  path: string,
  options: RequestInit = {},
  getToken?: TokenProvider,
): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set("Content-Type", "application/json");

  if (getToken) {
    const token = await getToken();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  const response = await fetch(`${webEnv.apiBaseUrl}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    let code = "api_error";
    try {
      const errorBody = (await response.json()) as Partial<ApiErrorResponse>;
      if (errorBody.error?.message) {
        message = errorBody.error.message;
      }
      if (errorBody.error?.code) {
        code = errorBody.error.code;
      }
    } catch {
      // Ignore non-JSON error bodies
    }
    throw new ApiClientError(message, response.status, code);
  }

  return (await response.json()) as T;
}

export const apiClient = {
  getHealth: (): Promise<HealthStatus> => request<HealthStatus>(API_ENDPOINTS.health),
  getMe: (getToken: TokenProvider): Promise<UserProfile> =>
    request<UserProfile>(API_ENDPOINTS.auth.me, { method: "GET" }, getToken),
  completeOnboarding: (
    payload: OnboardingRequest,
    getToken: TokenProvider,
  ): Promise<UserProfile> =>
    request<UserProfile>(
      API_ENDPOINTS.auth.onboarding,
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
      getToken,
    ),
};
