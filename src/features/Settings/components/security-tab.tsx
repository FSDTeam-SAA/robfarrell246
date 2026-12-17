"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { formatRelativeTime } from "@/lib/utils";
import type { UserProfile } from "@/types/user.types";
import { deviceName } from "../api/settings.api";
import { useSecuritySettings } from "../hooks/use-settings";
import { fieldInput, fieldLabel, primaryButton, SettingsCard, SettingsRow } from "./settings-ui";

export function SecurityTab({ user }: { user: UserProfile }) {
  const { sessions, revoke, password } = useSecuritySettings();
  const [isChanging, setIsChanging] = useState(false);

  return (
    <>
      <SettingsCard title="Password & Authentication">
        <SettingsRow
          title="Account Password"
          text={
            user.passwordChangedAt
              ? `Last changed ${formatRelativeTime(user.passwordChangedAt).replace(/^[JY]/, (c) => c.toLowerCase())}`
              : "Not changed since you joined"
          }
          action={
            <button
              type="button"
              onClick={() => setIsChanging(true)}
              className="h-11 cursor-pointer rounded-[2px] bg-[#DBEAFE] px-6 text-[16px] font-medium text-[#475569] transition hover:bg-[#BFDBFE]"
            >
              Change Password
            </button>
          }
        />
      </SettingsCard>

      <SettingsCard title="Active Sessions">
        {sessions.isLoading ? (
          <p className="py-6 text-center text-[14px] text-[#475569]">Loading your devices...</p>
        ) : sessions.isError ? (
          <p className="py-6 text-center text-[14px] text-[#475569]">
            {sessions.error.message || "Failed to load your devices."}{" "}
            <button type="button" onClick={() => sessions.refetch()} className="cursor-pointer text-[#2563EB] underline">
              Retry
            </button>
          </p>
        ) : !sessions.data?.length ? (
          <p className="py-6 text-center text-[14px] text-[#475569]">
            No devices to show. Sign in again to see this device here.
          </p>
        ) : (
          sessions.data.map((session) => (
            <SettingsRow
              key={session._id}
              title={deviceName(session.userAgent)}
              text={
                session.isCurrent ? (
                  <span className="text-[#16A34A]">Active Current Session</span>
                ) : (
                  `Last active: ${formatRelativeTime(session.lastUsedAt)}`
                )
              }
              action={
                <div className="flex items-center gap-5 text-[16px] text-[#64748B]">
                  {session.ip && <span>IP: {session.ip}</span>}
                  {!session.isCurrent && (
                    <button
                      type="button"
                      disabled={revoke.isPending}
                      onClick={() => revoke.mutate(session._id)}
                      className="cursor-pointer text-[14px] font-medium text-[#DC2626] hover:underline disabled:opacity-60"
                    >
                      Sign Out
                    </button>
                  )}
                </div>
              }
            />
          ))
        )}
      </SettingsCard>

      {isChanging && (
        <ChangePasswordDialog
          isSaving={password.isPending}
          onClose={() => setIsChanging(false)}
          onSave={(oldPassword, newPassword) =>
            password.mutate({ oldPassword, newPassword }, { onSuccess: () => setIsChanging(false) })
          }
        />
      )}
    </>
  );
}

function ChangePasswordDialog({
  isSaving,
  onClose,
  onSave,
}: {
  isSaving: boolean;
  onClose: () => void;
  onSave: (oldPassword: string, newPassword: string) => void;
}) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (next.length < 6) return void toast.error("The new password must be at least 6 characters.");
    if (next !== confirm) return void toast.error("The new passwords do not match.");
    if (next === current) return void toast.error("Choose a password you are not using now.");
    onSave(current, next);
  };

  const fields = [
    { label: "Current Password", value: current, set: setCurrent, autoComplete: "current-password" },
    { label: "New Password", value: next, set: setNext, autoComplete: "new-password" },
    { label: "Confirm New Password", value: confirm, set: setConfirm, autoComplete: "new-password" },
  ];

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-[480px] rounded-[8px]">
        <DialogTitle className="text-[20px] font-bold text-[#0F172A]">Change Password</DialogTitle>
        <p className="mt-2 text-[14px] leading-snug text-[#475569]">Your other devices will be signed out.</p>
        <form onSubmit={submit} className="mt-5 flex flex-col gap-4">
          {fields.map((field, index) => (
            <label key={field.label} className="flex flex-col gap-2">
              <span className={fieldLabel}>{field.label}</span>
              <input
                required
                autoFocus={index === 0}
                type="password"
                value={field.value}
                autoComplete={field.autoComplete}
                onChange={(event) => field.set(event.target.value)}
                className={fieldInput}
              />
            </label>
          ))}
          <button type="submit" disabled={isSaving} className={`${primaryButton} mt-2`}>
            {isSaving ? "Saving..." : "Save New Password"}
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
