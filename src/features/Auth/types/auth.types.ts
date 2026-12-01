import type { BackendRole } from "@/types/api.types";

export type PrimaryFunction = "LANDLORD_BROKER" | "TENANT_BUSINESS_OWNER";

/** UI role selector value -> backend `role` enum. */
export const ROLE_TO_BACKEND: Record<PrimaryFunction, Exclude<BackendRole, "ADMIN">> = {
  LANDLORD_BROKER: "LANDLORD",
  TENANT_BUSINESS_OWNER: "TENANT",
};

export interface RegisterFormData {
  role: PrimaryFunction;
  fullName: string;
  company: string;
  workEmail: string;
  password: string;
  agreeToTerms: boolean;
}

export interface RegisterPayload {
  name: string;
  email: string;
  companyName: string;
  role: Exclude<BackendRole, "ADMIN">;
  password: string;
}

export interface RegisteredUser {
  _id: string;
  name: string;
  companyName?: string;
  email: string;
  role: BackendRole;
  profileImage?: string;
}

export interface LoginFormData {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface VerifyEmailData {
  email: string;
  code: string;
}

export interface ResetPasswordData {
  email: string;
  password: string;
  confirmPassword: string;
}

export interface ChangePasswordPayload {
  oldPassword: string;
  newPassword: string;
}
