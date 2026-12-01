"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import {
  SettingsTabType,
  ProfileFormData,
  SecurityFormData,
  NotificationFormData,
  ActiveSession,
} from "../types/settings.types";
import {
  DEFAULT_PROFILE,
  DEFAULT_SECURITY,
  DEFAULT_NOTIFICATIONS,
  INITIAL_SESSIONS,
  profileToForm,
  updateProfile,
  uploadAvatar,
} from "../api/settings.api";
import { changePassword } from "@/features/Auth/api/auth.api";
import { useProfile } from "@/hooks/use-profile";
import { queryKeys } from "@/lib/query-keys";
import type { UserProfile } from "@/types/user.types";

export function useSettings() {
  const queryClient = useQueryClient();
  const { update: updateSession } = useSession();
  const { data: user, isLoading: isProfileLoading } = useProfile();

  const [activeTab, setActiveTab] = useState<SettingsTabType>("profile");

  // Profile Form (hydrated from GET /user/me)
  const [profile, setProfile] = useState<ProfileFormData>(DEFAULT_PROFILE);
  const [syncedUser, setSyncedUser] = useState<UserProfile | null>(null);
  if (user && user !== syncedUser) {
    setSyncedUser(user);
    setProfile(profileToForm(user));
  }

  // Security Form
  const [security, setSecurity] = useState<SecurityFormData>(DEFAULT_SECURITY);
  const [sessions, setSessions] = useState<ActiveSession[]>(INITIAL_SESSIONS);

  // Notifications Form
  const [notifications, setNotifications] =
    useState<NotificationFormData>(DEFAULT_NOTIFICATIONS);

  const applyUserUpdate = (updated: UserProfile) => {
    queryClient.setQueryData(queryKeys.profile, updated);
    void updateSession({ name: updated.name, image: updated.profileImage });
  };

  const profileMutation = useMutation({
    mutationFn: () =>
      updateProfile({
        name: profile.fullName.trim(),
        companyName: profile.company.trim(),
        phone: profile.phone.trim(),
      }),
    onSuccess: (updated) => {
      applyUserUpdate(updated);
      toast.success("Profile changes saved successfully!");
    },
    onError: (error: Error) => toast.error(error.message || "Failed to save profile."),
  });

  const avatarMutation = useMutation({
    mutationFn: (file: File) => uploadAvatar(file, !!user?.profileImage),
    onSuccess: (updated) => {
      applyUserUpdate(updated);
      toast.success("Logo uploaded successfully!");
    },
    onError: (error: Error) => toast.error(error.message || "Failed to upload image."),
  });

  const passwordMutation = useMutation({
    mutationFn: () =>
      changePassword({
        oldPassword: security.currentPassword,
        newPassword: security.newPassword,
      }),
    onSuccess: () => {
      toast.success("Password updated successfully!");
      setSecurity((prev) => ({
        ...prev,
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      }));
    },
    onError: (error: Error) => toast.error(error.message || "Failed to update password."),
  });

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file.");
      return;
    }
    avatarMutation.mutate(file);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile.fullName.trim()) {
      toast.error("Full name is required.");
      return;
    }
    profileMutation.mutate();
  };

  const handleSaveSecurity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!security.currentPassword || !security.newPassword) {
      toast.error("Enter your current password and a new password.");
      return;
    }
    if (security.newPassword.length < 6) {
      toast.error("New password must be at least 6 characters.");
      return;
    }
    if (security.newPassword !== security.confirmPassword) {
      toast.error("New passwords do not match!");
      return;
    }
    passwordMutation.mutate();
  };

  // No backend endpoints exist yet for device sessions / 2FA / notification prefs.
  const handleRevokeSession = (sessionId: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== sessionId));
    toast.info("Device sessions are not managed by the server yet.");
  };

  const handleSaveNotifications = (e: React.FormEvent) => {
    e.preventDefault();
    toast.info("Notification preferences are not stored on the server yet.");
  };

  return {
    activeTab,
    setActiveTab,
    profile,
    setProfile,
    security,
    setSecurity,
    sessions,
    notifications,
    setNotifications,
    isProfileLoading,
    isSavingProfile: profileMutation.isPending,
    isUploadingLogo: avatarMutation.isPending,
    isSavingPassword: passwordMutation.isPending,
    handleLogoUpload,
    handleSaveProfile,
    handleSaveSecurity,
    handleRevokeSession,
    handleSaveNotifications,
  };
}
