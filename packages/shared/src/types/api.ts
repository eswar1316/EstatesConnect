import type { PublicRegistrationRole, UserRole } from "../constants/roles";

export interface UserProfile {
  id: string;
  clerk_user_id: string;
  email: string;
  full_name: string | null;
  role: UserRole;
  is_verified: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface OnboardingRequest {
  role: PublicRegistrationRole;
  full_name?: string | null;
}

export interface HealthStatus {
  status: "ok" | "degraded";
  service: string;
  environment: string;
  version: string;
  database: "connected" | "unconfigured" | "error";
}

export interface ApiErrorDetail {
  code: string;
  message: string;
  request_id?: string | null;
}

export interface ApiErrorResponse {
  error: ApiErrorDetail;
}
