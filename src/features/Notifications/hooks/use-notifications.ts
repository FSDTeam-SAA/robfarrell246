"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import {
  deleteNotification,
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../api/notification.api";
import { NotificationFilter } from "../types/notification.types";
import { queryKeys } from "@/lib/query-keys";

export function useNotifications(filter: NotificationFilter, enabled = true) {
  const { status } = useSession();
  const queryClient = useQueryClient();
  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: queryKeys.notificationsAll });

  const query = useQuery({
    queryKey: queryKeys.notifications(filter),
    queryFn: () => fetchNotifications(filter),
    enabled: enabled && status === "authenticated",
    refetchInterval: 60_000, // pick up "analysis ready" / "credits added" events
  });

  const markRead = useMutation({
    mutationFn: markNotificationRead,
    onSuccess: invalidate,
    onError: (e: Error) => toast.error(e.message || "Failed to update notification."),
  });

  const markAllRead = useMutation({
    mutationFn: markAllNotificationsRead,
    onSuccess: invalidate,
    onError: (e: Error) => toast.error(e.message || "Failed to mark notifications as read."),
  });

  const remove = useMutation({
    mutationFn: deleteNotification,
    onSuccess: invalidate,
    onError: (e: Error) => toast.error(e.message || "Failed to delete notification."),
  });

  return { query, markRead, markAllRead, remove };
}
