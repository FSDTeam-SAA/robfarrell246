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
  TicketStatusLabel,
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

function roleLabel(role: string) {
  return role === "TENANT" ? "Tenant / Business Owner" : "Broker / Landlord";
}

function statusLabel(status: TicketDto["status"]): TicketStatusLabel {
  return status === "RESOLVED" || status === "CLOSED" ? "Resolved" : "In Review";
}

/** Older tickets carry the project as a first line of the description. */
function projectAndText(dto: TicketDto) {
  const legacy = /^Project: (.+)\n\n/.exec(dto.description);
  return {
    project: dto.projectName || legacy?.[1] || "General Inquiry",
    text: legacy ? dto.description.slice(legacy[0].length) : dto.description,
  };
}

export function toTicketSummary(dto: TicketDto): TicketSummary {
  return {
    id: dto._id,
    ticketNumber: dto.ticketNumber,
    subject: dto.subject,
    project: projectAndText(dto).project,
    topic: topicLabel(dto),
    status: statusLabel(dto.status),
    lastUpdated: formatDateTime(dto.updatedAt ?? dto.createdAt),
  };
}

export function toTicketData(dto: TicketDto): TicketData {
  const owner = typeof dto.user === "object" ? dto.user : null;
  const ownerName = userName(dto.user, "You");
  const { project, text } = projectAndText(dto);
  const replies = dto.replies ?? [];
  const agent = replies.filter((reply) => reply.senderRole === "ADMIN").at(-1);
  const files =
    dto.attachments?.length || !dto.attachmentUrl
      ? (dto.attachments ?? [])
      : [{ url: dto.attachmentUrl, name: "Attachment", size: 0 }];

  return {
    id: dto._id,
    ticketNumber: dto.ticketNumber,
    subject: dto.subject,
    topic: topicLabel(dto),
    priority: PRIORITY_LABELS[dto.priority] ?? dto.priority,
    status: statusLabel(dto.status),
    isClosed: dto.status === "CLOSED",
    submittedBy: ownerName,
    submittedEmail: owner?.email ?? "",
    createdOn: formatDateTime(dto.createdAt),
    assignedAgent: agent ? userName(agent.sender, "Support Team") : "Not assigned yet",
    project,
    messages: [
      {
        id: `${dto._id}-0`,
        author: ownerName,
        role: roleLabel(owner?.role ?? ""),
        isSupport: false,
        timestamp: formatDateTime(dto.createdAt),
        initials: initials(ownerName),
        content: text,
        attachments: files,
      },
      ...replies.map((reply, index): TicketMessage => {
        const isSupport = reply.senderRole === "ADMIN";
        const name = userName(reply.sender, isSupport ? "" : ownerName);
        return {
          id: `${dto._id}-${index + 1}`,
          author: isSupport ? `Support Team${name ? ` (${name})` : ""}` : name,
          role: isSupport ? "Commercial Support" : roleLabel(reply.senderRole),
          isSupport,
          timestamp: formatDateTime(reply.createdAt),
          initials: isSupport ? "ST" : initials(name),
          content: reply.message,
          attachments: reply.attachments ?? [],
        };
      }),
    ],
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

/** POST /help-support – multipart, up to 5 files in `attachment` */
export function createTicket(payload: CreateTicketPayload) {
  const body = new FormData();
  body.append("topic", payload.topic);
  if (payload.topic === "OTHERS") body.append("customTopic", "Other Inquiry");
  body.append("subject", payload.subject);
  body.append("description", payload.description);
  body.append("priority", payload.priority);
  if (payload.project) body.append("project", payload.project);
  payload.files.forEach((file) => body.append("attachment", file));
  return api.post<TicketDto>("/help-support", body);
}

/** POST /help-support/:id/reply – multipart, up to 5 files in `attachment` */
export function replyToTicket(id: string, message: string, files: File[]) {
  const body = new FormData();
  body.append("message", message);
  files.forEach((file) => body.append("attachment", file));
  return api.post<TicketDto>(`/help-support/${id}/reply`, body);
}

/** PUT /help-support/:id/resolve */
export function resolveTicket(id: string) {
  return api.put<TicketDto>(`/help-support/${id}/resolve`);
}

const MAX_FILES = 5;
const MAX_FILE_BYTES = 10 * 1024 * 1024;

/** Adds the picked files that the API accepts; `problem` says why any was left out. */
export function addFiles(current: File[], picked: File[]): { files: File[]; problem: string | null } {
  let problem: string | null = null;
  const files = [...current];
  for (const file of picked) {
    if (!["image/jpeg", "image/png", "application/pdf"].includes(file.type)) {
      problem = `${file.name}: attach a JPG, PNG or PDF file.`;
    } else if (file.size > MAX_FILE_BYTES) {
      problem = `${file.name} is larger than 10MB.`;
    } else if (files.length === MAX_FILES) {
      problem = `You can attach up to ${MAX_FILES} files.`;
    } else {
      files.push(file);
    }
  }
  return { files, problem };
}

export function formatFileSize(bytes: number) {
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
