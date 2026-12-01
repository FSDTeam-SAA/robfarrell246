import { api } from "@/lib/api-client";
import {
  NotificationDto,
  NotificationFilter,
  NotificationListResponse,
} from "../types/notification.types";

/** GET /notifications */
export function fetchNotifications(filter: NotificationFilter, limit = 20) {
  return api.get<NotificationListResponse>("/notifications", {
    query: { filter, limit, page: 1 },
  });
}

/** PUT /notifications/:id/read */
export function markNotificationRead(id: string) {
  return api.put<NotificationDto>(`/notifications/${id}/read`);
}

/** PUT /notifications/read-all */
export function markAllNotificationsRead() {
  return api.put<{ updated: number }>("/notifications/read-all");
}

/** DELETE /notifications/:id */
export function deleteNotification(id: string) {
  return api.delete<null>(`/notifications/${id}`);
}
