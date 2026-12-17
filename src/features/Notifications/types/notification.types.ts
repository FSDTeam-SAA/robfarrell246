export type NotificationType =
  | "ANALYSIS_READY"
  | "RENDERINGS_READY"
  | "AI_RUN_FAILED"
  | "CREDITS_ADDED"
  | "LOW_CREDIT"
  | "TICKET_REPLY"
  | "TICKET_STATUS"
  | "NEW_TICKET"
  | "TICKET_CUSTOMER_REPLY"
  | "NEW_PURCHASE";

export interface NotificationDto {
  _id: string;
  type: NotificationType;
  title: string;
  message: string;
  refId?: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface NotificationListResponse {
  unreadCount: number;
  notifications: NotificationDto[];
}

export type NotificationFilter = "all" | "unread";
