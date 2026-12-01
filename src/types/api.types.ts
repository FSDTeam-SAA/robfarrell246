export interface ApiMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PaginationInfo {
  [key: string]: unknown;
}

export interface ApiEnvelope<T = unknown> {
  statusCode: number;
  success: boolean;
  message: string;
  meta?: ApiMeta;
  data: T;
  responseTime?: string;
}

/** Backend role enum. ADMIN is intentionally unused by this website. */
export type BackendRole = "LANDLORD" | "TENANT" | "ADMIN";
