"use client";

import { Bell, ChevronDown, Trash2 } from "lucide-react";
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
  const visibleNotifications = notifications;

  const markAll = () => markAllRead.mutate();
  const removeNotification = (id: string) => remove.mutate(id);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          type="button"
          aria-label="Open notifications"
          className="relative inline-flex h-[36px] w-[36px] items-center justify-center rounded-[3px] border border-[#E0E7F0] bg-white text-[#73829A] transition hover:bg-[#F6F9FC] cursor-pointer"
        >
          <Bell className="h-4 w-4" strokeWidth={1.8} />
          {unreadCount > 0 && (
            <span className="absolute right-[7px] top-[7px] flex h-3 w-3 items-center justify-center rounded-full bg-[#EF4B55] text-[7px] font-bold text-white">
              {unreadCount}
            </span>
          )}
        </button>
      </DialogTrigger>

      <DialogContent
        overlayClassName="bg-[#EAF0F7]/70 backdrop-blur-[5px]"
        className="w-[calc(100%-2rem)] max-w-[423px] gap-0 rounded-[14px] border-0 bg-white p-5 shadow-[0_14px_36px_rgba(42,58,83,0.20)] [&>button]:hidden"
      >
        <DialogTitle className="text-[18px] font-semibold leading-5 tracking-[-0.02em] text-[#172238]">
          Notifications
        </DialogTitle>
        <DialogDescription className="mt-1 text-[12px] leading-4 text-[#6F809C]">
          {unreadCount} unread notification{unreadCount === 1 ? "" : "s"}
        </DialogDescription>

        <button
          type="button"
          onClick={markAll}
          disabled={unreadCount === 0 || markAllRead.isPending}
          className="absolute right-10 top-5 text-[12px] font-medium text-[#285DE7] transition hover:text-[#0B47D4] cursor-pointer"
        >
          Mark All Read
        </button>
        <ChevronDown className="absolute right-5 top-5 h-4 w-4 text-[#C9D1DC]" strokeWidth={2} />

        <div className="mt-5 grid grid-cols-2 rounded-md bg-[#F6F8FC] p-1">
          <button
            type="button"
            onClick={() => setTab("all")}
            className={`h-7 rounded-md text-[12px] font-medium transition cursor-pointer ${
              tab === "all" ? "bg-[#285DE7] text-white shadow-sm" : "text-[#647792] hover:bg-white"
            }`}
          >
            All
          </button>
          <button
            type="button"
            onClick={() => setTab("unread")}
            className={`h-7 rounded-md text-[12px] font-medium transition cursor-pointer ${
              tab === "unread" ? "bg-[#285DE7] text-white shadow-sm" : "text-[#647792] hover:bg-white"
            }`}
          >
            Unread ({unreadCount})
          </button>
        </div>

        <div className="mt-3 max-h-[165px] space-y-2 overflow-y-auto pr-3 [scrollbar-color:#252C39_transparent] [scrollbar-width:thin] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#252C39] [&::-webkit-scrollbar]:w-2">
          {query.isLoading ? (
            <p className="py-7 text-center text-sm text-[#71819A]">Loading notifications...</p>
          ) : query.isError ? (
            <p className="py-7 text-center text-sm text-[#EF3036]">
              {(query.error as Error).message || "Failed to load notifications."}{" "}
              <button type="button" onClick={() => query.refetch()} className="underline cursor-pointer">
                Retry
              </button>
            </p>
          ) : visibleNotifications.length ? (
            visibleNotifications.map((notification) => (
              <article
                key={notification._id}
                onClick={() => {
                  if (!notification.isRead) markRead.mutate(notification._id);
                }}
                className={`relative cursor-pointer rounded-md border-l-2 px-3 py-2 pr-8 ${
                  notification.isRead
                    ? "border-[#D5DCE8] bg-white opacity-70"
                    : "border-[#2D62EC] bg-[#F7F9FD]"
                }`}
              >
                <h3 className="text-[14px] font-medium leading-4 text-[#1C273B]">{notification.title}</h3>
                <p className="mt-1 text-[10px] leading-[13px] text-[#71819A]">{notification.message}</p>
                <p className="mt-1 text-[9px] leading-3 text-[#9AA7BB]">{formatRelativeTime(notification.createdAt)}</p>
                <button
                  type="button"
                  aria-label={`Delete ${notification.title}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    removeNotification(notification._id);
                  }}
                  className="absolute right-2 top-2 text-[#EF3036] transition hover:text-[#C51B22] cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" strokeWidth={1.7} />
                </button>
              </article>
            ))
          ) : (
            <p className="py-7 text-center text-sm text-[#71819A]">No notifications to show.</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default NotificationModal;
