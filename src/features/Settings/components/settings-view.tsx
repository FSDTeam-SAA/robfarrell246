"use client";

import { useSearchParams } from "next/navigation";

import { useProfile } from "@/hooks/use-profile";
import { cn } from "@/lib/utils";
import { NotificationsTab } from "./notifications-tab";
import { ProfileTab } from "./profile-tab";
import { SecurityTab } from "./security-tab";

const TABS = [
  { id: "profile", label: "Profile Information" },
  { id: "security", label: "Security & Sessions" },
  { id: "notifications", label: "Notification Preferences" },
] as const;

export function SettingsView() {
  // The open tab lives in the URL: the profile menu links straight to a tab.
  const params = useSearchParams();
  const activeTab = TABS.find((tab) => tab.id === params.get("tab"))?.id ?? "profile";
  const { data: user, isError, error, refetch } = useProfile();

  return (
    <div className="flex flex-col gap-6">
      <nav
        aria-label="Settings sections"
        className="flex max-w-full gap-1.5 self-start overflow-x-auto rounded-[4px] border border-[#F1F5F9] bg-white p-1.5"
      >
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            aria-current={activeTab === tab.id ? "page" : undefined}
            onClick={() => window.history.replaceState(null, "", `?tab=${tab.id}`)}
            className={cn(
              "h-9 shrink-0 cursor-pointer rounded-[4px] px-4 text-[14px] font-medium transition sm:px-[30px] sm:text-[16px]",
              activeTab === tab.id ? "bg-[#2563EB] text-[#F8FAFC]" : "text-[#475569] hover:bg-[#F1F5F9]",
            )}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {!user ? (
        <p className="rounded-[12px] border border-[#CBD5E1] bg-white py-16 text-center text-[14px] text-[#475569]">
          {isError ? (
            <>
              {error.message || "Failed to load your settings."}{" "}
              <button type="button" onClick={() => refetch()} className="cursor-pointer text-[#2563EB] underline">
                Retry
              </button>
            </>
          ) : (
            "Loading your settings..."
          )}
        </p>
      ) : activeTab === "security" ? (
        <SecurityTab user={user} />
      ) : activeTab === "notifications" ? (
        <NotificationsTab user={user} />
      ) : (
        <ProfileTab key={user._id} user={user} />
      )}
    </div>
  );
}
