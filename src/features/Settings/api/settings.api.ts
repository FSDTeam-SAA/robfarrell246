import { api } from "@/lib/api-client";
import type { UserProfile } from "@/types/user.types";
import {
  UpdateProfilePayload,
  ProfileFormData,
  SecurityFormData,
  NotificationFormData,
  ActiveSession,
} from "../types/settings.types";

export const DEFAULT_PROFILE: ProfileFormData = {
  fullName: "",
  workEmail: "",
  company: "",
  phone: "",
  logoPreview: null,
};

export const DEFAULT_SECURITY: SecurityFormData = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
  twoFactorEnabled: true,
};

export const DEFAULT_NOTIFICATIONS: NotificationFormData = {
  notifyAnalysis: true,
  notifyCredits: true,
  notifyMarketing: false,
};

export const INITIAL_SESSIONS: ActiveSession[] = [
  {
    id: "sess-1",
    device: "MacBook Pro",
    location: "Austin, TX (Current Device)",
    browser: "Chrome Browser • Active now",
    timeAgo: "Active now",
    isCurrent: true,
  },
  {
    id: "sess-2",
    device: "iPhone 15 Pro",
    location: "Dallas, TX",
    browser: "Safari Mobile • 3 hours ago",
    timeAgo: "3 hours ago",
    isCurrent: false,
  },
];

export function profileToForm(user: UserProfile): ProfileFormData {
  return {
    fullName: user.name ?? "",
    workEmail: user.email ?? "",
    company: user.companyName ?? "",
    phone: user.phone ?? "",
    logoPreview: user.profileImage || null,
  };
}

/** PUT /user/me */
export function updateProfile(payload: UpdateProfilePayload) {
  return api.put<UserProfile>("/user/me", payload);
}

/** POST (first upload) or PUT (replace) /user/upload-avatar – multipart `profileImage` */
export function uploadAvatar(file: File, hasExisting: boolean) {
  const body = new FormData();
  body.append("profileImage", file);
  return hasExisting
    ? api.put<UserProfile>("/user/upload-avatar", body)
    : api.post<UserProfile>("/user/upload-avatar", body);
}
