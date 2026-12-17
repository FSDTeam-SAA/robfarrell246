"use client";

import { Trash2 } from "lucide-react";
import { useState } from "react";
import { useNotifications } from "@/features/Notifications/hooks/use-notifications";
import type { NotificationFilter } from "@/features/Notifications/types/notification.types";
import { formatRelativeTime } from "@/lib/utils";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const NotificationModal = () => {
  const [tab, setTab] = useState<NotificationFilter>("all");
  const [open, setOpen] = useState(false);
  const { query, markRead, markAllRead, remove } = useNotifications(tab);
  // Keep the bell badge accurate even while the dialog is closed.
  const { query: allQuery } = useNotifications("all", !open);

  const notifications = query.data?.notifications ?? [];
  const unreadCount =
    query.data?.unreadCount ?? allQuery.data?.unreadCount ?? 0;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          type="button"
          aria-label={`Open notifications, ${unreadCount} unread`}
          className="relative inline-flex h-11 w-11 items-center justify-center rounded-[4px] border border-[#E2E8F0] bg-white transition hover:bg-[#F8FAFC] cursor-pointer"
        >
          <span className="relative h-5 w-[17px]" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/icons/bell-body.svg" alt="" className="absolute left-0 top-0" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/icons/bell-clapper.svg" alt="" className="absolute left-[5.7px] top-[18px]" />
          </span>
          {unreadCount > 0 && (
            <span className="absolute right-[9px] top-[8px] flex h-3 min-w-3 items-center justify-center rounded-full bg-[#EF4444] px-[2px] text-[9px] leading-none text-white">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </button>
      </DialogTrigger>

      <DialogContent
        overlayClassName="bg-white/40 backdrop-blur-[5px] lg:left-[280px]"
        className="absolute left-auto right-4 top-[78px] w-[calc(100%-2rem)] max-w-[528px] translate-x-0 translate-y-0 gap-0 rounded-[16px] border-0 bg-white p-6 shadow-[0_14px_36px_rgba(42,58,83,0.20)] sm:right-6 [&>button]:hidden"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <DialogTitle className="text-[20px] font-semibold leading-[1.22] text-[#0F172A]">Notifications</DialogTitle>
            <DialogDescription className="mt-1 text-[14px] text-[#64748B]">
              {unreadCount} unread notification{unreadCount === 1 ? "" : "s"}
            </DialogDescription>
          </div>
          <button
            type="button"
            onClick={() => markAllRead.mutate()}
            disabled={unreadCount === 0 || markAllRead.isPending}
            className="text-[14px] font-semibold text-[#2563EB] transition hover:text-[#1D4ED8] disabled:opacity-50 cursor-pointer"
          >
            Mark All Read
          </button>
        </div>

        <div className="mt-6 grid grid-cols-2 rounded-[8px] bg-[#F8FAFC] p-1" role="tablist">
          {(["all", "unread"] as const).map((value) => (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={tab === value}
              onClick={() => setTab(value)}
              className={`h-8 rounded-[6px] text-[14px] font-medium transition cursor-pointer ${
                tab === value ? "bg-[#2563EB] text-white" : "text-[#64748B] hover:text-[#2563EB]"
              }`}
            >
              {value === "all" ? "All" : `Unread (${unreadCount})`}
            </button>
          ))}
        </div>

        <div className="mt-4 flex max-h-[min(420px,60dvh)] flex-col gap-2 overflow-y-auto pr-3 [scrollbar-color:#252832_#F1F5F9] [scrollbar-width:thin]">
          {query.isLoading ? (
            <p className="py-8 text-center text-[14px] text-[#64748B]">Loading notifications...</p>
          ) : query.isError ? (
            <p className="py-8 text-center text-[14px] text-[#DC2626]">
              {(query.error as Error).message || "Failed to load notifications."}{" "}
              <button type="button" onClick={() => query.refetch()} className="underline cursor-pointer">
                Retry
              </button>
            </p>
          ) : notifications.length ? (
            notifications.map((item) => (
              <article
                key={item._id}
                onClick={() => {
                  if (!item.isRead) markRead.mutate(item._id);
                }}
                className={`relative cursor-pointer border-l-2 px-4 py-2 pr-11 ${
                  item.isRead ? "border-[#CBD5E1] bg-white" : "rounded-r-[4px] border-[#2563EB] bg-[#F1F5F9]"
                }`}
              >
                <h3 className="text-[16px] font-medium leading-[1.22] text-[#0F172A]">{item.title}</h3>
                <p className="mt-1 text-[12px] leading-[1.3] text-[#64748B]">{item.message}</p>
                <p className="mt-1 text-[11px] text-[#94A3B8]">{formatRelativeTime(item.createdAt)}</p>
                <button
                  type="button"
                  aria-label={`Delete ${item.title}`}
                  onClick={(event) => {
                    event.stopPropagation();
                    remove.mutate(item._id);
                  }}
                  className="absolute right-3 top-2 text-[#DC2626] transition hover:text-[#B91C1C] cursor-pointer"
                >
                  <Trash2 className="h-5 w-5" strokeWidth={1.7} />
                </button>
              </article>
            ))
          ) : (
            <p className="py-8 text-center text-[14px] text-[#64748B]">No notifications to show.</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default NotificationModal;
