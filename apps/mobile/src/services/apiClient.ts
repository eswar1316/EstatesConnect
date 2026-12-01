import {
  API_ENDPOINTS,
  type ApiErrorResponse,
  type HealthStatus,
  type OnboardingRequest,
  type UserProfile,
} from "@estatesconnect/shared";

import { mobileEnv } from "@/config/env";

export class MobileApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(message: string, status: number, code = "api_error") {
    super(message);
    this.name = "MobileApiError";
    this.status = status;
    this.code = code;
  }
}

export type MobileTokenProvider = () => Promise<string | null>;

async function request<T>(
  path: string,
  options: RequestInit = {},
  getToken?: MobileTokenProvider,
): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set("Content-Type", "application/json");

  if (getToken) {
    const token = await getToken();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  const response = await fetch(`${mobileEnv.apiBaseUrl}${path}`, {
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
      // Ignore non-JSON error payloads
    }
    throw new MobileApiError(message, response.status, code);
  }

  return (await response.json()) as T;
}

export const mobileApiClient = {
  getHealth: (): Promise<HealthStatus> => request<HealthStatus>(API_ENDPOINTS.health),
  getMe: (getToken: MobileTokenProvider): Promise<UserProfile> =>
    request<UserProfile>(API_ENDPOINTS.auth.me, { method: "GET" }, getToken),
  completeOnboarding: (
    payload: OnboardingRequest,
    getToken: MobileTokenProvider,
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
