"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { ImageIcon, Upload } from "lucide-react";
import { toast } from "sonner";

import type { UserProfile } from "@/types/user.types";
import { useProfileSettings } from "../hooks/use-settings";
import { fieldInput, fieldLabel, primaryButton, SettingsCard } from "./settings-ui";

export function ProfileTab({ user }: { user: UserProfile }) {
  const { saveProfile, isSaving, uploadLogo, removeLogo, isLogoBusy } = useProfileSettings();
  const [form, setForm] = useState({
    name: user.name ?? "",
    companyName: user.companyName ?? "",
    phone: user.phone ?? "",
  });
  const set = (field: keyof typeof form) => (event: ChangeEvent<HTMLInputElement>) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const payload = {
      name: form.name.trim(),
      companyName: form.companyName.trim(),
      phone: form.phone.trim(),
    };
    if (!payload.name) return void toast.error("Full name is required.");
    saveProfile(payload);
  };

  const pickLogo = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) uploadLogo(file);
  };

  return (
    <SettingsCard title="Personal & Company Profile">
      <form onSubmit={submit} className="flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-x-5 gap-y-4 md:grid-cols-2">
          <label className="flex flex-col gap-2">
            <span className={fieldLabel}>FULL NAME</span>
            <input
              required
              value={form.name}
              onChange={set("name")}
              autoComplete="name"
              placeholder="E.G. ALEX MORGAN"
              className={fieldInput}
            />
          </label>
          <label className="flex flex-col gap-2">
            <span className={fieldLabel}>WORK EMAIL</span>
            <input readOnly type="email" value={user.email} title="The email cannot be changed" className={fieldInput} />
          </label>
          <label className="flex flex-col gap-2">
            <span className={fieldLabel}>Company / Brokerage</span>
            <input
              value={form.companyName}
              onChange={set("companyName")}
              autoComplete="organization"
              placeholder="Austin Retail Commercial Partners"
              className={fieldInput}
            />
          </label>
          <label className="flex flex-col gap-2">
            <span className={fieldLabel}>Phone Number</span>
            <input
              type="tel"
              value={form.phone}
              onChange={set("phone")}
              autoComplete="tel"
              placeholder="(512) 849-2201"
              className={fieldInput}
            />
          </label>
        </div>

        <div className="flex flex-col gap-2">
          <span className={fieldLabel}>Brokerage / Company Logo</span>
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-[4px] border border-[#64748B] px-4 py-[15px]">
            <div className="flex min-w-0 items-center gap-2">
              {user.companyLogo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.companyLogo}
                  alt="Company logo"
                  className="h-8 w-auto max-w-[120px] rounded-[4px] object-contain"
                />
              ) : (
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] bg-[#CBD5E1] text-[#475569]">
                  <ImageIcon className="h-5 w-5" aria-hidden="true" />
                </span>
              )}
              <div className="min-w-0">
                <p className="text-[14px] font-medium leading-[1.22] text-[#475569]">
                  {user.companyLogo ? "Custom Company Logo" : "No Custom Company Logo"}
                </p>
                <p className="text-[12px] leading-[1.22] text-[#64748B]">
                  {user.companyLogo
                    ? "Shown on your feasibility reports. JPG or PNG, up to 5 MB."
                    : "Currently using default VisionBeforeLease branding and your company name."}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {user.companyLogo && (
                <button
                  type="button"
                  onClick={removeLogo}
                  disabled={isLogoBusy}
                  className="cursor-pointer text-[12px] font-medium text-[#DC2626] hover:underline disabled:opacity-60"
                >
                  Remove
                </button>
              )}
              <label className="inline-flex h-8 cursor-pointer items-center gap-2 rounded-[4px] bg-[#CBDBFA] px-4 text-[12px] font-medium text-[#475569] transition focus-within:ring-2 focus-within:ring-[#2563EB] hover:bg-[#BFD3FA]">
                <Upload className="h-4 w-4" aria-hidden="true" />
                {isLogoBusy ? "Please wait..." : user.companyLogo ? "Change Logo" : "Upload Logo"}
                <input
                  type="file"
                  accept="image/jpeg,image/png"
                  disabled={isLogoBusy}
                  onChange={pickLogo}
                  className="sr-only"
                />
              </label>
            </div>
          </div>
        </div>

        <button type="submit" disabled={isSaving} className={`${primaryButton} sm:self-end`}>
          {isSaving ? "Saving..." : "Save Profile Changes"}
        </button>
      </form>
    </SettingsCard>
  );
}
