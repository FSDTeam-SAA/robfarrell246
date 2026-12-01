export type BackendTicketStatus = "OPEN" | "IN_REVIEW" | "RESOLVED" | "CLOSED";
export type BackendTicketPriority = "LOW" | "NORMAL" | "HIGH";
export type BackendTicketTopic =
  | "ANALYSIS"
  | "AI_RENDERING"
  | "MARKET_DEMOGRAPHICS"
  | "COMPETITION_MAP"
  | "FIT_SCORE"
  | "BUILD_OUT_BUDGET"
  | "REPORT_EXPORT"
  | "CREDITS"
  | "BILLING_SUBSCRIPTION"
  | "ACCOUNT_LOGIN"
  | "FILE_UPLOAD"
  | "TECHNICAL_ISSUE"
  | "OTHERS";

interface PopulatedUser {
  _id: string;
  name?: string;
  email?: string;
  role?: string;
}

export interface TicketReplyDto {
  sender: PopulatedUser | string;
  senderRole: "LANDLORD" | "TENANT" | "ADMIN";
  message: string;
  createdAt: string;
}

export interface TicketDto {
  _id: string;
  ticketNumber: string;
  user: PopulatedUser | string;
  topic: BackendTicketTopic;
  customTopic?: string;
  subject: string;
  description: string;
  priority: BackendTicketPriority;
  attachmentUrl?: string;
  status: BackendTicketStatus;
  replies: TicketReplyDto[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateTicketPayload {
  topic: BackendTicketTopic;
  customTopic?: string;
  subject: string;
  description: string;
  priority: BackendTicketPriority;
  attachment?: File | null;
}

// ─── View models used by the existing UI components ───

export type TicketStatusLabel = "In Review" | "Resolved";

export interface TicketMessage {
  id: string;
  author: string;
  role: string;
  roleType: "user" | "support";
  timestamp: string;
  avatarText: string;
  avatarBg: string;
  content: string;
}

export interface TicketData {
  /** Mongo _id – used for routing / API calls */
  id: string;
  /** Human readable ticket number, e.g. SUP-12345 */
  ticketNumber: string;
  subject: string;
  topic: string;
  priority: string;
  status: TicketStatusLabel;
  isClosed: boolean;
  submittedBy: string;
  submittedEmail: string;
  createdOn: string;
  assignedAgent: string;
  project: string;
  messages: TicketMessage[];
}

export interface TicketSummary {
  id: string;
  ticketNumber: string;
  subject: string;
  project: string;
  topic: string;
  status: TicketStatusLabel;
  lastUpdated: string;
}
