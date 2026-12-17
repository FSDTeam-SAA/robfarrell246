export interface UpdateProfilePayload {
  name?: string;
  companyName?: string;
  phone?: string;
}

export interface SessionDto {
  _id: string;
  userAgent: string;
  ip: string;
  lastUsedAt: string;
  createdAt: string;
  isCurrent: boolean;
}
