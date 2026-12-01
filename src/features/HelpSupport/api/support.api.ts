import { api } from "@/lib/api-client";
import { formatDateTime } from "@/lib/utils";
import {
  BackendTicketPriority,
  BackendTicketTopic,
  CreateTicketPayload,
  TicketData,
  TicketDto,
  TicketMessage,
  TicketReplyDto,
  TicketSummary,
} from "../types/support.types";

export const TOPIC_OPTIONS: { value: BackendTicketTopic; label: string }[] = [
  { value: "REPORT_EXPORT", label: "Report / Export" },
  { value: "ANALYSIS", label: "Analysis" },
  { value: "AI_RENDERING", label: "AI Rendering" },
  { value: "MARKET_DEMOGRAPHICS", label: "Market Demographics" },
  { value: "COMPETITION_MAP", label: "Competition Mapping" },
  { value: "FIT_SCORE", label: "Fit Score Calculation" },
  { value: "BUILD_OUT_BUDGET", label: "Build-out Budget" },
  { value: "CREDITS", label: "Credits" },
  { value: "BILLING_SUBSCRIPTION", label: "Account & Billing" },
  { value: "ACCOUNT_LOGIN", label: "Account / Login" },
  { value: "FILE_UPLOAD", label: "File Upload" },
  { value: "TECHNICAL_ISSUE", label: "Technical Issue" },
  { value: "OTHERS", label: "Other Inquiry" },
];

const PRIORITY_LABELS: Record<BackendTicketPriority, string> = {
  LOW: "Low Priority",
  NORMAL: "Normal Priority",
  HIGH: "High Priority",
};

export function topicLabel(dto: Pick<TicketDto, "topic" | "customTopic">) {
  if (dto.topic === "OTHERS" && dto.customTopic) return dto.customTopic;
  return TOPIC_OPTIONS.find((t) => t.value === dto.topic)?.label ?? dto.topic;
}

function initials(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join("") || "?"
  );
}

function userName(user: TicketDto["user"] | TicketReplyDto["sender"], fallback: string) {
  return typeof user === "object" && user?.name ? user.name : fallback;
}

function toMessage(
  id: string,
  authorName: string,
  isSupport: boolean,
  createdAt: string,
  content: string,
  ownerRole: string,
): TicketMessage {
  return {
    id,
    author: isSupport ? "Support Team" : authorName,
    role: isSupport
      ? "Commercial Support"
      : ownerRole === "TENANT"
        ? "Tenant / Business Owner"
        : "Broker / Landlord",
    roleType: isSupport ? "support" : "user",
    timestamp: formatDateTime(createdAt),
    avatarText: isSupport ? "ST" : initials(authorName),
    avatarBg: isSupport ? "bg-blue-600 text-white" : "bg-slate-900 text-white",
    content,
  };
}

function statusLabel(status: TicketDto["status"]): "In Review" | "Resolved" {
  return status === "RESOLVED" || status === "CLOSED" ? "Resolved" : "In Review";
}

export function toTicketSummary(dto: TicketDto): TicketSummary {
  const last = dto.replies?.[dto.replies.length - 1];
  return {
    id: dto._id,
    ticketNumber: dto.ticketNumber,
    subject: dto.subject,
    project: "General",
    topic: topicLabel(dto),
    status: statusLabel(dto.status),
    lastUpdated: formatDateTime(last?.createdAt ?? dto.updatedAt ?? dto.createdAt),
  };
}

export function toTicketData(dto: TicketDto): TicketData {
  const ownerName = userName(dto.user, "You");
  const ownerRole = typeof dto.user === "object" ? (dto.user.role ?? "") : "";
  const messages: TicketMessage[] = [
    toMessage(`${dto._id}-0`, ownerName, false, dto.createdAt, dto.description, ownerRole),
    ...(dto.replies ?? []).map((reply, index) =>
      toMessage(
        `${dto._id}-${index + 1}`,
        userName(reply.sender, ownerName),
        reply.senderRole === "ADMIN",
        reply.createdAt,
        reply.message,
        reply.senderRole,
      ),
    ),
  ];

  return {
    id: dto._id,
    ticketNumber: dto.ticketNumber,
    subject: dto.subject,
    topic: topicLabel(dto),
    priority: PRIORITY_LABELS[dto.priority] ?? dto.priority,
    status: statusLabel(dto.status),
    isClosed: dto.status === "CLOSED",
    submittedBy: ownerName,
    submittedEmail: typeof dto.user === "object" ? (dto.user.email ?? "—") : "—",
    createdOn: formatDateTime(dto.createdAt),
    assignedAgent: "Support Team",
    project: "General",
    messages,
  };
}

/** GET /help-support/my-tickets */
export function fetchMyTickets() {
  return api.get<TicketDto[]>("/help-support/my-tickets");
}

/** GET /help-support/:id */
export function fetchTicket(id: string) {
  return api.get<TicketDto>(`/help-support/${id}`);
}

/** POST /help-support (multipart: optional `attachment`) */
export function createTicket(payload: CreateTicketPayload) {
  const body = new FormData();
  body.append("topic", payload.topic);
  if (payload.topic === "OTHERS") body.append("customTopic", payload.customTopic ?? "");
  body.append("subject", payload.subject);
  body.append("description", payload.description);
  body.append("priority", payload.priority);
  if (payload.attachment) body.append("attachment", payload.attachment);
  return api.post<TicketDto>("/help-support", body);
}

/** POST /help-support/:id/reply */
export function replyToTicket(id: string, message: string) {
  return api.post<TicketDto>(`/help-support/${id}/reply`, { message });
}
