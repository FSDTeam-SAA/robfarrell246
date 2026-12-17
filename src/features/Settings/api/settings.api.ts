import { api } from "@/lib/api-client";
import type { NotificationPreferences, UserProfile } from "@/types/user.types";
import type { SessionDto, UpdateProfilePayload } from "../types/settings.types";

/** PUT /user/me */
export function updateProfile(payload: UpdateProfilePayload) {
  return api.put<UserProfile>("/user/me", payload);
}

/** PUT /user/me – all three switches are sent together */
export function updateNotificationPreferences(notificationPreferences: NotificationPreferences) {
  return api.put<UserProfile>("/user/me", { notificationPreferences });
}

/** PUT /user/upload-logo – multipart `companyLogo`, JPG or PNG up to 5 MB */
export function uploadLogo(file: File) {
  const body = new FormData();
  body.append("companyLogo", file);
  return api.put<UserProfile>("/user/upload-logo", body);
}

/** DELETE /user/upload-logo */
export function deleteLogo() {
  return api.delete<UserProfile>("/user/upload-logo");
}

/** GET /auth/sessions – devices that are signed in to this account */
export function fetchSessions() {
  return api.get<SessionDto[]>("/auth/sessions");
}

/** DELETE /auth/sessions/:id – signs that device out */
export function revokeSession(id: string) {
  return api.delete<null>(`/auth/sessions/${id}`);
}

const BROWSERS: [RegExp, string][] = [
  [/Edg\//, "Edge"],
  [/OPR\/|Opera/, "Opera"],
  [/SamsungBrowser/, "Samsung Internet"],
  [/Firefox\/|FxiOS/, "Firefox"],
  [/Chrome\/|CriOS/, "Chrome"],
  [/Safari\//, "Safari"],
];

const SYSTEMS: [RegExp, string][] = [
  [/iPhone/, "iPhone"],
  [/iPad/, "iPad"],
  [/Android/, "Android"],
  [/Windows/, "Windows"],
  [/Mac OS X|Macintosh/, "macOS"],
  [/CrOS/, "ChromeOS"],
  [/Linux/, "Linux"],
];

/** "Mozilla/5.0 (Macintosh…) Chrome/…" -> "Chrome on macOS" */
export function deviceName(userAgent: string) {
  const find = (list: [RegExp, string][]) => list.find(([pattern]) => pattern.test(userAgent))?.[1];
  const browser = find(BROWSERS);
  const system = find(SYSTEMS);
  if (browser && system) return `${browser} on ${system}`;
  return browser ?? system ?? "Unknown device";
}
