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

export interface TicketAttachment {
  url: string;
  name: string;
  size: number;
}

export interface TicketReplyDto {
  sender: PopulatedUser | string;
  senderRole: "LANDLORD" | "TENANT" | "ADMIN";
  message: string;
  attachments?: TicketAttachment[];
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
  projectName?: string;
  /** Only this on tickets sent before several files were allowed. */
  attachmentUrl?: string;
  attachments?: TicketAttachment[];
  status: BackendTicketStatus;
  replies: TicketReplyDto[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateTicketPayload {
  topic: BackendTicketTopic;
  subject: string;
  description: string;
  priority: BackendTicketPriority;
  /** Property analysis id */
  project?: string;
  files: File[];
}

// ─── View models ───

export type TicketStatusLabel = "In Review" | "Resolved";

export interface TicketMessage {
  id: string;
  author: string;
  role: string;
  isSupport: boolean;
  timestamp: string;
  initials: string;
  content: string;
  attachments: TicketAttachment[];
}

export interface TicketSummary {
  id: string;
  /** e.g. SUP-12345 */
  ticketNumber: string;
  subject: string;
  project: string;
  topic: string;
  status: TicketStatusLabel;
  lastUpdated: string;
}

export interface TicketData extends Omit<TicketSummary, "lastUpdated"> {
  priority: string;
  isClosed: boolean;
  submittedBy: string;
  submittedEmail: string;
  createdOn: string;
  assignedAgent: string;
  messages: TicketMessage[];
}
