import { api } from "@/lib/api-client";
import {
  ChangePasswordPayload,
  LoginFormData,
  RegisterFormData,
  RegisterPayload,
  RegisteredUser,
  ROLE_TO_BACKEND,
} from "../types/auth.types";

export const DEFAULT_REGISTER_DATA: RegisterFormData = {
  role: "LANDLORD_BROKER",
  fullName: "",
  company: "",
  workEmail: "",
  password: "",
  agreeToTerms: false,
};

export const DEFAULT_LOGIN_DATA: LoginFormData = {
  email: "",
  password: "",
  rememberMe: false,
};

export function toRegisterPayload(data: RegisterFormData): RegisterPayload {
  return {
    name: data.fullName.trim(),
    email: data.workEmail.trim().toLowerCase(),
    companyName: data.company.trim(),
    role: ROLE_TO_BACKEND[data.role],
    password: data.password,
  };
}

/** POST /auth/register */
export function registerUser(payload: RegisterPayload) {
  return api.post<RegisteredUser>("/auth/register", payload, { auth: false });
}

/** POST /auth/forget-password – emails a 6 digit OTP */
export function requestPasswordReset(email: string) {
  return api.post<null>("/auth/forget-password", { email }, { auth: false });
}

/** POST /auth/verify-code */
export function verifyEmailCode(email: string, otp: string) {
  return api.post<null>("/auth/verify-code", { email, otp }, { auth: false });
}

/** POST /auth/reset-password (requires a verified OTP) */
export function resetPassword(email: string, newPassword: string) {
  return api.post<null>(
    "/auth/reset-password",
    { email, newPassword },
    { auth: false },
  );
}

/** POST /auth/change-password */
export function changePassword(payload: ChangePasswordPayload) {
  return api.post<null>("/auth/change-password", payload);
}

/** POST /auth/logout – invalidates the stored refresh token */
export function logoutRequest() {
  return api.post<null>("/auth/logout");
}
