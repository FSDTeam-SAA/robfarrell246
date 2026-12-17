"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { toast } from "sonner";

import { changePassword } from "@/features/Auth/api/auth.api";
import { queryKeys } from "@/lib/query-keys";
import type { NotificationPreferences, UserProfile } from "@/types/user.types";
import {
  deleteLogo,
  fetchSessions,
  revokeSession,
  updateNotificationPreferences,
  updateProfile,
  uploadLogo,
} from "../api/settings.api";

const MAX_LOGO_BYTES = 5 * 1024 * 1024;

const showError = (fallback: string) => (error: Error) => toast.error(error.message || fallback);

export function useProfileSettings() {
  const queryClient = useQueryClient();
  const { update: updateSession } = useSession();
  const store = (updated: UserProfile) => queryClient.setQueryData(queryKeys.profile, updated);

  const save = useMutation({
    mutationFn: updateProfile,
    onSuccess: (updated) => {
      store(updated);
      void updateSession({ name: updated.name });
      toast.success("Profile changes saved.");
    },
    onError: showError("Failed to save profile."),
  });
  const upload = useMutation({
    mutationFn: uploadLogo,
    onSuccess: (updated) => {
      store(updated);
      toast.success("Company logo uploaded.");
    },
    onError: showError("Failed to upload the logo."),
  });
  const remove = useMutation({
    mutationFn: deleteLogo,
    onSuccess: (updated) => {
      store(updated);
      toast.success("Company logo removed.");
    },
    onError: showError("Failed to remove the logo."),
  });

  return {
    saveProfile: save.mutate,
    isSaving: save.isPending,
    isLogoBusy: upload.isPending || remove.isPending,
    removeLogo: () => remove.mutate(),
    uploadLogo: (file: File) => {
      if (!["image/jpeg", "image/png"].includes(file.type)) return void toast.error("Choose a JPG or PNG image.");
      if (file.size > MAX_LOGO_BYTES) return void toast.error("The logo must be 5 MB or smaller.");
      upload.mutate(file);
    },
  };
}

export function useSecuritySettings() {
  const queryClient = useQueryClient();
  const sessions = useQuery({ queryKey: queryKeys.sessions, queryFn: fetchSessions });
  const refreshSessions = () => queryClient.invalidateQueries({ queryKey: queryKeys.sessions });

  const revoke = useMutation({
    mutationFn: revokeSession,
    onSuccess: () => {
      toast.success("That device is signed out.");
      return refreshSessions();
    },
    onError: showError("Could not sign out that device."),
  });
  const password = useMutation({
    mutationFn: changePassword,
    onSuccess: () => {
      toast.success("Password changed. Other devices were signed out.");
      void queryClient.invalidateQueries({ queryKey: queryKeys.profile });
      return refreshSessions();
    },
    onError: showError("Failed to change the password."),
  });

  return { sessions, revoke, password };
}

export function useNotificationSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateNotificationPreferences,
    // Tick the box at once; put the old value back if saving fails.
    onMutate: async (notificationPreferences: NotificationPreferences) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.profile });
      const previous = queryClient.getQueryData<UserProfile>(queryKeys.profile);
      if (previous) queryClient.setQueryData(queryKeys.profile, { ...previous, notificationPreferences });
      return { previous };
    },
    onError: (error: Error, _preferences, context) => {
      if (context?.previous) queryClient.setQueryData(queryKeys.profile, context.previous);
      toast.error(error.message || "Failed to save your preference.");
    },
    onSuccess: (updated) => queryClient.setQueryData(queryKeys.profile, updated),
  });
}
