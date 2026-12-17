"use client";

import { Check } from "lucide-react";

import type { NotificationPreferences, UserProfile } from "@/types/user.types";
import { useNotificationSettings } from "../hooks/use-settings";
import { SettingsCard, SettingsRow } from "./settings-ui";

const ROWS: { key: keyof NotificationPreferences; title: string; text: string }[] = [
  {
    key: "analysisCompleted",
    title: "Analysis Completed",
    text: "Receive instant email alerts when AI market calculations finish.",
  },
  { key: "lowCredit", title: "Low Credit Warning", text: "Alert when balance falls below 10 credits." },
  { key: "billing", title: "Billing Receipts", text: "Receipt emailed after every credit purchase." },
];

const ALL_ON: NotificationPreferences = { analysisCompleted: true, lowCredit: true, billing: true };

export function NotificationsTab({ user }: { user: UserProfile }) {
  const save = useNotificationSettings();
  const preferences = { ...ALL_ON, ...user.notificationPreferences };

  return (
    <SettingsCard title="Email & In-App Notification Alerts">
      {ROWS.map((row) => (
        <SettingsRow
          key={row.key}
          title={row.title}
          text={row.text}
          action={
            <label className="relative flex h-6 w-6 cursor-pointer items-center justify-center">
              <input
                type="checkbox"
                aria-label={row.title}
                checked={preferences[row.key]}
                disabled={save.isPending}
                onChange={(event) => save.mutate({ ...preferences, [row.key]: event.target.checked })}
                className="peer absolute inset-0 cursor-pointer appearance-none rounded-[6px] border-2 border-[#94A3B8] outline-none transition checked:border-[#16A34A] focus-visible:ring-2 focus-visible:ring-[#2563EB]"
              />
              <Check
                className="pointer-events-none hidden h-3.5 w-3.5 text-[#16A34A] peer-checked:block"
                strokeWidth={3}
                aria-hidden="true"
              />
            </label>
          }
        />
      ))}
    </SettingsCard>
  );
}
